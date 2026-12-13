import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { CarriereService } from '../../shared/carriere.service'
import { apparaitre } from '../../shared/animations'
import { formatDate } from '../../shared/formats'

// Programme de stages : candidature, suivi du stagiaire (présences, allocations, rapports) et vue du mentor
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'MonStage',
  templateUrl: './mon-stage.component.html',
})
export class MonStageComponent implements OnInit {
  apparaitre = apparaitre
  stages: any[] = []
  promotions: any[] = []
  chargement = true
  envoi = false
  erreur = ''
  info = ''
  candidature: string | null = null // id de la promotion
  motivation = ''
  realise = ''
  difficultes = ''
  commentaires: Record<string, { texte: string; note: number }> = {}

  constructor(public l: LangueService, private cs: CarriereService, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const r = await this.cs.monStage()
      this.zone.run(() => {
        this.stages = r.stages || []
        this.promotions = r.promotions_ouvertes || []
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  date(iso: string): string {
    return formatDate(new Date(iso + 'T12:00:00'), this.l.base, 'court')
  }

  private aujourdhui(): string {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }

  private async faire(action: () => Promise<unknown>, message: string): Promise<void> {
    this.envoi = true
    this.erreur = ''
    try {
      await action()
      this.zone.run(() => (this.info = this.l.t(message)))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  postuler(p: any): Promise<void> {
    if (this.motivation.trim().length < 50) {
      this.erreur = this.l.t('stage.motivation.courte')
      return Promise.resolve()
    }
    return this.faire(() => this.cs.postulerStage(p.id, this.motivation, null), 'stage.candidatureEnvoyee').then(() => {
      this.candidature = null
      this.motivation = ''
    })
  }

  envoyerRapport(s: any): Promise<void> {
    if (this.realise.trim().length < 20) {
      this.erreur = this.l.t('stage.rapport.court')
      return Promise.resolve()
    }
    return this.faire(() => this.cs.rapport(s.id, this.aujourdhui(), this.realise, this.difficultes), 'stage.rapportEnvoye').then(() => {
      this.realise = ''
      this.difficultes = ''
    })
  }

  presence(s: any, present: boolean): Promise<void> {
    return this.faire(() => this.cs.presence(s.id, this.aujourdhui(), present), present ? 'stage.presentNote' : 'stage.absentNote')
  }

  commentaire(r: any): { texte: string; note: number } {
    return (this.commentaires[r.id] ||= { texte: '', note: 3 })
  }

  commenter(r: any): Promise<void> {
    const c = this.commentaire(r)
    if (!c.texte.trim()) return Promise.resolve()
    return this.faire(() => this.cs.commenter(r.id, c.texte, c.note), 'stage.commentaireEnvoye')
  }
}
