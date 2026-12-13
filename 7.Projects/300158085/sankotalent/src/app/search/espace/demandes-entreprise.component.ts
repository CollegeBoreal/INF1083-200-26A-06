import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CarriereService } from '../../shared/carriere.service'
import { CompteService } from '../../shared/compte.service'
import { MOYENS_PAIEMENT } from '../../shared/paiements.service'
import { VILLES } from '../../shared/villes'
import { apparaitre, pulser } from '../../shared/animations'
import { AvisService } from '../../shared/avis.service'
import { montantDevise } from '../../shared/formats'

const SPECIALITES = ['reseau', 'securite', 'support', 'systemes', 'developpement', 'cloud', 'projets', 'videosurveillance', 'telephonie']
const ETAPES = ['soumise', 'devis_envoye', 'devis_accepte', 'en_cours', 'livree', 'validee']

// Entreprise : demander une intervention, suivre chaque demande en étapes et suivre l'argent jalon par jalon
// (sections 33, 37 et 41.2). Les fonds restent réservés jusqu'à la validation ; le versement au professionnel
// est préparé et approuvé par deux personnes de l'équipe (quatre yeux).
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'DemandesEntreprise',
  templateUrl: './demandes-entreprise.component.html',
})
export class DemandesEntrepriseComponent implements OnInit {
  apparaitre = apparaitre
  specialites = SPECIALITES
  etapes = ETAPES
  villes = VILLES
  entreprises: { id: string; nom: string; verifiee: boolean }[] = []
  demandes: any[] = []
  chargement = true
  envoi = false
  erreur = ''
  info = ''
  formulaire = false
  // devise : choisie à la publication et gardée sans conversion (décision de Kevin ; serveur 0069-0070)
  f = { specialization: 'reseau', urgency: 'projet', city: 'Kinshasa', title: '', description: '', devise: 'USD' }
  // Où sont les talents vérifiés de la spécialité choisie (migration 0030)
  specialiteCarte = 'reseau'
  provinces: { province: string; talents: number }[] = []

  evaluees = new Set<string>()

  constructor(public l: LangueService, private cs: CarriereService, private compte: CompteService, private zone: NgZone, private avis: AvisService) {}

  ngOnInit(): void {
    this.charger()
  }

  get verifiee(): boolean {
    return this.entreprises.some((e) => e.verifiee)
  }

  async charger(): Promise<void> {
    try {
      const e = await this.cs.mesEntreprises()
      const d = await this.compte.lire(
        'service_requests?select=id,public_id,title,specialization,urgency,city,status,created_at,assigned_to,devise,' +
          'milestones(id,position,title,amount_usd,status)&order=created_at.desc&limit=30',
      )
      const evaluees = await this.avis.dejaEvaluees('entreprise_vers_professionnel')
      this.zone.run(() => {
        this.evaluees = evaluees
        this.entreprises = e
        this.demandes = (d || []).map((x: any) => ({ ...x, milestones: (x.milestones || []).sort((a: any, b: any) => a.position - b.position) }))
        this.erreur = ''
      })
      if (e.some((x) => x.verifiee)) this.chargerProvinces(this.specialiteCarte)
    } catch (err: any) {
      this.zone.run(() => (this.erreur = err?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  async chargerProvinces(s: string): Promise<void> {
    this.specialiteCarte = s
    try {
      const l = await this.compte.rpc('talents_by_province', { p_specialite: s })
      this.zone.run(() => (this.provinces = l || []))
    } catch {
      this.zone.run(() => (this.provinces = []))
    }
  }

  largeurProvince(n: number): string {
    const max = Math.max(1, ...this.provinces.map((p) => p.talents))
    const p = Math.round((100 * n) / max)
    return `${Math.max(1, p)}*, ${Math.max(0.001, 100 - p)}*`
  }

  // Frise de la demande : index de l'étape courante (litige et annulation à part)
  rang(d: any): number {
    return ETAPES.indexOf(d.status)
  }

  total(d: any, statuts?: string[]): number {
    return d.milestones.filter((m: any) => !statuts || statuts.includes(m.status)).reduce((s: number, m: any) => s + Number(m.amount_usd), 0)
  }

  // Montant dans la monnaie de la mission
  montant(d: any, n: number): string {
    return montantDevise(n, d?.devise, this.l.base)
  }

  async creer(): Promise<void> {
    const f = this.f
    if (f.title.trim().length < 5 || f.description.trim().length < 20) {
      this.erreur = this.l.t('dem.champs')
      return
    }
    const entreprise = this.entreprises.find((e) => e.verifiee)
    if (!entreprise) return
    this.envoi = true
    try {
      await this.compte.ecrire('POST', 'service_requests', {
        company_id: entreprise.id, specialization: f.specialization, urgency: f.urgency, city: f.city,
        title: f.title.trim(), description: f.description.trim(), devise: f.devise,
      })
      this.zone.run(() => {
        this.formulaire = false
        this.f = { specialization: 'reseau', urgency: 'projet', city: 'Kinshasa', title: '', description: '', devise: 'USD' }
        this.info = this.l.t('dem.envoyee')
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  async accepter(args: any, d: any): Promise<void> {
    pulser(args.object)
    const ok = await Dialogs.confirm({
      message: this.l.t('dem.accepter.confirmer').replace('{total}', this.montant(d, this.total(d))),
      okButtonText: this.l.t('dem.accepter'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (ok) await this.agir(() => this.compte.rpc('accept_quote', { p_request: d.id }))
  }

  // Paiement d'un jalon (simulation) : les fonds sont réservés, pas encore versés au professionnel
  async payer(args: any, d: any, m: any): Promise<void> {
    pulser(args.object)
    const choix = await Dialogs.action({
      title: this.l.t('dem.payer') + ' · ' + this.montant(d, Number(m.amount_usd)),
      message: this.l.t('dem.payer.texte'),
      cancelButtonText: this.l.t('examen.annuler'),
      actions: MOYENS_PAIEMENT.map((x) => this.l.t('paiement.moyen.' + x)),
    })
    const moyen = MOYENS_PAIEMENT.find((x) => this.l.t('paiement.moyen.' + x) === choix)
    if (!moyen) return
    await this.agir(async () => {
      const id = await this.compte.rpc('create_payment', { p_milestone: m.id, p_enrollment: null, p_method: moyen, p_currency: d.devise || 'USD', p_idempotency: `app-jalon-${m.id}` })
      await this.compte.rpc('pay_with_simulated_provider', { p_payment: id })
    })
  }

  // Évaluation possible après un jalon validé, une seule fois par demande
  peutEvaluer(d: any): boolean {
    return !this.evaluees.has(d.id) && d.milestones.some((m: any) => m.status === 'valide' || m.status === 'verse')
  }

  async evaluer(args: any, d: any): Promise<void> {
    pulser(args.object)
    await this.agir(async () => {
      if (await this.avis.evaluer('entreprise_vers_professionnel', d.id)) this.zone.run(() => (this.info = this.l.t('avis.merci')))
    })
  }

  async valider(args: any, m: any): Promise<void> {
    pulser(args.object)
    const ok = await Dialogs.confirm({ message: this.l.t('dem.valider.confirmer'), okButtonText: this.l.t('dem.valider'), cancelButtonText: this.l.t('examen.annuler') })
    if (ok) await this.agir(() => this.compte.rpc('validate_milestone', { p_milestone: m.id }))
  }

  private async agir(action: () => Promise<unknown>): Promise<void> {
    this.erreur = ''
    try {
      await action()
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }
}
