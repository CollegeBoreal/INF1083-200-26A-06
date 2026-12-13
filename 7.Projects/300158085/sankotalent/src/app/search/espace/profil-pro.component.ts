import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Dialogs, ImageSource, Utils, isIOS, path } from '@nativescript/core'
import { create, ImagePickerMediaType } from '@nativescript/imagepicker'
import { dossierTemporaire, taille } from '../../shared/fichiers'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { ProfilPro, ProfilProService, Projet } from '../../shared/profil-pro.service'
import { apparaitre } from '../../shared/animations'
import { certificationExpiree, cleMotif, etatBadge, jourBadge } from '../../shared/etat-badge'
import { lireLangues, MAX_PROJETS, MOTIFS_SIGNALEMENT, normaliserLien, validerProjet, validerSignalement } from '../../shared/profil-liens'
import { formatDate } from '../../shared/formats'
import { Referentiel, statutCertification, validerCertification } from '../../shared/certifications'

declare const UIActivityViewController: any

type Section = 'experience' | 'etude' | 'certification' | 'projet' | null

// Profil professionnel : présentation, expériences (les missions SankoTalent sont « vérifiées »),
// études, certifications, badges SankoTalent, recommandations, export CV et ajout à LinkedIn.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'ProfilProPage',
  templateUrl: './profil-pro.component.html',
})
export class ProfilProComponent implements OnInit {
  apparaitre = apparaitre
  p: ProfilPro | null = null
  utilisateur = ''
  chargement = true
  erreur = ''
  message = ''
  envoi = false

  // Édition de la présentation
  edition = false
  titre = ''
  aPropos = ''
  competences = ''
  disponibilite = 'disponible'
  visibilite = 'entreprises'
  disponibilites = ['disponible', 'ouvert', 'en_poste', 'indisponible']
  visibilites = ['tous', 'entreprises', 'connexions']
  github = ''
  linkedin = ''
  portfolio = ''
  video = ''
  langues = ''
  maxProjets = MAX_PROJETS
  // Image du projet en cours d'ajout (JPEG réduit, dans le dossier temporaire) et images affichées
  imageProjet: { chemin: string; taille: number } | null = null
  images: Record<string, string> = {}
  // Signalement d'un profil (pas le sien)
  signalement = false
  motifs = MOTIFS_SIGNALEMENT
  motif = ''
  details = ''

  // Ajout d'un élément
  ajout: Section = null
  f: Record<string, string> = {}
  // Certifications de la liste officielle (0071) et motifs de refus de mes certifications
  referentiel: Referentiel[] = []
  refus: Record<string, string> = {}
  statutCertification = statutCertification

  constructor(public l: LangueService, public cs: CompteService, private ps: ProfilProService, private zone: NgZone, private route: ActivatedRoute, private router: RouterExtensions) {
    this.utilisateur = route.snapshot.params['id'] || ''
  }

  ngOnInit(): void {
    this.charger()
    this.cs.limite('limite_projets_portfolio', MAX_PROJETS).then((n) => this.zone.run(() => (this.maxProjets = n)))
  }

  // Seul un compte « client » (particulier) envoie une demande de service (0061)
  get estClient(): boolean {
    return this.cs.compte?.typeCompte === 'client'
  }

  // Badge de vérification : titre, puis « date · validé par … »
  titreVerification(v: any): string {
    if (v.type === 'examen') {
      return this.l.t('verif.examen') + ' · ' + this.l.t('prog2.specialite.' + v.specialite) + ' · ' + this.l.t('niveau.' + v.niveau)
    }
    return this.l.t('verif.' + v.type)
  }

  detailVerification(v: any): string {
    const quoi = v.type === 'identite' ? this.l.t('verif.methode.' + v.detail)
      : v.type === 'entretien' ? this.l.t('prog2.specialite.' + v.specialite)
      : v.type === 'examen' ? '' : v.detail
    const par = v.par ? this.l.t('verif.par').replace('{n}', v.par) : this.l.t('verif.parSankoTalent')
    return [quoi, (v.date || '').slice(0, 10), par].filter((x) => x).join(' · ')
  }

