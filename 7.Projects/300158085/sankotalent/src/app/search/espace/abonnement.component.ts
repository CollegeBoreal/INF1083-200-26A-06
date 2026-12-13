import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { AbonnementService, Formule, MonAbonnement } from '../../shared/abonnement.service'
import { apparaitre } from '../../shared/animations'
import { formatDate, formatNombre } from '../../shared/formats'

// « Mon abonnement » : comparateur Basic / Pro / Premium, souscription, paiement, changement, résiliation
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Abonnement',
  templateUrl: './abonnement.component.html',
})
export class AbonnementComponent implements OnInit {
  apparaitre = apparaitre
  formules: Formule[] = []
  abo: MonAbonnement | null = null
  cycle: 'mensuel' | 'annuel' = 'mensuel'
  moyen = 'mobile_money'
  moyens = ['mobile_money', 'carte', 'virement']
  code = ''
  apercu: { prix: number; remise_pct: number; remise: number; final: number } | null = null
  chargement = true
  envoi = false
  erreur = ''
  message = ''

  constructor(public l: LangueService, public cs: CompteService, private as: AbonnementService, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
  }
  // Montant ou nombre dans la langue de l'app (sans Intl sur iOS : voir shared/formats.ts)
  nombre(n: number, decimales = 2): string {
    return formatNombre(Number(n) || 0, this.l.base, decimales)
  }


  async charger(): Promise<void> {
    this.chargement = true
    try {
      const [f, a] = await Promise.all([this.as.formules(), this.cs.connecte ? this.as.monAbonnement() : Promise.resolve(null)])
      this.zone.run(() => {
        this.formules = f
        this.abo = a
        if (a) this.cycle = a.cycle
      })
      if (a?.aPayer) await this.calculer()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  nomFormule(code: string): string {
    const f = this.formules.find((x) => x.code === code)
    return f ? (this.l.base === 'fr' ? f.nomFr : f.nomEn) : code
  }

  prix(f: Formule): number {
    return this.cycle === 'mensuel' ? f.mensuel : f.annuel
  }

  date(iso: string | null): string {
    if (!iso) return ''
    return formatDate(new Date(iso), this.l.base, 'long')
  }

  estActuelle(f: Formule): boolean {
    return !!this.abo && this.abo.plan === f.code
  }

  async calculer(): Promise<void> {
    if (!this.abo?.aPayer) return
    try {
      const a = await this.as.apercu(this.abo.aPayer.periode, this.code)
      this.zone.run(() => {
        this.apercu = { prix: Number(a.prix), remise_pct: Number(a.remise_pct), remise: Number(a.remise), final: Number(a.final) }
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = this.messageServeur(e)))
    }
  }

  async choisir(f: Formule): Promise<void> {
    if (!this.cs.connecte) {
      this.erreur = this.l.t('abonnement.connexion')
      return
    }
    this.envoi = true
    this.erreur = ''
    try {
      if (!this.abo) {
        const r = await this.as.souscrire(f.code, this.cycle)
        this.zone.run(() => (this.message = r?.statut === 'essai' ? this.l.t('abonnement.essaiActive') : this.l.t('abonnement.aPayer')))
      } else {
        const r = await this.as.changer(f.code)
        this.zone.run(
          () =>
            (this.message =
              r.effet === 'prochain_cycle'
                ? this.l.t('abonnement.baisse').replace('{date}', this.date(r.date || null))
                : r.montant
                  ? this.l.t('abonnement.hausse').replace('{montant}', formatNombre(Number(r.montant), this.l.base, 2))
                  : this.l.t('abonnement.change')),
        )
      }
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = this.messageServeur(e)))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  async payer(): Promise<void> {
    if (!this.abo?.aPayer) return
    this.envoi = true
    this.erreur = ''
    try {
      await this.as.payer(this.abo.aPayer.periode, this.moyen, this.code)
      this.zone.run(() => {
        this.message = this.l.t('abonnement.paye')
        this.code = ''
        this.apercu = null
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = this.messageServeur(e)))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  async resilier(): Promise<void> {
    const ok = await Dialogs.confirm({
      title: this.l.t('abonnement.resilier'),
      message: this.l.t('abonnement.resilier.confirmer').replace('{date}', this.date(this.abo?.periodeFin || null)),
      okButtonText: this.l.t('abonnement.resilier'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok) return
    try {
      await this.as.resilier()
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = this.messageServeur(e)))
    }
  }

  // Refus explicite du serveur (P0001) : message lisible ; sinon le message traduit de l'erreur
  private messageServeur(e: any): string {
    return e?.detail || (e?.cle ? this.l.t(e.cle) : this.l.t('compte.erreur.reseau'))
  }
}
