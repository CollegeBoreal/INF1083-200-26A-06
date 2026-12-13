import { URL_VERIFICATION } from '../../shared/recus.service'
import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs, ImageSource } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import {
  AccesDocument,
  FichePaie,
  libellePeriode,
  PaiementsService,
  PeriodePaie,
  Rectificatif,
  rectificatifEnVigueur,
  TypePeriode,
} from '../../shared/paiements.service'
import { apparaitre, pulser, zoomer } from '../../shared/animations'
import { formatDate, formatDateHeure, formatNombre } from '../../shared/formats'

export type Onglet = 'releves' | TypePeriode

// Fiches de paie : émises automatiquement à chaque versement approuvé (quatre yeux),
// impossibles à modifier, et vérifiables par code QR sans dévoiler les montants.
// Migration 0052 : onglets Hebdomadaire et Mensuel (calculés au fuseau de Kinshasa), rectificatifs
// visibles (le document d'origine reste, marqué « annulé ») et journal des consultations.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Fiches',
  templateUrl: './fiches.component.html',
})
export class FichesComponent implements OnInit {
  apparaitre = apparaitre
  zoomer = zoomer
  readonly onglets: Onglet[] = ['releves', 'semaine', 'mois']
  onglet: Onglet = 'releves'
  liste: FichePaie[] = []
  rectificatifs: Rectificatif[] = []
  periodes: Record<TypePeriode, PeriodePaie[] | null> = { semaine: null, mois: null }
  journal: AccesDocument[] = []
  journalOuvert = false
  ouverte = ''
  qr: ImageSource = null
  chargement = true
  erreur = ''

  constructor(public l: LangueService, private ps: PaiementsService, private zone: NgZone) {}

  async ngOnInit(): Promise<void> {
    try {
      const [liste, rectificatifs] = await Promise.all([this.ps.fiches(), this.ps.rectificatifs()])
      this.zone.run(() => {
        this.liste = liste
        this.rectificatifs = rectificatifs
      })
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // Document en vigueur d'une fiche : son dernier rectificatif, sinon la fiche elle-même
  enVigueur(f: FichePaie): Rectificatif | null {
    return rectificatifEnVigueur(f.id, this.rectificatifs)
  }

  chaine(f: FichePaie): Rectificatif[] {
    return this.rectificatifs.filter((r) => r.ficheId === f.id)
  }

  remplacant(r: Rectificatif): Rectificatif | null {
    return this.rectificatifs.find((n) => n.remplaceId === r.id) || null
  }

  netEnVigueur(f: FichePaie): number {
    return this.enVigueur(f)?.net ?? f.net
  }

  // Total des montants en vigueur, en USD seulement (USD et CDF ne s'additionnent pas)
  get totalNet(): string {
    const total = this.liste
      .filter((f) => f.devise === 'USD')
      .reduce((s, f) => s + this.netEnVigueur(f), 0)
    return formatNombre(total, this.l.base, 2)
  }

  montant(n: number, f: { devise: string }): string {
    return `${formatNombre(n, this.l.base, 2)} ${f.devise}`
  }

  date(f: { date: string }): string {
    return formatDate(new Date(f.date), this.l.base, 'long')
  }

  get courantes(): PeriodePaie[] | null {
    return this.onglet === 'releves' ? null : this.periodes[this.onglet]
  }

  libelle(p: PeriodePaie): string {
    return libellePeriode(p.periode, this.l.base === 'fr' ? 'fr' : 'en')
  }

  async choisirOnglet(o: Onglet): Promise<void> {
    this.onglet = o
    this.ouverte = ''
    if (o === 'releves' || this.periodes[o]) return
    this.chargement = true
    try {
      const p = await this.ps.periodes(o)
      this.zone.run(() => (this.periodes[o] = p))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // Ouvre la fiche, dessine le code QR du document EN VIGUEUR et inscrit la consultation au journal
  basculer(args: any, f: FichePaie): void {
    pulser(args.object)
    if (this.ouverte === f.id) {
      this.ouverte = ''
      return
    }
    this.ouverte = f.id
    const r = this.enVigueur(f)
    this.qr = this.ps.qr(`${URL_VERIFICATION}/paie/${r ? r.jeton : f.jeton}`)
    this.ps.journaliser(r ? 'rectificatif' : 'releve', r ? r.publicId : f.publicId).catch(() => undefined)
  }

  basculerPeriode(args: any, p: PeriodePaie): void {
    pulser(args.object)
    const cle = `${p.periode}|${p.devise}`
    if (this.ouverte === cle) {
      this.ouverte = ''
      return
    }
    this.ouverte = cle
    this.ps.journaliser(this.onglet === 'semaine' ? 'hebdomadaire' : 'mensuel', p.periode).catch(() => undefined)
  }

  async basculerJournal(): Promise<void> {
    this.journalOuvert = !this.journalOuvert
    if (!this.journalOuvert) return
    try {
      const j = await this.ps.journalAcces()
      this.zone.run(() => (this.journal = j))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  dateHeure(a: AccesDocument): string {
    return formatDateHeure(new Date(a.date), this.l.base, 'court')
  }

  async verifier(args: any, f: FichePaie): Promise<void> {
    pulser(args.object)
    const r = this.enVigueur(f)
    try {
      const v = await this.ps.verifierFiche(r ? r.jeton : f.jeton)
      await Dialogs.alert({
        title: v?.authentique ? this.l.t('fiches.authentique') : this.l.t('fiches.inconnue'),
        message: v?.authentique ? this.l.t('fiches.preuve').replace('{n}', v.document).replace('{d}', v.emis_le) : '',
        okButtonText: 'OK',
      })
    } catch {
      await Dialogs.alert({ title: this.l.t('compte.erreur.reseau'), okButtonText: 'OK' })
    }
  }
}
