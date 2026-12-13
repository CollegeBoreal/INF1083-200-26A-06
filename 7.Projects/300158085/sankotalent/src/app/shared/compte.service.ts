import { Injectable, NgZone } from '@angular/core'
import { ApplicationSettings, Http, HttpResponse } from '@nativescript/core'
import { SecureStorage } from '@nativescript/secure-storage'
import { CLE_PROFILS_VUS } from './profils-vus'

// Dernières demandes de service lues (consultation hors ligne), effacées à la déconnexion
export const CLE_DEMANDES_VUES = 'demandes.vues'

// Clé publique « anon » de Supabase, fournie à la compilation (voir webpack.config.js).
// Elle est faite pour être dans une application : les règles d'accès de la base la protègent.
declare const SANKOTALENT_CLE_PUBLIQUE: string
// Serveur choisi à la compilation (webpack.config.js, variable SANKOTALENT_URL) : production par défaut, ou projet de test
declare const SANKOTALENT_URL_SERVEUR: string
export const URL_SUPABASE = SANKOTALENT_URL_SERVEUR
// Site web SankoTalent (projet serveur séparé) : vérification des documents et page anti-robots
export const URL_SITE = 'https://sankoveya.com'

const CLE_SESSION = 'sankotalent.session'

interface Session {
  access_token: string
  refresh_token: string
  expires_at: number // secondes depuis 1970
  user_id: string
  email: string
}

export interface MonCompte {
  publicId: string
  prenom: string
  nom: string
  ville: string
  telephone: string
  roles: string[]
  typeCompte: string // talent, apprenant, entreprise, formateur, client (particulier, 0060)
  proprietaire: boolean // propriétaire de SANKOVEYA : seul à voir les finances
  completion: number
}

// Erreurs renvoyées par Supabase, traduites en clés de langue
const ERREURS: Record<string, string> = {
  invalid_credentials: 'compte.erreur.identifiants',
  email_not_confirmed: 'compte.erreur.nonConfirme',
  user_already_exists: 'compte.erreur.existe',
  email_exists: 'compte.erreur.existe',
  weak_password: 'compte.erreur.motDePasse',
  over_request_rate_limit: 'compte.erreur.tropDeDemandes',
  over_email_send_rate_limit: 'compte.erreur.tropDeDemandes',
  assistant_limite: 'sanko.limite', // fonction Edge « assistant » : limite de messages par minute (429, migration 0050)
}

export class ErreurCompte extends Error {
  // detail : message exact renvoyé par une fonction du serveur (ex. « Tentative déjà soumise »)
  constructor(public cle: string, public detail = '') {
    super(cle)
  }
}

@Injectable({ providedIn: 'root' })
export class CompteService {
  // Trousseau iOS / Keystore Android : la session n'est jamais stockée en clair
  private coffre = new SecureStorage()
  private session: Session = null
  compte: MonCompte = null
  enCours = false

  constructor(private zone: NgZone) {
    try {
      const brut = this.coffre.getSync({ key: CLE_SESSION })
      if (brut) this.session = JSON.parse(brut)
    } catch {
      this.session = null
    }
  }

  get disponible(): boolean {
    return !!SANKOTALENT_CLE_PUBLIQUE
  }

  get connecte(): boolean {
    return !!this.session
  }

  get email(): string {
    return this.session?.email || ''
  }

  // ---- Authentification -------------------------------------------------

