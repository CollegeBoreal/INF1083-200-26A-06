import { Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Dialogs, Utils, isIOS } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { ProfilPro, ProfilProService } from '../../shared/profil-pro.service'
import { apparaitre } from '../../shared/animations'

declare const UIActivityViewController: any

type Section = 'experience' | 'etude' | 'certification' | null

// Profil professionnel : présentation, expériences (les missions SankoTalent sont « vérifiées »),
// études, certifications, badges SankoTalent, recommandations, export CV et ajout à LinkedIn.
@Component({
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

  // Ajout d'un élément
  ajout: Section = null
  f: Record<string, string> = {}

  constructor(public l: LangueService, public cs: CompteService, private ps: ProfilProService, private zone: NgZone, route: ActivatedRoute) {
    this.utilisateur = route.snapshot.params['id'] || ''
  }

  ngOnInit(): void {
    this.charger()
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

  async charger(): Promise<void> {
    if (!this.cs.connecte) {
      this.chargement = false
      this.erreur = this.l.t('profilPro.connexion')
      return
    }
    this.chargement = true
    try {
      const p = await this.ps.profil(this.utilisateur || undefined)
      this.zone.run(() => {
        this.p = p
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
    const m = (d: string) => new Date(d).toLocaleDateString(this.l.base === 'fr' ? 'fr-CA' : 'en-CA', { month: 'short', year: 'numeric' })
    return `${m(debut)} – ${fin ? m(fin) : this.l.t('profilPro.aujourdhui')}`
  }

  modifier(): void {
    if (!this.p) return
    this.titre = this.p.titre
    this.aPropos = this.p.aPropos
    this.competences = this.p.competences.join(', ')
    this.disponibilite = this.p.disponibilite
    this.visibilite = this.p.visibilite
    this.edition = true
  }

  async enregistrer(): Promise<void> {
    this.envoi = true
    try {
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
      this.zone.run(() => (this.edition = false))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  ouvrirAjout(s: Section): void {
    this.ajout = s
    this.f = {}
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
        if (!f.nom || !f.organisme) throw new Error(this.l.t('profilPro.champsRequis'))
        await this.ps.ajouterCertification({ nom: f.nom.trim(), organisme: f.organisme.trim(), numero: f.numero, obtenue_le: this.date(f.obtenue), url_verification: f.url })
      }
      this.zone.run(() => (this.ajout = null))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || e?.message || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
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
  ajouterLinkedIn(b: { nom_fr: string; nom_en: string; date: string; code: string }): void {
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
