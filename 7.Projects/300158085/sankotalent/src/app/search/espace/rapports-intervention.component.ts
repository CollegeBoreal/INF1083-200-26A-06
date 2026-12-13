import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { LangueService } from '../../shared/langue.service'
import { RapportInterventionService } from '../../shared/rapport-intervention.service'
import { RapportIntervention } from '../../shared/rapport-intervention'
import { formatDateHeure, formatNombre } from '../../shared/formats'

// Rapports d'intervention d'une mission (0073), jalon par jalon : lus par l'entreprise cliente (et l'administration)
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'RapportsIntervention',
  templateUrl: './rapports-intervention.component.html',
})
export class RapportsInterventionComponent implements OnInit {
  mission: string
  rapports: RapportIntervention[] = []
  photos: Record<string, string> = {}
  chargement = true
  erreur = ''

  constructor(public l: LangueService, private rs: RapportInterventionService, private zone: NgZone, route: ActivatedRoute) {
    this.mission = route.snapshot.params['mission']
  }

  async ngOnInit(): Promise<void> {
    try {
      const rapports = await this.rs.rapports(this.mission)
      const chemins = rapports.flatMap((r) => r.photos)
      const urls = await Promise.all(chemins.map((c) => this.rs.urlPhoto(c).catch(() => '')))
      this.zone.run(() => {
        this.rapports = rapports
        this.photos = Object.fromEntries(chemins.map((c, i) => [c, urls[i]]))
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  date(r: RapportIntervention): string {
    const envoi = formatDateHeure(new Date(r.envoyeLe), this.l.base, 'court')
    return r.modifieLe ? this.l.t('interv.modifieLe').replace('{d}', formatDateHeure(new Date(r.modifieLe), this.l.base, 'court')) : envoi
  }

  quantite(n: number): string {
    return formatNombre(n, this.l.base, 0, 2)
  }
}