  // Crée un compte « talent ». Supabase envoie un courriel de confirmation :
  // aucune session n'est ouverte avant que l'adresse soit confirmée.
  // typeCompte : 'apprenant' (étudiant), 'talent' (professionnel TI) ou 'entreprise'.
  // Le serveur n'accorde jamais de rôle sensible à l'inscription.
  // dateNaissance : « AAAA-MM-JJ » (candidats seulement ; migration 0023, protection des mineurs)
  async inscrire(email: string, motDePasse: string, prenom: string, nom: string, langue: string, typeCompte = 'talent', captcha = '', dateNaissance = '',
    entreprise?: { nom: string; ville: string; rccm: string; fonction: string }): Promise<void> {
    const type = ['apprenant', 'talent', 'entreprise', 'client'].includes(typeCompte) ? typeCompte : 'talent'
    await this.appel('POST', '/auth/v1/signup', {
      ...this.securite(captcha),
      email: email.trim().toLowerCase(),
      password: motDePasse,
      data: {
        account_type: type, first_name: prenom.trim(), last_name: nom.trim(), language: langue,
        ...(type !== 'entreprise' && dateNaissance ? { date_naissance: dateNaissance } : {}),
        // Entreprise : personne morale créée en même temps que le compte du représentant (migration 0039)
        ...(type === 'entreprise' && entreprise
          ? { entreprise_nom: entreprise.nom.trim().slice(0, 150), ville: entreprise.ville.trim().slice(0, 60) || undefined,
              rccm: entreprise.rccm.trim().slice(0, 60) || undefined, fonction: entreprise.fonction.trim().slice(0, 80) || undefined }
          : {}),
      },
    })
  }

  async connecter(email: string, motDePasse: string, captcha = ''): Promise<void> {
    const r = await this.appel('POST', '/auth/v1/token?grant_type=password', {
      email: email.trim().toLowerCase(),
      password: motDePasse,
      ...this.securite(captcha),
    })
    this.enregistrerSession(r)
    await this.chargerCompte()
  }

  // ---- Double authentification (section 37.1, migration 0024) ----
  // Facteur TOTP vérifié du compte (inscrit sur le site, page Sécurité), ou null
  async facteurVerifie(): Promise<string | null> {
    const u = await this.appel('GET', '/auth/v1/user', null, true)
    return (u?.factors || []).find((f: any) => f.factor_type === 'totp' && f.status === 'verified')?.id || null
  }

  // Code à 6 chiffres : la session passe au niveau aal2
  async verifierCode(facteur: string, code: string): Promise<void> {
    const ch = await this.appel('POST', `/auth/v1/factors/${facteur}/challenge`, {}, true)
    const r = await this.appel('POST', `/auth/v1/factors/${facteur}/verify`, { challenge_id: ch.id, code: code.trim() }, true)
    this.enregistrerSession(r)
    await this.chargerCompte()
  }

  async deconnecter(): Promise<void> {
    // On efface d'abord la session locale : la déconnexion fonctionne même sans réseau
    const s = this.session
    this.session = null
    this.coffre.removeSync({ key: CLE_SESSION })
    ApplicationSettings.remove(CLE_PROFILS_VUS) // fiches gardées pour la consultation hors ligne
    ApplicationSettings.remove(CLE_DEMANDES_VUES)
    ApplicationSettings.remove('talents.serveur.v1') // liste des talents reçue pour ce compte (0075)
    this.zone.run(() => (this.compte = null))
    if (s && s.expires_at > Date.now() / 1000) {
      try {
        await this.appel('POST', '/auth/v1/logout', {}, false, { Authorization: `Bearer ${s.access_token}` })
      } catch {
        // Le jeton expirera de lui-même côté serveur
      }
    }
  }

  async motDePasseOublie(email: string, captcha = ''): Promise<void> {
    await this.appel('POST', '/auth/v1/recover', { email: email.trim().toLowerCase(), ...this.securite(captcha) })
  }

  // Renvoie le courriel de confirmation d'une inscription (sans effet si l'adresse est déjà confirmée)
  async renvoyerConfirmation(email: string, captcha = ''): Promise<void> {
    await this.appel('POST', '/auth/v1/resend', { type: 'signup', email: email.trim().toLowerCase(), ...this.securite(captcha) })
  }

  // Jeton anti-robots (Turnstile) : vérifié par Supabase Auth auprès de Cloudflare
  private securite(captcha: string) {
    return captcha ? { gotrue_meta_security: { captcha_token: captcha } } : {}
  }

