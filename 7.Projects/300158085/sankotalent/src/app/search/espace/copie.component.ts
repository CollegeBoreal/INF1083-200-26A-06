import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'

// « Revoir un test » (migration 0034) : l'entreprise revoit la copie qu'un candidat lui a partagée.
// Le serveur ne renvoie ni les bonnes réponses, ni les commentaires d'évaluateur, ni les données de surveillance.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Copie',
  templateUrl: './copie.component.html',
})
export class CopieComponent implements OnInit {
  c: any = null
  chargement = true
  erreur = ''

  constructor(private route: ActivatedRoute, public l: LangueService, private cs: CompteService, private zone: NgZone) {}

  async ngOnInit(): Promise<void> {
    try {
      const c = await this.cs.rpc('attempt_review', { p_attempt: this.route.snapshot.params['id'] })
      this.zone.run(() => (this.c = c))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  choix(q: any): string {
    return (q.reponse_choix || []).map((o: any) => (this.l.base === 'fr' ? o.fr : o.en)).join(' · ')
  }
}
