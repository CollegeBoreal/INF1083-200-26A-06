import { ChangeDetectionStrategy, Component, NgZone, OnDestroy, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { apparaitre } from '../../shared/animations'

const SPECIALITES = ['reseau', 'securite', 'support', 'systemes', 'developpement', 'cloud', 'projets', 'videosurveillance', 'telephonie']
const NIVEAUX = ['debutant', 'intermediaire', 'avance']

type Etape = 'choix' | 'question' | 'correction' | 'bilan'

// Simulation d'entretien (section 16, migration 0020) : ENTRAÎNEMENT seulement.
// Correction par l'assistant (fonction Edge « entretien-ia ») ou, s'il n'est pas disponible,
// auto-évaluation guidée par la grille des points clés. Rien n'est visible des entreprises.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Simulation',
  templateUrl: './simulation.component.html',
})
export class SimulationComponent implements OnInit, OnDestroy {
  apparaitre = apparaitre
  specialites = SPECIALITES
  niveaux = NIVEAUX

  etape: Etape = 'choix'
  specialite = 'reseau'
  niveau = 'debutant'
  langue: 'fr' | 'en' = 'fr'

  progres: any = null
  seance: any = null
  index = 0
  reponse = ''
  secondes = 0
  private minuteur: any = null

  // Question en cours de correction
  reponseId = ''
  parentId: string | null = null      // réponse dont on traite la question complémentaire
  relance = ''                        // question complémentaire affichée
  correction: any = null
  contexte: any = null                // pour l'auto-évaluation : points clés
  coches: boolean[] = []
  modeAuto = false