  // Interrupteurs de la migration 0018, lisibles sans connexion
  // Taux du jour pour l'affichage du prix en CDF (le serveur refait le calcul au paiement)
  async tauxCdf(): Promise<number> {
    try {
      const l = await this.appel('GET', '/rest/v1/platform_settings?select=value&key=eq.taux_cdf_par_usd', null, true)
      return Number(l?.[0]?.value) || 0
    } catch {
      return 0
    }
  }

  // Limites réglables par l'administration sans toucher au code (0061, platform_settings « limite_… ») ;
  // la valeur par défaut sert si le réglage est absent ou illisible (le serveur applique de toute façon la vraie limite)
  async limite(cle: 'limite_projets_portfolio' | 'limite_membres_entreprise' | 'limite_demandes_en_cours', defaut: number): Promise<number> {
    try {
      const l = await this.appel('GET', `/rest/v1/platform_settings?select=value&key=eq.${cle}`, null, true)
      const v = Number(l?.[0]?.value)
      return Number.isInteger(v) && v > 0 ? v : defaut
    } catch {
      return defaut
    }
  }

  async reglage(cle: 'captcha_actif' | 'linkedin_actif'): Promise<boolean> {
    try {
      const l = await this.appel('GET', `/rest/v1/platform_settings?select=value&key=eq.${cle}`, null, false)
      return Number(l?.[0]?.value) === 1
    } catch {
      return false
    }
  }

  // Retour de LinkedIn : sankotalent://auth#access_token=…&refresh_token=…&expires_in=…
  async sessionDepuisRedirection(adresse: string): Promise<boolean> {
    const fragment = adresse.split('#')[1] || ''
    const p: Record<string, string> = {}
    for (const morceau of fragment.split('&')) {
      const [k, v] = morceau.split('=')
      if (k) p[decodeURIComponent(k)] = decodeURIComponent(v || '')
    }
    if (!p['access_token'] || !p['refresh_token']) return false
    const user = await this.appel('GET', '/auth/v1/user', null, false, { Authorization: `Bearer ${p['access_token']}` })
    this.enregistrerSession({ access_token: p['access_token'], refresh_token: p['refresh_token'], expires_in: Number(p['expires_in']) || 3600, user })
    await this.chargerCompte()
    return true
  }

  // ---- Données du compte (protégées par les règles d'accès de la base) ----

  async chargerCompte(): Promise<void> {
    if (!this.session) return
    const id = this.session.user_id
    const [profils, roles, completion, acces] = await Promise.all([
      this.appel('GET', `/rest/v1/profiles?select=public_id,first_name,last_name,city,phone,account_type&id=eq.${id}`, null, true),
      this.appel('GET', '/rest/v1/user_roles?select=role', null, true),
      this.appel('POST', '/rest/v1/rpc/profile_completion', { p_user: id }, true),
      // my_access arrive avec la migration 0013 ; sans elle, personne n'est propriétaire
      this.appel('POST', '/rest/v1/rpc/my_access', {}, true).catch(() => null),
    ])
    const p = profils?.[0]
    if (!p) throw new ErreurCompte('compte.erreur.reseau')
    this.zone.run(() => {
      this.compte = {
        publicId: p.public_id,
        prenom: p.first_name || '',
        nom: p.last_name || '',
        ville: p.city || '',
        telephone: p.phone || '',
        roles: (roles || []).map((r) => r.role),
        typeCompte: p.account_type || 'talent',
        proprietaire: !!acces?.proprietaire,
        completion: typeof completion === 'number' ? completion : 0,
      }
    })
  }

  // Envoie le dossier saisi dans « Mon profil » vers le serveur
  async synchroniserDossier(d: { prenom: string; nom: string; ville: string; telephone: string; specialite: string; experience: number }): Promise<void> {
    if (!this.session) return
    const id = this.session.user_id
    await this.appel('PATCH', `/rest/v1/profiles?id=eq.${id}`, {
      first_name: d.prenom || null,
      last_name: d.nom || null,
      city: d.ville || null,
      phone: d.telephone || null,
    }, true)
    await this.appel('POST', '/rest/v1/candidate_profiles?on_conflict=user_id', {
      user_id: id,
      specialization: d.specialite || null,
      years_experience: Number.isFinite(d.experience) ? d.experience : null,
    }, true, { Prefer: 'resolution=merge-duplicates' })
    await this.chargerCompte()
  }

