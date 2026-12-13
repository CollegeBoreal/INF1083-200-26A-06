import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { EtatService, EtatServiceService } from '../../shared/etat-service.service'
import { apparaitre } from '../../shared/animations'
import { formatDateHeure, formatNombre } from '../../shared/formats'

// « État du service » : public, sans connexion. Montre l'état de chaque composant, la disponibilité
// sur 90 jours, le délai de première réponse du support et les incidents récents.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'EtatServicePage',
  templateUrl: './etat-service.component.html',
})
export class EtatServiceComponent implements OnInit {
  apparaitre = apparaitre
  etat: EtatService | null = null
  barres: { classe: string }[] = []
  chargement = true
  erreur = ''

  constructor(public l: LangueService, private es: EtatServiceService, private zone: NgZone) {}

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
      const e = await this.es.etat()
      this.zone.run(() => {
        this.etat = e
        this.barres = this.calculerBarres(e)
        this.erreur = ''
      })
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('etat.indisponible')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  get global(): 'operationnel' | 'degrade' | 'panne' | 'maintenance' {
    const etats = (this.etat?.composants || []).map((c) => c.etat)
    if (etats.includes('panne')) return 'panne'
    if (etats.includes('maintenance')) return 'maintenance'
    if (etats.includes('degrade')) return 'degrade'
    return 'operationnel'
  }

  // 90 petites barres : une par jour (gris quand aucune mesure)
  private calculerBarres(e: EtatService): { classe: string }[] {
    const par = new Map((e.jours || []).map((j) => [String(j.jour).slice(0, 10), j.dispo]))
    const out: { classe: string }[] = []
    for (let i = 89; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10)
      const v = par.get(d)
      out.push({ classe: v == null ? 'barre barre-vide' : v >= 99.5 ? 'barre barre-ok' : v >= 95 ? 'barre barre-moyen' : 'barre barre-ko' })
    }
    return out
  }

  date(iso: string): string {
    return formatDateHeure(new Date(iso), this.l.base, 'court')
  }
}