  // Missions réussies · années d'expérience · langues
  get metaFiche(): string {
    const p = this.p
    if (!p) return ''
    return [
      p.missions !== null ? this.l.t('profilPro.missions').replace('{n}', '' + p.missions) : '',
      p.anneesExperience !== null ? this.l.t('profilPro.annees').replace('{n}', '' + p.anneesExperience) : '',
      p.langues.length ? this.l.t('profilPro.langues') + ' : ' + p.langues.join(', ') : '',
    ].filter((x) => x).join(' · ')
  }

  async charger(): Promise<void> {
    if (!this.cs.connecte) {
      this.chargement = false
      this.erreur = this.l.t('profilPro.connexion')
      return
    }
    this.chargement = true
    try {
      const p = await this.ps.profil(this.utilisateur || undefined)
      // Hors ligne, les images des projets (adresses signées) ne sont pas disponibles
      const images = p.horsLigne ? {} : await this.ps.imagesProjets(p.projets)
      const refus = p.moi && !p.horsLigne ? await this.ps.refusCertifications() : {}
      this.zone.run(() => {
        this.p = p
        this.images = images
        this.refus = refus
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  get nomComplet(): string {
    return this.p ? `${this.p.prenom} ${this.p.nom}`.trim() || this.l.t('profilPro.sansNom') : ''
  }

  get initiales(): string {
    return this.p ? ((this.p.prenom[0] || '') + (this.p.nom[0] || '')).toUpperCase() || 'ST' : ''
  }

  periode(debut: string, fin?: string | null): string {
    const m = (d: string) => formatDate(new Date(d), this.l.base, 'moisAn')
    return `${m(debut)} – ${fin ? m(fin) : this.l.t('profilPro.aujourdhui')}`
  }

  modifier(): void {
    if (!this.p) return
    this.titre = this.p.titre
    this.aPropos = this.p.aPropos
    this.competences = this.p.competences.join(', ')
    this.disponibilite = this.p.disponibilite
    this.visibilite = this.p.visibilite
    this.github = this.p.liens.github || ''
    this.linkedin = this.p.liens.linkedin || ''
    this.portfolio = this.p.liens.portfolio || ''
    this.video = this.p.liens.video || ''
    this.langues = this.p.langues.join(', ')
    this.edition = true
  }

  async enregistrer(): Promise<void> {
    this.envoi = true
    this.erreur = ''
    try {
      // Liens vérifiés avant tout envoi (mêmes règles que le serveur)
      const liens = {
        github_url: normaliserLien('github', this.github),
        linkedin_url: normaliserLien('linkedin', this.linkedin),
        portfolio_url: normaliserLien('portfolio', this.portfolio),
        video_url: normaliserLien('video', this.video),
        languages: lireLangues(this.langues),
      }
      await this.ps.enregistrerPresentation({
        titre: this.titre.trim(),
        a_propos: this.aPropos.trim(),
        disponibilite: this.disponibilite,
        visibilite: this.visibilite,
        competences: this.competences
          .split(',')
          .map((c) => c.trim())
          .filter((c) => c)
          .slice(0, 30),
      })
      await this.ps.enregistrerLiens(liens)
      this.zone.run(() => (this.edition = false))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || (e?.message?.startsWith('profilPro.') ? this.l.t(e.message) : this.l.t('compte.erreur.reseau'))))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  ouvrirAjout(s: Section): void {
    this.ajout = s
    this.f = {}
    if (s === 'certification' && !this.referentiel.length) {
      this.ps.referentiel().then((r) => this.zone.run(() => (this.referentiel = r)))
    }
    this.imageProjet = null
    this.erreur = ''
  }

  // Dates saisies AAAA-MM ; on les complète au premier du mois
  private date(v: string): string | null {
    const t = (v || '').trim()
    if (!t) return null
    if (/^\d{4}-\d{2}$/.test(t)) return `${t}-01`
    if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t
    throw new Error(this.l.t('profilPro.dateInvalide'))
  }

  async ajouter(): Promise<void> {
    this.envoi = true
    this.erreur = ''
    try {
      const f = this.f
      if (this.ajout === 'experience') {
        if (!f.poste || !f.organisation || !f.debut) throw new Error(this.l.t('profilPro.champsRequis'))
        await this.ps.ajouterExperience({ poste: f.poste.trim(), organisation: f.organisation.trim(), ville: f.ville, debut: this.date(f.debut), fin: this.date(f.fin), description: f.description })
      } else if (this.ajout === 'etude') {
        if (!f.etablissement || !f.diplome) throw new Error(this.l.t('profilPro.champsRequis'))
        await this.ps.ajouterEtude({ etablissement: f.etablissement.trim(), diplome: f.diplome.trim(), domaine: f.domaine, debut: Number(f.debut) || undefined, fin: Number(f.fin) || undefined })
      } else if (this.ajout === 'certification') {
        const err = validerCertification(f)
        if (err) throw new Error(this.l.t(err))
        await this.ps.ajouterCertification({ nom: f.nom.trim(), organisme: f.organisme.trim(), numero: f.numero, obtenue_le: this.date(f.obtenue), expire_le: this.date(f.expire), url_verification: f.url, referentiel: f.referentiel || null })
      } else if (this.ajout === 'projet') {
        if ((this.p?.projets.length || 0) >= this.maxProjets) throw new Error('profilPro.projet.max')
        await this.ps.ajouterProjet(validerProjet({ titre: f.titre, description: f.description, lien: f.lien, annee: f.annee }), this.p?.projets.length || 0, this.imageProjet || undefined)
      }
      this.zone.run(() => (this.ajout = null))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || (e?.message ? this.l.t(e.message) : '') || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  // Certification de la liste officielle (badge de niveau après approbation) ou autre (saisie libre)
  async choisirCertification(): Promise<void> {
    const autre = this.l.t('profilPro.cert.autre')
    const choix = await Dialogs.action({
      title: this.l.t('profilPro.cert.choisir'),
      cancelButtonText: this.l.t('adminBadges.annuler'),
      actions: [...this.referentiel.map((r) => r.nom), autre],
    })
    const r = this.referentiel.find((x) => x.nom === choix)
    this.zone.run(() => {
      if (r) this.f = { ...this.f, referentiel: r.code, nom: r.nom, organisme: r.organisme }
      else if (choix === autre) this.f = { ...this.f, referentiel: '', nom: '', organisme: '' }
    })
  }

  nomReferentiel(): string {
    const r = this.f['referentiel']
    return r ? this.f['nom'] : this.l.t(r === '' ? 'profilPro.cert.autre' : 'profilPro.cert.choisir')
  }

  statutTexte(c: { id?: string; referentiel?: string | null; verifiee?: boolean | null }): string {
    const s = statutCertification({ ...c, motif_refus: c.id ? this.refus[c.id] : null })
    if (s === 'refusee') return this.l.t('profilPro.cert.refusee').replace('{m}', this.refus[c.id || ''])
    if (s === 'verifiee') return this.l.t('profilPro.verifiee')
    return s ? this.l.t('profilPro.cert.' + s) : ''
  }

  // Image du projet : choisie dans la photothèque, réduite à 1600 px et ré-encodée en JPEG
  // (plus légère, sans les métadonnées de l'appareil comme le lieu)
  async choisirImageProjet(): Promise<void> {
    try {
      const sel: any[] = await create({ mode: 'single', mediaType: ImagePickerMediaType.Image }).present()
      if (!sel?.length) return
      const src = await ImageSource.fromAsset(sel[0].asset)
      const reduite = src.width > 1600 || src.height > 1600 ? src.resize(1600) : src
      const dest = path.join(dossierTemporaire().path, `${Date.now()}-projet.jpg`)
      reduite.saveToFile(dest, 'jpg', 80)
      this.zone.run(() => (this.imageProjet = { chemin: dest, taille: taille(dest) }))
    } catch {
      // annulé par la personne
    }
  }

  async retirerProjet(x: Projet): Promise<void> {
    const ok = await Dialogs.confirm({
      message: this.l.t('profilPro.retirer.confirmer'),
      okButtonText: this.l.t('profilPro.retirer'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok) return
    try {
      await this.ps.retirerProjet(x)
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  // Demande de service d'un particulier à ce professionnel (0058)
  demanderService(): void {
    if (!this.p) return
    this.router.navigate(['../../nouvelle-demande', this.p.id], { relativeTo: this.route, queryParams: { nom: this.nomComplet } })
  }

  ouvrirSignalement(): void {
    this.signalement = true
    this.motif = ''
    this.details = ''
    this.erreur = ''
    this.message = ''
  }

  async signaler(): Promise<void> {
    if (!this.p) return
    this.envoi = true
    this.erreur = ''
    try {
      const s = validerSignalement(this.motif, this.details)
      const numero = await this.ps.signaler(this.p.id, s.motif, s.details)
      this.zone.run(() => {
        this.signalement = false
        this.message = this.l.t('signaler.envoye').replace('{n}', String(numero))
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || (e?.message ? this.l.t(e.message) : '') || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  ouvrirLien(url: string | null): void {
    if (url) Utils.openUrl(url)
  }

  // « https://github.com/kevin » → « github.com/kevin »
  lienCourt(url: string): string {
    return url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')
  }

  async retirer(table: 'experiences' | 'educations' | 'certifications', id?: string): Promise<void> {
    const ok = await Dialogs.confirm({
      message: this.l.t('profilPro.retirer.confirmer'),
      okButtonText: this.l.t('profilPro.retirer'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok || !id) return
    try {
      await this.ps.supprimer(table, id)
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  // CV texte via la feuille de partage du téléphone (Mail, Notes, Fichiers → PDF)
  partagerCv(): void {
    if (!this.p) return
    const texte = this.ps.cv(this.p, this.l.base === 'fr')
    if (isIOS) {
      const vc = UIActivityViewController.alloc().initWithActivityItemsApplicationActivities([texte], null)
      const racine = Utils.ios.getRootViewController()
      let haut = racine
      while (haut?.presentedViewController) haut = haut.presentedViewController
      if (vc.popoverPresentationController) vc.popoverPresentationController.sourceView = haut.view
      haut.presentViewControllerAnimatedCompletion(vc, true, null)
    } else {
      const Intent = (globalThis as any).android.content.Intent
      const intention = new Intent(Intent.ACTION_SEND)
      intention.setType('text/plain')
      intention.putExtra(Intent.EXTRA_TEXT, texte)
      const choix = Intent.createChooser(intention, this.l.t('profilPro.cv'))
      choix.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      Utils.android.getApplicationContext().startActivity(choix)
    }
  }

  // Formulaire officiel « Ajouter une licence ou certification » de LinkedIn, prérempli
  etatBadge = etatBadge
  certificationExpiree = certificationExpiree

  // « Expire le … » ou, la date passée, « Expirée le … » (0067)
  expirationCertification(c: { expire_le?: string | null }): string {
    return this.l.t(certificationExpiree(c) ? 'profilPro.certExpiree' : 'profilPro.certExpire').replace('{d}', jourBadge(c.expire_le || ''))
  }

  // Badge révoqué ou expiré (serveur 0066) : « Révoqué le … · motif » ou « Expiré le … », sans code
  mentionBadge(b: { date: string; expire_le?: string | null; revoque_le?: string | null; motif?: string | null }): string {
    if (b.revoque_le) return this.l.t('badges.revoque').replace('{d}', jourBadge(b.revoque_le)) + ' · ' + this.l.t(cleMotif(b.motif))
    return this.l.t('badges.expire').replace('{d}', jourBadge(b.expire_le || b.date))
  }

  ajouterLinkedIn(b: { nom_fr: string; nom_en: string; date: string; code: string | null }): void {
    const d = new Date(b.date)
    const params = [
      'startTask=CERTIFICATION_NAME',
      'name=' + encodeURIComponent(this.l.base === 'fr' ? b.nom_fr : b.nom_en),
      'organizationName=' + encodeURIComponent('SANKOVEYA Technologies'),
      'issueYear=' + d.getFullYear(),
      'issueMonth=' + (d.getMonth() + 1),
      'certId=' + encodeURIComponent(b.code),
    ]
    Utils.openUrl('https://www.linkedin.com/profile/add?' + params.join('&'))
  }

  async connecter(): Promise<void> {
    if (!this.p) return
    try {
      await this.ps.demanderConnexion(this.p.id)
      this.zone.run(() => (this.message = this.l.t('profilPro.connexionEnvoyee')))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('profilPro.connexionDeja')))
    }
  }
}