  // ---- Accès aux données protégées, pour les autres services -----------

  // Appelle une fonction du serveur (RPC) au nom de l'utilisateur connecté
  rpc(fonction: string, parametres: Record<string, unknown> = {}): Promise<any> {
    return this.appel('POST', `/rest/v1/rpc/${fonction}`, parametres, true)
  }

  // Lit une table ; les règles d'accès ne renvoient que les lignes de l'utilisateur
  lire(chemin: string): Promise<any> {
    return this.appel('GET', `/rest/v1/${chemin}`, null, true)
  }

  // Fonction publique du serveur (ex. état de maintenance) : jeton de l'utilisateur s'il est connecté,
  // sinon la clé publique seule
  rpcPublic(fonction: string, parametres: Record<string, unknown> = {}): Promise<any> {
    return this.appel('POST', `/rest/v1/rpc/${fonction}`, parametres, !!this.session)
  }

  get estAdmin(): boolean {
    return !!this.compte?.roles?.some((r) => r === 'admin' || r === 'super_admin')
  }

  // Appelle une fonction Edge de Supabase (ex. l'assistant IA).
  // Connecté : au nom de l'utilisateur ; sinon avec la clé publique (visiteur).
  async fonctionEdge(nom: string, corps: unknown): Promise<any> {
    if (!this.disponible) throw new ErreurCompte('compte.erreur.indisponible')
    const jeton = this.session ? await this.jetonValide() : SANKOTALENT_CLE_PUBLIQUE
    return this.appel('POST', `/functions/v1/${nom}`, corps, false, { Authorization: `Bearer ${jeton}` })
  }

  // Écrit dans une table ; les règles d'accès refusent ce qui n'appartient pas à l'utilisateur
  ecrire(methode: 'POST' | 'PATCH', chemin: string, corps: unknown): Promise<any> {
    return this.appel(methode, `/rest/v1/${chemin}`, corps, true, { Prefer: 'return=representation' })
  }

  // Ajoute ou met à jour une ligne (clé indiquée par on_conflict dans le chemin)
  fusionner(chemin: string, corps: unknown): Promise<any> {
    return this.appel('POST', `/rest/v1/${chemin}`, corps, true, { Prefer: 'resolution=merge-duplicates,return=representation' })
  }

  // Supprime des lignes ; les règles d'accès limitent aux lignes de l'utilisateur
  supprimer(chemin: string): Promise<any> {
    return this.appel('DELETE', `/rest/v1/${chemin}`, null, true)
  }

  // ---- Fichiers privés (Supabase Storage, espace « documents ») ----------
  // Dépôt d'un fichier binaire ; jamais rejoué automatiquement
  async deposerFichier(espace: string, chemin: string, donnees: ArrayBuffer, mime: string): Promise<void> {
    if (!this.disponible) throw new ErreurCompte('compte.erreur.indisponible')
    let r: HttpResponse
    try {
      r = await Http.request({
        url: `${URL_SUPABASE}/storage/v1/object/${espace}/${chemin}`,
        method: 'POST',
        headers: { apikey: SANKOTALENT_CLE_PUBLIQUE, Authorization: `Bearer ${await this.jetonValide()}`, 'Content-Type': mime, 'x-upsert': 'false' },
        content: donnees as any,
        timeout: 180000,
      })
    } catch {
      throw new ErreurCompte('compte.erreur.reseau')
    }
    if (r.statusCode < 200 || r.statusCode >= 300) {
      let m = ''
      try {
        m = r.content?.toJSON()?.message || ''
      } catch {
        m = ''
      }
      throw new ErreurCompte(r.statusCode === 413 ? 'documents.erreur.taille' : 'compte.erreur.inconnue', m)
    }
  }

