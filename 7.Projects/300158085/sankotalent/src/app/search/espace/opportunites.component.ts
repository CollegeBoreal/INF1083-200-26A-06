import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { CarriereService } from '../../shared/carriere.service'
import { apparaitre } from '../../shared/animations'
import { formatDate } from '../../shared/formats'

// Opportunités : emplois, stages et missions courtes publiés par des entreprises vérifiées
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Opportunites',
  templateUrl: './opportunites.component.html',
})
export class OpportunitesComponent implements OnInit {
  apparaitre = apparaitre
  liste: any[] = []
  candidatures: any[] = []
  copies: any[] = []
  entreprisesCandidatees: any[] = []
  types = [null, 'emploi', 'stage', 'mission_courte']
  type: string | null = null
  ouverte: any = null
  message = ''
  chargement = true
  envoi = false
  erreur = ''
  info = ''

  constructor(public l: LangueService, private cs: CarriereService, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    this.chargement = true
    try {
      const [l, c, p] = await Promise.all([this.cs.ouvertes(this.type), this.cs.mesCandidatures(), this.cs.copiesPartageables().catch(() => ({ copies: [], entreprises: [] }))])
      this.zone.run(() => {
        this.liste = l
        this.candidatures = c
        this.copies = p.copies
        this.entreprisesCandidatees = p.entreprises
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  partagee(copie: any, entreprise: any): boolean {
    return (copie.partagee_avec || []).includes(entreprise.id)
  }

  async basculerPartage(copie: any, entreprise: any): Promise<void> {
    this.erreur = ''
    try {
      await this.cs.partagerCopie(copie.id, entreprise.id, !this.partagee(copie, entreprise))
      const p = await this.cs.copiesPartageables()
      this.zone.run(() => (this.copies = p.copies))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  filtrer(t: string | null): void {
    this.type = t
    this.charger()
  }

  date(iso: string): string {
    return formatDate(new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')), this.l.base, 'jourMois')
  }

  basculer(o: any): void {
    this.ouverte = this.ouverte?.id === o.id ? null : o
    this.message = ''
    this.info = ''
  }

  async postuler(): Promise<void> {
    if (!this.ouverte) return
    this.envoi = true
    this.erreur = ''
    try {
      await this.cs.postuler(this.ouverte.id, this.message)
      this.zone.run(() => {
        this.info = this.l.t('opp.envoyee')
        this.ouverte.deja_postule = true
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  async retirer(c: any): Promise<void> {
    try {
      await this.cs.retirer(c.id)
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }
}
