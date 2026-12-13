import { Injectable } from '@angular/core'
import { etatBadge } from './etat-badge'
import { Referentiel } from './certifications'
import { ApplicationSettings } from '@nativescript/core'
import { CompteService, ErreurCompte } from './compte.service'
import { lireOctets } from './fichiers'
import { cheminImageProjet, IMAGE_PROJET_MAX } from './profil-liens'
import { CLE_PROFILS_VUS, cleProfil, memoriser, ProfilVu, retrouver } from './profils-vus'

export interface Experience {
  id?: string
  poste: string
  organisation: string
  ville?: string
  debut: string // AAAA-MM-JJ
  fin?: string | null
  description?: string
  verifiee?: boolean
}

export interface Etude {
  id?: string
  etablissement: string
  diplome: string
  domaine?: string
  debut?: number
  fin?: number
  verifiee?: boolean
}

export interface Certification {
  id?: string
  nom: string
  organisme: string
  numero?: string
  obtenue_le?: string
  expire_le?: string
  url_verification?: string
  // serveur 0071 : certification de la liste officielle, décision de l'administration
  referentiel?: string | null
  verifiee?: boolean | null
  motif_refus?: string | null
}

export interface ProfilPro {
  id: string
  numero: string
  prenom: string
  nom: string
  ville: string
  titre: string
  aPropos: string
  disponibilite: 'disponible' | 'en_poste' | 'ouvert' | 'indisponible'
  visibilite: 'tous' | 'entreprises' | 'connexions'
  competences: string[]
  moi: boolean
  experiences: Experience[]
  etudes: Etude[]
  certifications: Certification[]
  // serveur 0066 : code null et revoque_le/expire_le renseignés pour un badge révoqué ou expiré
  badges: { cle: string; nom_fr: string; nom_en: string; date: string; code: string | null; expire_le?: string | null; revoque_le?: string | null; motif?: string | null; obtenu_par?: string | null }[]
  // Laboratoires pratiques réussis (migration 0022) ; absent tant que la migration n'est pas installée
  laboratoires?: { code: string; titre_fr: string; titre_en: string; specialite: string; niveau: string; score: number; date: string; numero: string }[]
  // Badges de vérification (migration 0028) : identité, diplôme, certification, examen, entretien
  verifications?: { type: string; detail: string; specialite?: string; niveau?: string; date: string; par: string | null }[]
  recommandations: { auteur: string; relation: string; texte: string; date: string }[]
  // Migration 0057 : liens, langues, années d'expérience, projets réalisés (vides sur un serveur plus ancien)
  liens: { github: string | null; linkedin: string | null; portfolio: string | null; video: string | null }
  // 0064 : missions d'entreprise validées + demandes de particuliers terminées (null sur un serveur plus ancien)
  missions: number | null
  langues: string[]
  anneesExperience: number | null
  projets: Projet[]
  connexions: number
  note: any
  // Copie gardée sur le téléphone, montrée sans réseau : date de la dernière lecture
  horsLigne?: string
}

export interface Projet {
  id: string
  titre: string
  description: string | null
  lien: string | null
  image: string | null
  annee: number | null
}

// Profil professionnel (migration 0011). Téléphone et courriel ne sont jamais exposés.
@Injectable({ providedIn: 'root' })
export class ProfilProService {
  constructor(private cs: CompteService) {}

  // Sans réseau, la dernière copie lue de cette fiche (même compte), avec sa date
  async profil(utilisateur?: string): Promise<ProfilPro> {
    const cle = cleProfil(this.cs.monId, utilisateur)
    try {
      const p = await this.lireProfil(utilisateur)
      ApplicationSettings.setString(CLE_PROFILS_VUS, JSON.stringify(memoriser(this.profilsVus(), cle, p, new Date().toISOString())))
      return p
    } catch (e) {
      const copie = e instanceof ErreurCompte && e.cle === 'compte.erreur.reseau' ? retrouver(this.profilsVus(), cle) : null
      if (!copie) throw e
      return { ...copie.profil, horsLigne: copie.date }
    }
  }

  private profilsVus(): ProfilVu<ProfilPro>[] {
    try {
      return JSON.parse(ApplicationSettings.getString(CLE_PROFILS_VUS, '[]'))
    } catch {
      return []
    }
  }