  // Téléchargement d'un fichier privé vers un fichier local (pour l'ouvrir)
  async telechargerFichier(espace: string, chemin: string, destination: string): Promise<string> {
    const f = await Http.getFile(
      {
        url: `${URL_SUPABASE}/storage/v1/object/authenticated/${espace}/${chemin}`,
        method: 'GET',
        headers: { apikey: SANKOTALENT_CLE_PUBLIQUE, Authorization: `Bearer ${await this.jetonValide()}` },
        timeout: 120000,
      },
      destination,
    )
    return f.path
  }

  // Adresse temporaire (1 h) d'un fichier privé, pour l'afficher dans une Image
  async urlSignee(espace: string, chemin: string): Promise<string> {
    const r = await this.appel('POST', `/storage/v1/object/sign/${espace}/${chemin}`, { expiresIn: 3600 }, true)
    return `${URL_SUPABASE}/storage/v1${r.signedURL}`
  }

  async supprimerFichier(espace: string, chemin: string): Promise<void> {
    await this.appel('DELETE', `/storage/v1/object/${espace}/${chemin}`, null, true)
  }

  get monId(): string {
    return this.session?.user_id || ''
  }

  // ---- Outils internes ----------------------------------------------------

  private enregistrerSession(r: any): void {
    if (!r?.access_token || !r?.refresh_token || !r?.user?.id) throw new ErreurCompte('compte.erreur.reseau')
    this.session = {
      access_token: r.access_token,
      refresh_token: r.refresh_token,
      expires_at: r.expires_at || Math.floor(Date.now() / 1000) + (r.expires_in || 3600),
      user_id: r.user.id,
      email: r.user.email,
    }
    this.coffre.setSync({ key: CLE_SESSION, value: JSON.stringify(this.session) })
  }

  // Renouvelle le jeton une minute avant son expiration
  private async jetonValide(): Promise<string> {
    if (!this.session) throw new ErreurCompte('compte.erreur.session')
    if (this.session.expires_at - 60 > Date.now() / 1000) return this.session.access_token
    try {
      const r = await this.appel('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: this.session.refresh_token })
      this.enregistrerSession(r)
      return this.session.access_token
    } catch {
      await this.deconnecter()
      throw new ErreurCompte('compte.erreur.session')
    }
  }

  private async appel(methode: string, chemin: string, corps: any, authentifie = false, entetes: Record<string, string> = {}): Promise<any> {
    if (!this.disponible) throw new ErreurCompte('compte.erreur.indisponible')
    const headers: Record<string, string> = {
      apikey: SANKOTALENT_CLE_PUBLIQUE,
      'Content-Type': 'application/json',
      ...entetes,
    }
    if (authentifie) headers.Authorization = `Bearer ${await this.jetonValide()}`
    let reponse: HttpResponse
    // Qualité de service : une lecture qui échoue (réseau instable) est relancée deux fois,
    // après 0,6 s puis 1,8 s. Les écritures ne sont jamais rejouées automatiquement.
    const essais = methode === 'GET' ? 3 : 1
    for (let essai = 1; ; essai++) {
      try {
        reponse = await Http.request({
          url: URL_SUPABASE + chemin,
          method: methode,
          headers,
          content: corps === null ? undefined : JSON.stringify(corps),
          timeout: 15000,
        })
        break
      } catch {
        if (essai >= essais) throw new ErreurCompte('compte.erreur.reseau')
        await new Promise((r) => setTimeout(r, essai === 1 ? 600 : 1800))
      }
    }
    let contenu: any = null
    try {
      contenu = reponse.content?.toString() ? reponse.content.toJSON() : null
    } catch {
      contenu = null
    }
    if (reponse.statusCode >= 200 && reponse.statusCode < 300) return contenu
    const code = contenu?.error_code || contenu?.code || ''
    // P0001 : refus explicite d'une fonction du serveur, avec un message lisible
    const detail = code === 'P0001' && typeof contenu?.message === 'string' ? contenu.message : ''
    throw new ErreurCompte(ERREURS[code] || (reponse.statusCode === 401 ? 'compte.erreur.session' : 'compte.erreur.inconnue'), detail)
  }
}