  bilan: any = null
  occupe = false
  erreur = ''

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone) {}

  ngOnInit(): void {
    this.langue = this.l.base === 'en' ? 'en' : 'fr'
    this.chargerProgres()
  }

  ngOnDestroy(): void {
    this.arreterMinuteur()
  }

  // ---------- Choix et progression ----------
  async chargerProgres(): Promise<void> {
    try {
      const p = await this.cs.rpc('practice_progress')
      this.zone.run(() => (this.progres = p))
    } catch {
      /* la progression n'empêche pas de s'entraîner */
    }
  }

  async choisirSpecialite(): Promise<void> {
    const r = await Dialogs.action({
      title: this.l.t('sim.specialite'),
      cancelButtonText: this.l.t('examen.annuler'),
      actions: SPECIALITES.map((s) => this.l.t('prog2.specialite.' + s)),
    })
    const s = SPECIALITES.find((x) => this.l.t('prog2.specialite.' + x) === r)
    if (s) this.specialite = s
  }

  async demarrer(reprise = false): Promise<void> {
    if (this.occupe) return
    this.occupe = true
    this.erreur = ''
    try {
      const r = await this.cs.rpc('start_practice', {
        p_specialization: this.specialite, p_niveau: this.niveau, p_langue: this.langue, p_reprise: reprise,
      })
      this.zone.run(() => {
        this.seance = r
        this.index = 0
        this.bilan = null
        this.nouvelleQuestion()
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = this.messageErreur(e)))
    } finally {
      this.zone.run(() => (this.occupe = false))
    }
  }

  // ---------- Question et chronomètre ----------
  get question(): any {
    return this.seance?.questions?.[this.index]
  }

  get duree(): number {
    return this.question?.duree || 120
  }

  get restant(): string {
    const r = this.duree - this.secondes
    const a = Math.abs(r)
    return (r < 0 ? '+' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0')
  }

  get horsTemps(): boolean {
    return this.secondes > this.duree
  }

  private nouvelleQuestion(): void {
    this.reponse = ''
    this.relance = ''
    this.parentId = null
    this.correction = null
    this.contexte = null
    this.modeAuto = false
    this.etape = 'question'
    this.lancerMinuteur()
  }

  private lancerMinuteur(): void {
    this.arreterMinuteur()
    this.secondes = 0
    this.minuteur = setInterval(() => this.zone.run(() => this.secondes++), 1000)
  }

  private arreterMinuteur(): void {
    if (this.minuteur) clearInterval(this.minuteur)
    this.minuteur = null
  }

  async envoyer(): Promise<void> {
    if (this.occupe || !this.reponse.trim()) return
    this.occupe = true
    this.erreur = ''
    this.arreterMinuteur()
    try {
      const id = await this.cs.rpc('submit_practice_answer', {
        p_session: this.seance.session, p_question: this.question.id, p_reponse: this.reponse.trim(),
        p_secondes: this.secondes, p_parent: this.parentId,
      })
      this.zone.run(() => (this.reponseId = id))
      await this.corriger()
    } catch (e: any) {
      // La réponse reste à l'écran : rien n'est perdu si la connexion coupe
      this.zone.run(() => {
        this.erreur = this.messageErreur(e)
        this.lancerMinuteurSansRemise()
      })
    } finally {
      this.zone.run(() => (this.occupe = false))
    }
  }

  private lancerMinuteurSansRemise(): void {
    const deja = this.secondes
    this.lancerMinuteur()
    this.secondes = deja
  }

  // ---------- Correction ----------
  private async corriger(): Promise<void> {
    try {
      const c = await this.cs.fonctionEdge('entretien-ia', { answer: this.reponseId })
      this.zone.run(() => {
        this.correction = c
        this.etape = 'correction'
      })
    } catch {
      // Assistant indisponible, non configuré ou quota atteint : auto-évaluation guidée
      const ctx = await this.cs.rpc('practice_answer_context', { p_answer: this.reponseId })
      this.zone.run(() => {
        this.contexte = ctx
        this.coches = (ctx?.points_cles || []).map(() => false)
        this.modeAuto = true
        this.correction = null
        this.etape = 'correction'
      })
    }
  }

  get noteAuto(): number {
    const n = this.coches.length
    return n ? Math.round((10 * this.coches.filter((c) => c).length) / n) : 0
  }

  async validerAuto(): Promise<void> {
    if (this.occupe) return
    this.occupe = true
    try {
      await this.cs.rpc('save_practice_feedback', { p_answer: this.reponseId, p_score: this.noteAuto, p_source: 'auto', p_correction: {} })
      this.zone.run(() => {
        this.modeAuto = false
        this.correction = { score: this.noteAuto, points_forts: [], a_ameliorer: [], conseil: '', relance: '', auto: true }
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = this.messageErreur(e)))
    } finally {
      this.zone.run(() => (this.occupe = false))
    }
  }

  // Question complémentaire : une seule par question
  repondreRelance(): void {
    this.parentId = this.reponseId
    this.relance = this.correction.relance
    this.reponse = ''
    this.correction = null
    this.etape = 'question'
    this.lancerMinuteur()
  }

  async suivante(): Promise<void> {
    if (this.index + 1 < this.seance.questions.length) {
      this.index++
      this.nouvelleQuestion()
      return
    }
    await this.terminer()
  }

  async terminer(): Promise<void> {
    this.arreterMinuteur()
    this.occupe = true
    try {
      const b = await this.cs.rpc('finish_practice', { p_session: this.seance.session })
      this.zone.run(() => {
        this.bilan = b
        this.etape = 'bilan'
      })
      this.chargerProgres()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = this.messageErreur(e)))
    } finally {
      this.zone.run(() => (this.occupe = false))
    }
  }

  async abandonner(): Promise<void> {
    const ok = await Dialogs.confirm({
      message: this.l.t('sim.abandonner.confirmer'),
      okButtonText: this.l.t('sim.terminer'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (ok) await this.terminer()
  }

  recommencer(): void {
    this.etape = 'choix'
    this.seance = null
    this.bilan = null
  }

  private messageErreur(e: any): string {
    const d: string = e?.detail || ''
    const cle = 'sim.err.' + d
    if (d && this.l.t(cle) !== cle) return this.l.t(cle)
    return d || this.l.t(e?.cle || 'compte.erreur.reseau')
  }
}
