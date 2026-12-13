import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { ApplicationSettings, Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { FormationsService } from '../../shared/formations.service'
import { CompteService } from '../../shared/compte.service'
import { NavigationService } from '../../shared/navigation.service'
import { MonInscription, OffreFormation, PaiementsService } from '../../shared/paiements.service'
import { Formation, COULEURS, symboleFormation, marqueFormation, iconeFormation } from '../../shared/formations'
import { categorieParCle } from '../../shared/categories'
import { courrielValide, envoyerCourriel } from '../../shared/courriel'
import { VILLES } from '../../shared/villes'
import { apparaitre, pulser, zoomer } from '../../shared/animations'
import { formatDate } from '../../shared/formats'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'FormationDetail',
  templateUrl: './formation-detail.component.html',
  styleUrls: ['./formation-detail.component.css'],
})
export class FormationDetailComponent implements OnInit {
  f: Formation
  apparaitre = apparaitre
  zoomer = zoomer
  symbole = symboleFormation
  marque = marqueFormation
  icone = iconeFormation
  niveaux = ['debutant', 'intermediaire', 'avance']

  // Formulaire d'inscription (prérempli avec le nom de « Mon profil »)
  nom = ApplicationSettings.getString('profil.nom', '')
  courriel = ''
  telephone = ''
  villes = VILLES
  indexVille = 0 // Kinshasa par défaut

  get ville(): string {
    return this.villes[this.indexVille] || ''
  }

  niveau = 'debutant'
  erreur = ''

  // Inscription en ligne (compte connecté) : sessions et prix viennent du serveur
  offre: OffreFormation = null
  sessionChoisie = 0
  inscription: MonInscription = null
  enCours = false
  // Pourquoi l'inscription en ligne n'apparaît pas : '' | 'introuvable' | 'reseau'
  etatEnLigne = ''

  constructor(
    private route: ActivatedRoute,
    public l: LangueService,
    public fs: FormationsService,
    public cs: CompteService,
    private ps: PaiementsService,
    private router: RouterExtensions,
    private zone: NgZone,
    private nav: NavigationService,
  ) {}

  // La connexion est dans l'onglet Mon profil
  allerConnexion(args: any): void {
    pulser(args.object)
    this.nav.onglet = 3
    setTimeout(() => this.router.navigate([{ outlets: { searchTab: ['search', 'default'] } }]), 250)
  }

  ngOnInit(): void {
    this.f = this.fs.getFormation(+this.route.snapshot.params['id'])
    const deja = this.fs.inscriptions.find((i) => i.formationId === this.f?.id)
    if (deja) {
      this.nom = deja.nom
      this.courriel = deja.courriel
      this.telephone = deja.telephone
      this.indexVille = Math.max(0, this.villes.indexOf(deja.ville))
      this.niveau = deja.niveau
    }
    if (this.cs.compte?.telephone && !this.telephone) this.telephone = this.cs.compte.telephone
    this.chargerOffre()
  }

  async chargerOffre(): Promise<void> {
    if (!this.cs.connecte || !this.f) return
    try {
      const offre = await this.ps.offre(this.f.code)
      const ins = offre ? await this.ps.monInscription(offre.sessions.map((s) => s.id)) : null
      this.zone.run(() => {
        this.offre = offre
        this.inscription = ins
        this.etatEnLigne = offre && offre.sessions.length ? '' : 'introuvable'
      })
    } catch (e) {
      // Le formulaire par courriel reste disponible, mais on dit pourquoi
      console.log('[SankoTalent] Inscription en ligne indisponible :', e?.cle || e)
      // Cause précise pour le diagnostic : clé publique absente de la compilation, session expirée, ou réseau
      const cause = e?.cle === 'compte.erreur.indisponible' ? 'configuration' : e?.cle === 'compte.erreur.session' ? 'session' : 'reseau'
      this.zone.run(() => (this.etatEnLigne = cause))
    }
  }

  get enLigne(): boolean {
    return !!this.offre && this.offre.sessions.length > 0
  }

  get prix(): string {
    return this.offre.prix ? `${this.offre.prix} USD` : this.l.t('paiement.gratuit')
  }

