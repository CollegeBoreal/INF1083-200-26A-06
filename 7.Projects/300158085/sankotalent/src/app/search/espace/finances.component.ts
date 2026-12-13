import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { apparaitre } from '../../shared/animations'
import { formatDate, formatNombre } from '../../shared/formats'

interface Mois {
  mois: string
  entrees: number
  formations: number
  missions: number
  abonnements: number
  remises: number
  versements: number
  commissions: number
  depenses: number
  sorties: number
  solde: number
}

// Finances de SANKOVEYA : réservé au propriétaire. Le serveur refuse toute autre personne,
// administrateurs compris (fonction finance_overview, migration 0013).
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Finances',
  templateUrl: './finances.component.html',
})
export class FinancesComponent implements OnInit {
  apparaitre = apparaitre
  f: any = null
  mois: Mois[] = []
  max = 1
  periode = 12
  periodes = [3, 6, 12]
  chargement = true
  erreur = ''

  // Saisie d'une dépense
  ajout = false
  envoi = false
  categories = ['salaires', 'hebergement_logiciels', 'internet_telephone', 'marketing', 'transport', 'materiel',
    'loyer_bureau', 'impots_taxes', 'frais_bancaires', 'formation_formateurs', 'juridique_comptable', 'autre']
  devises = ['USD', 'CDF', 'CAD']
  d = { categorie: 'hebergement_logiciels', description: '', montant: '', devise: 'USD', fournisseur: '', reference: '', date: '' }
  depenses: any[] = []

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    this.chargement = true
    try {
      const [f, dep] = await Promise.all([
        this.cs.rpc('finance_overview', { p_mois: this.periode }),
        this.cs.lire('expenses?select=public_id,depense_le,categorie,description,montant,devise,fournisseur&order=depense_le.desc&limit=20'),
      ])
      const mois: Mois[] = (f?.mois || []).map((m: any) => {
        const o: any = { mois: m.mois }
        for (const k of Object.keys(m)) if (k !== 'mois') o[k] = Number(m[k])
        return o as Mois
      })
      this.zone.run(() => {
        this.f = f
        this.mois = mois
        this.max = Math.max(1, ...mois.map((m) => Math.max(m.entrees, m.sorties)))
        this.depenses = dep || []
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  choisirPeriode(p: number): void {
    this.periode = p
    this.charger()
  }

  usd(n: unknown): string {
    const v = Number(n || 0)
    return (v < 0 ? '−' : '') + formatNombre(Math.abs(v), this.l.base, 2) + ' $'
  }

  nomMois(m: string): string {
    const [a, mm] = m.split('-').map(Number)
    return formatDate(new Date(a, mm - 1, 1), this.l.base, 'mois')
  }

  // Hauteur d'une barre du graphique (0 à 120)
  hauteur(v: number): number {
    return Math.max(2, Math.round((v / this.max) * 120))
  }

  // Évolution du mois en cours par rapport au précédent
  get evolution(): number | null {
    const n = this.mois.length
    if (n < 2 || !this.mois[n - 2].entrees) return null
    return Math.round(((this.mois[n - 1].entrees - this.mois[n - 2].entrees) / this.mois[n - 2].entrees) * 100)
  }

  get colonnes(): string {
    return this.mois.map(() => '*').join(',') || '*'
  }

  get moisCourant(): Mois | null {
    return this.mois[this.mois.length - 1] || null
  }

  async enregistrerDepense(): Promise<void> {
    const montant = Number(String(this.d.montant).replace(',', '.'))
    if (!this.d.description.trim() || !(montant > 0)) {
      this.erreur = this.l.t('finances.depense.invalide')
      return
    }
    this.envoi = true
    try {
      await this.cs.ecrire('POST', 'expenses', {
        categorie: this.d.categorie,
        description: this.d.description.trim(),
        montant,
        devise: this.d.devise,
        fournisseur: this.d.fournisseur.trim() || null,
        reference: this.d.reference.trim() || null,
        depense_le: /^\d{4}-\d{2}-\d{2}$/.test(this.d.date.trim()) ? this.d.date.trim() : undefined,
      })
      this.zone.run(() => {
        this.ajout = false
        this.d = { ...this.d, description: '', montant: '', fournisseur: '', reference: '', date: '' }
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }
}
