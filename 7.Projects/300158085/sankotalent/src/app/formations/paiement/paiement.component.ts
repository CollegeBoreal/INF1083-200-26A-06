import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { LangueService } from '../../shared/langue.service'
import { NavigationService } from '../../shared/navigation.service'
import { CompteService } from '../../shared/compte.service'
import { MOYENS_PAIEMENT, PaiementsService, Recu } from '../../shared/paiements.service'
import { apparaitre, pulser, zoomer } from '../../shared/animations'
import { HorsLigneService } from '../../shared/hors-ligne.service'
import { formatDateHeure, formatNombre } from '../../shared/formats'

// Écran de paiement (mode simulation) puis reçu
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Paiement',
  templateUrl: './paiement.component.html',
})
export class PaiementComponent implements OnInit {
  apparaitre = apparaitre
  zoomer = zoomer
  moyens = MOYENS_PAIEMENT
  moyen = 'mobile_money'
  inscriptionId = ''
  publicId = ''
  titre = ''
  montant = 0
  prixInitial = 0
  remisePct = 0
  code = ''
  devise: 'USD' | 'CDF' = 'USD'
  taux = 0 // CDF pour 1 USD, lu sur le serveur
  get tauxTexte(): string {
    return formatNombre(this.taux, 'fr', 0, 4)
  }
  recu: Recu = null
  chargement = true
  traitement = false
  erreur = ''

  constructor(
    public l: LangueService,
    private cs: CompteService,
    private ps: PaiementsService,
    private nav: NavigationService,
    private router: RouterExtensions,
    route: ActivatedRoute,
    private zone: NgZone,
    private hl: HorsLigneService,
  ) {
    this.inscriptionId = route.snapshot.params['id']
  }
  // Montant ou nombre dans la langue de l'app (sans Intl sur iOS : voir shared/formats.ts)
  nombre(n: number, decimales = 2): string {
    return formatNombre(Number(n) || 0, this.l.base, decimales)
  }


  async ngOnInit(): Promise<void> {
    try {
      // Résumé lu sur le serveur : l'application n'invente jamais le montant
      const l = await this.cs.lire(
        `enrollments?select=public_id,status,session:training_sessions(training:trainings(title_fr,title_en,price_usd))&id=eq.${this.inscriptionId}`,
      )
      const e = l?.[0]
      const recu = await this.ps.recu(this.inscriptionId)
      const taux = await this.cs.tauxCdf()
      this.zone.run(() => {
        this.publicId = e?.public_id || ''
        this.titre = this.l.base === 'fr' ? e?.session?.training?.title_fr : e?.session?.training?.title_en
        this.montant = Number(e?.session?.training?.price_usd) || 0
        this.prixInitial = this.montant
        this.recu = recu
        this.taux = taux
      })
      if (!recu) await this.calculer(false)
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // Promotion en cours ou code promo : le prix final vient du serveur
  async calculer(afficherErreur = true): Promise<void> {
    try {
      const a = await this.ps.apercu(this.inscriptionId, this.code)
      this.zone.run(() => {
        this.prixInitial = Number(a.prix)
        this.montant = Number(a.final)
        this.remisePct = Number(a.remise_pct)
        this.erreur = ''
      })
    } catch (e: any) {
      if (afficherErreur) this.zone.run(() => (this.erreur = e?.detail || this.l.t('paiement.erreur')))
    }
  }

  // Montant affiché dans la devise choisie (francs entiers en CDF, comme sur le serveur)
  get prix(): string {
    return this.devise === 'CDF' ? formatNombre(Math.round(this.montant * this.taux), 'fr') + ' CDF' : this.montant + ' USD'
  }

  choisirDevise(args: any, d: 'USD' | 'CDF'): void {
    pulser(args.object)
    this.devise = d
  }

  choisir(args: any, m: string): void {
    pulser(args.object)
    this.moyen = m
  }

  async payer(args: any): Promise<void> {
    pulser(args.object)
    if (this.traitement) return
    // Section 19 : un paiement se valide toujours en ligne, jamais mis en file
    if (!this.hl.enLigne) {
      this.erreur = this.l.t('paiement.horsLigne')
      return
    }
    this.traitement = true
    this.erreur = ''
    try {
      // Petite attente : le temps d'échange avec un prestataire réel
      await new Promise((r) => setTimeout(r, 1200))
      const recu = await this.ps.payer(this.inscriptionId, this.moyen, this.code, this.devise)
      this.zone.run(() => (this.recu = recu))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('paiement.erreur')))
    } finally {
      this.zone.run(() => (this.traitement = false))
    }
  }

  date(): string {
    return formatDateHeure(new Date(this.recu.date), this.l.base, 'court')
  }

  // Reçu normalisé émis par le serveur, dans l'onglet Mon profil
  voirRecuNormalise(args: any): void {
    pulser(args.object)
    this.nav.onglet = 3
    setTimeout(() => this.router.navigate([{ outlets: { searchTab: ['search', 'recus'] } }]), 250)
  }

  // Le portail étudiant est dans l'onglet Mon profil
  voirPortail(args: any): void {
    pulser(args.object)
    this.nav.onglet = 3
    setTimeout(() => this.router.navigate([{ outlets: { searchTab: ['search', 'portail'] } }]), 250)
  }
}