  dateSession(i: number): string {
    const s = this.offre.sessions[i]
    const f = (d: string) => formatDate(new Date(d + 'T12:00:00'), this.l.base, 'court')
    return `${f(s.debut)} → ${f(s.fin)}`
  }

  lieuSession(i: number): string {
    const s = this.offre.sessions[i]
    return `${this.l.t('portail.mode.' + s.mode)}${s.ville ? ' · ' + s.ville : ''}`
  }

  choisirSession(args: any, i: number): void {
    pulser(args.object)
    this.sessionChoisie = i
  }

  // Inscription enregistrée sur le serveur, puis paiement (ou confirmation si gratuite)
  async inscrireEnLigne(args: any): Promise<void> {
    pulser(args.object)
    if (this.telephone.trim().length < 6) {
      this.erreur = this.l.t('paiement.erreur.telephone')
      return
    }
    this.erreur = ''
    this.enCours = true
    try {
      if (!this.inscription) {
        this.inscription = await this.ps.inscrire(this.offre.sessions[this.sessionChoisie].id, this.telephone, this.ville, this.niveau)
      }
      if (!this.offre.prix) {
        await this.ps.confirmerGratuite(this.inscription.id)
        await this.chargerOffre()
        await Dialogs.alert({ title: this.l.t('paiement.confirmee'), message: this.l.t('paiement.gratuite.texte'), okButtonText: 'OK' })
        return
      }
      this.allerPaiement()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.inconnue')))
    } finally {
      this.zone.run(() => (this.enCours = false))
    }
  }

  allerPaiement(): void {
    this.zone.run(() => this.router.navigate(['../paiement', this.inscription.id], { relativeTo: this.route }))
  }

  get couleur(): string {
    return COULEURS[this.f.categorie] || '#007FFF'
  }

  get fond(): string {
    const hex = this.couleur.replace('#', '')
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.substring(i, i + 2), 16))
    return `rgba(${r}, ${g}, ${b}, 0.15)`
  }

  get nomCategorie(): string {
    const c = categorieParCle(this.f.categorie)
    return c ? this.l.tr(c.nom) : ''
  }

  // Numéro de module sur deux chiffres : 01, 02…
  numero(i: number): string {
    return String(i + 1).padStart(2, '0')
  }

  choisirNiveau(args: any, niveau: string): void {
    pulser(args.object)
    this.niveau = niveau
  }

  async inscrire(args: any): Promise<void> {
    pulser(args.object)
    if (!this.nom.trim() || !courrielValide(this.courriel) || !this.telephone.trim()) {
      this.erreur = this.l.t('erreur.champs')
      return
    }
    this.erreur = ''
    this.fs.enregistrerInscription({
      formationId: this.f.id,
      nom: this.nom.trim(),
      courriel: this.courriel.trim(),
      telephone: this.telephone.trim(),
      ville: this.ville,
      niveau: this.niveau,
      date: Date.now(),
    })

    const titre = this.l.tr(this.f.titre)
    const corps =
      this.l.base === 'fr'
        ? `Bonjour,\n\nJe souhaite m'inscrire à la formation « ${titre} » (${this.f.code}).\n\nNom : ${this.nom}\nCourriel : ${this.courriel}\nTéléphone : ${this.telephone}\nVille : ${this.ville}\nNiveau actuel : ${this.l.t('niveau.' + this.niveau)}\n\nMerci,`
        : `Hello,\n\nI would like to enroll in the "${titre}" training (${this.f.code}).\n\nName: ${this.nom}\nEmail: ${this.courriel}\nPhone: ${this.telephone}\nCity: ${this.ville}\nCurrent level: ${this.l.t('niveau.' + this.niveau)}\n\nThank you,`
    const envoye = await envoyerCourriel(
      `SankoTalent – ${this.l.t('inscription.sujet')} ${this.f.code}`,
      corps,
      this.l.t('inscription.titre'),
      this.l.t('inscription.sansCourriel')
    )
    if (envoye) {
      await Dialogs.alert({ title: this.l.t('inscription.titre'), message: this.l.t('inscription.merci'), okButtonText: 'OK' })
    }
  }
}