  private async lireProfil(utilisateur?: string): Promise<ProfilPro> {
    const [p, verifications] = await Promise.all([
      this.cs.rpc('pro_profile', { p_user: utilisateur || null }),
      // Serveur sans la migration 0028 : la liste reste simplement vide
      this.cs.rpc('verification_badges', { p_user: utilisateur || null }).catch(() => []),
    ])
    return {
      verifications: verifications || [],
      id: p.id,
      numero: p.numero,
      prenom: p.prenom || '',
      nom: p.nom || '',
      ville: p.ville || '',
      titre: p.titre || '',
      aPropos: p.a_propos || '',
      disponibilite: p.disponibilite,
      visibilite: p.visibilite,
      competences: p.competences || [],
      moi: !!p.moi,
      experiences: p.experiences || [],
      etudes: p.etudes || [],
      certifications: p.certifications || [],
      badges: p.badges || [],
      recommandations: p.recommandations || [],
      liens: { github: p.liens?.github || null, linkedin: p.liens?.linkedin || null, portfolio: p.liens?.portfolio || null, video: p.liens?.video || null },
      missions: p.missions ?? null,
      langues: p.langues || [],
      anneesExperience: p.annees_experience ?? null,
      projets: p.projets || [],
      connexions: Number(p.connexions || 0),
      note: p.note,
    }
  }

  // Présentation : upsert sur la clé user_id
  async enregistrerPresentation(d: { titre: string; a_propos: string; disponibilite: string; visibilite: string; competences: string[] }): Promise<void> {
    await this.cs.fusionner('pro_profiles?on_conflict=user_id', { ...d, user_id: this.cs.monId, updated_at: new Date().toISOString() })
  }

  // Liens et langues : candidate_profiles, ligne du propriétaire (clé user_id)
  enregistrerLiens(d: { github_url: string | null; linkedin_url: string | null; portfolio_url: string | null; video_url: string | null; languages: string[] }): Promise<any> {
    return this.cs.fusionner('candidate_profiles?on_conflict=user_id', { ...d, user_id: this.cs.monId })
  }

  // Projets réalisés (portfolio_projects, 20 au plus). L'image (JPEG déjà réduit) est déposée d'abord
  // dans l'espace privé « portfolio » ; si l'ajout du projet échoue ensuite, elle est retirée.
  async ajouterProjet(d: { titre: string; description: string | null; lien: string | null; annee: number | null }, ordre: number, image?: { chemin: string; taille: number }): Promise<any> {
    let image_path: string | null = null
    if (image) {
      if (image.taille > IMAGE_PROJET_MAX) throw new ErreurCompte('documents.erreur.taille')
      image_path = cheminImageProjet(this.cs.monId, Date.now())
      await this.cs.deposerFichier('portfolio', image_path, lireOctets(image.chemin), 'image/jpeg')
    }
    try {
      return await this.cs.ecrire('POST', 'portfolio_projects', { ...d, ordre, image_path, user_id: this.cs.monId })
    } catch (e) {
      if (image_path) await this.cs.supprimerFichier('portfolio', image_path).catch(() => undefined)
      throw e
    }
  }

  async retirerProjet(p: Projet): Promise<void> {
    await this.cs.supprimer(`portfolio_projects?id=eq.${p.id}`)
    if (p.image) await this.cs.supprimerFichier('portfolio', p.image).catch(() => undefined)
  }

  // Adresses signées des images (lisibles par ceux qui peuvent voir le profil) ; une image manquante est ignorée
  async imagesProjets(projets: Projet[]): Promise<Record<string, string>> {
    const urls: Record<string, string> = {}
    await Promise.all(projets.filter((x) => x.image).map(async (x) => {
      try {
        urls[x.id] = await this.cs.urlSignee('portfolio', x.image as string)
      } catch {
        // image retirée ou inaccessible : le projet s'affiche sans elle
      }
    }))
    return urls
  }

  ajouterExperience(e: Experience): Promise<any> {
    return this.cs.ecrire('POST', 'experiences', { poste: e.poste, organisation: e.organisation, ville: e.ville || null, debut: e.debut, fin: e.fin || null, description: e.description || null })
  }

  ajouterEtude(e: Etude): Promise<any> {
    return this.cs.ecrire('POST', 'educations', { etablissement: e.etablissement, diplome: e.diplome, domaine: e.domaine || null, debut: e.debut || null, fin: e.fin || null })
  }

  ajouterCertification(c: Certification): Promise<any> {
    return this.cs.ecrire('POST', 'certifications', {
      nom: c.nom,
      organisme: c.organisme,
      numero: c.numero || null,
      obtenue_le: c.obtenue_le || null,
      expire_le: c.expire_le || null,
      url_verification: c.url_verification || null,
      // envoyé seulement pour une certification de la liste (colonne de 0071)
      ...(c.referentiel ? { referentiel: c.referentiel } : {}),
    })
  }

  // Liste officielle (0071) ; vide si elle ne peut pas être lue : la saisie libre reste possible
  async referentiel(): Promise<Referentiel[]> {
    try {
      return (await this.cs.lire('certification_referentiel?select=code,nom,organisme,specialite,niveau&order=nom')) || []
    } catch {
      return []
    }
  }

  // Motifs de refus de mes certifications : la fiche (pro_profile) ne les renvoie pas
  async refusCertifications(): Promise<Record<string, string>> {
    try {
      const l: any[] = (await this.cs.lire(`certifications?select=id,motif_refus&user_id=eq.${this.cs.monId}&motif_refus=not.is.null`)) || []
      return Object.fromEntries(l.map((c) => [c.id, c.motif_refus]))
    } catch {
      return {}
    }
  }

  supprimer(table: 'experiences' | 'educations' | 'certifications' | 'portfolio_projects', id: string): Promise<any> {
    return this.cs.supprimer(`${table}?id=eq.${id}`)
  }

  // Renvoie le numéro du signalement ; l'équipe l'examine et la personne est prévenue de la décision
  signaler(utilisateur: string, motif: string, details: string): Promise<number> {
    return this.cs.rpc('report_profile', { p_user: utilisateur, p_motif: motif, p_details: details })
  }

  demanderConnexion(destinataire: string): Promise<any> {
    return this.cs.ecrire('POST', 'connections', { destinataire_id: destinataire })
  }

  // Texte du CV, partageable ou copiable (le PDF se fait depuis la feuille de partage)
  cv(p: ProfilPro, fr: boolean): string {
    const l: string[] = []
    l.push(`${p.prenom} ${p.nom}`.trim().toUpperCase())
    if (p.titre) l.push(p.titre)
    if (p.ville) l.push(p.ville)
    l.push(`SankoTalent ${p.numero}`)
    const liens = [p.liens.linkedin, p.liens.github, p.liens.portfolio].filter((x) => x)
    if (liens.length) l.push(...(liens as string[]))
    if (p.aPropos) l.push('', fr ? 'PROFIL' : 'PROFILE', p.aPropos)
    if (p.langues.length) l.push('', fr ? 'LANGUES' : 'LANGUAGES', p.langues.join(' · '))
    if (p.competences.length) l.push('', fr ? 'COMPÉTENCES' : 'SKILLS', p.competences.join(' · '))
    if (p.experiences.length) {
      l.push('', fr ? 'EXPÉRIENCE' : 'EXPERIENCE')
      for (const e of p.experiences) {
        const periode = `${e.debut.slice(0, 7)} – ${e.fin ? e.fin.slice(0, 7) : fr ? "aujourd'hui" : 'present'}`
        l.push(`${e.poste}, ${e.organisation}${e.ville ? ' (' + e.ville + ')' : ''} · ${periode}${e.verifiee ? (fr ? ' · vérifiée' : ' · verified') : ''}`)
        if (e.description) l.push(`  ${e.description}`)
      }
    }
    if (p.projets.length) {
      l.push('', fr ? 'PROJETS RÉALISÉS' : 'PROJECTS')
      for (const x of p.projets) {
        l.push(`${x.titre}${x.annee ? ' (' + x.annee + ')' : ''}${x.lien ? ' — ' + x.lien : ''}`)
        if (x.description) l.push(`  ${x.description}`)
      }
    }
    if (p.etudes.length) {
      l.push('', fr ? 'FORMATION' : 'EDUCATION')
      for (const e of p.etudes) l.push(`${e.diplome}${e.domaine ? ', ' + e.domaine : ''} — ${e.etablissement}${e.fin ? ' (' + e.fin + ')' : ''}`)
    }
    // Un badge révoqué ne figure pas au CV ; un badge expiré y reste, sans code, marqué « expiré »
    const badges = p.badges.filter((b) => etatBadge(b) !== 'revoque')
    if (p.certifications.length || badges.length) {
      l.push('', 'CERTIFICATIONS')
      for (const c of p.certifications) l.push(`${c.nom} — ${c.organisme}${c.obtenue_le ? ' (' + c.obtenue_le.slice(0, 7) + ')' : ''}`)
      for (const b of badges)
        l.push(`${fr ? b.nom_fr : b.nom_en} — SankoTalent (${etatBadge(b) === 'expire' ? (fr ? 'expiré' : 'expired') : 'code ' + b.code})`)
    }
    return l.join('\n')
  }
}
