import { ChangeDetectionStrategy, Component, NgZone, OnDestroy, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Application, Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { ExamensService, Question, TYPES_FERMES } from '../../shared/examens.service'
import { apparaitre, pulser } from '../../shared/animations'

type EtatSauvegarde = '' | 'enCours' | 'ok' | 'echec'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Examen',
  templateUrl: './examen.component.html',
})
export class ExamenComponent implements OnInit, OnDestroy {
  apparaitre = apparaitre
  id = ''
  publicId = ''
  questions: Question[] = []
  index = 0
  secondes = 0
  chargement = true
  erreur = ''
  sauvegarde: EtatSauvegarde = ''
  remise = false
  termine = false

  private minuterie: any = null
  private finLocale = 0 // instant de fin d'après le serveur, en millisecondes
  private presenceMinuterie: any = null
  private verificationFin = false
  private enAttente = new Set<string>() // questions dont la sauvegarde a échoué
  private sortie = 0 // moment où l'application est passée en arrière-plan
  private surSortie = () => (this.sortie = Date.now())
  private surRetour = () => this.retour()

  constructor(
    public l: LangueService,
    private es: ExamensService,
    private route: ActivatedRoute,
    private zone: NgZone,
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id']
    Application.on(Application.suspendEvent, this.surSortie)
    Application.on(Application.resumeEvent, this.surRetour)
    this.charger()
  }

  ngOnDestroy(): void {
    clearInterval(this.minuterie)
    clearInterval(this.presenceMinuterie)
    Application.off(Application.suspendEvent, this.surSortie)
    Application.off(Application.resumeEvent, this.surRetour)
  }

  get question(): Question {
    return this.questions[this.index]
  }

  get fermee(): boolean {
    return !!this.question && TYPES_FERMES.includes(this.question.type)
  }

  get multiple(): boolean {
    return this.question?.type === 'choix_multiple'
  }

  get chrono(): string {
    const m = Math.floor(this.secondes / 60)
    const s = this.secondes % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  get urgent(): boolean {
    return this.secondes <= 60
  }

  get colonnesProgression(): string {
    const fait = this.questions.length ? Math.round((100 * (this.index + 1)) / this.questions.length) : 0
    return `${Math.max(1, fait)}*, ${Math.max(0.001, 100 - fait)}*`
  }

  get compteur(): string {
    return this.l.t('examen.question').replace('{n}', String(this.index + 1)).replace('{t}', String(this.questions.length))
  }

  get nonRepondues(): number {
    return this.questions.filter((q) => (TYPES_FERMES.includes(q.type) ? q.choix.length === 0 : !q.texte.trim())).length
  }

  get messageSauvegarde(): string {
    if (!this.sauvegarde) return ''
    return this.l.t('examen.sauvegarde.' + this.sauvegarde)
  }

  choisi(optionId: string): boolean {
    return !!this.question && this.question.choix.includes(optionId)
  }

  async charger(): Promise<void> {
    try {
      const s = await this.es.session(this.id)
      console.info('[Examen] Session reçue', JSON.stringify({
        termine: s.termine,
        questions: s.questions.length,
        secondes: s.secondes,
      }))
      if (s.termine) return this.versResultat()
      this.zone.run(() => {
        this.publicId = s.publicId
        this.questions = s.questions
        this.demarrerChrono(s.secondes)
      })
    } catch (e) {
      this.zone.run(() => (this.erreur = this.l.t(this.es.messageErreur(e).cle)))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // Le chronomètre affiché suit l'heure de fin donnée par le serveur ;
  // c'est le serveur qui fait foi et refuse toute réponse après l'échéance.
  private demarrerChrono(secondes: number): void {
    this.finLocale = Date.now() + secondes * 1000
    this.secondes = secondes
    clearInterval(this.minuterie)
    clearInterval(this.presenceMinuterie)
    this.minuterie = setInterval(() => {
      this.zone.run(() => {
        this.secondes = Math.max(0, Math.round((this.finLocale - Date.now()) / 1000))
        if (this.secondes === 0) this.remettre(true)
      })
    }, 1000)
    // Présence toutes les 30 s ; le chronomètre suit l'heure de fin du serveur (temps rendu après une coupure)
    this.presenceMinuterie = setInterval(() => this.signalerPresence(), 30000)
  }

  private async signalerPresence(): Promise<number | null> {
    const p = await this.es.presence(this.id)
    if (p?.enCours) this.zone.run(() => (this.finLocale = Date.now() + p.secondes * 1000))
    return p ? (p.enCours ? p.secondes : 0) : null
  }

  toucherOption(args: any, optionId: string): void {
    pulser(args.object)
    const q = this.question
    if (!q || this.remise) return
    if (this.multiple) {
      q.choix = q.choix.includes(optionId) ? q.choix.filter((x) => x !== optionId) : [...q.choix, optionId]
    } else {
      q.choix = [optionId]
    }
    this.enregistrer(q)
  }

  changerTexte(valeur: string): void {
    if (this.question) this.question.texte = valeur
  }

  // Réponse ouverte : sauvegardée quand le champ perd le focus et au changement de question
  finTexte(): void {
    if (this.question && !this.fermee) this.enregistrer(this.question)
  }

  // Sauvegarde automatique, réponse par réponse
  async enregistrer(q: Question): Promise<void> {
    this.sauvegarde = 'enCours'
    try {
      const r = await this.es.sauvegarder(this.id, q)
      this.enAttente.delete(q.id)
      if (r === 'temps_ecoule') return this.versResultat()
      this.zone.run(() => (this.sauvegarde = this.enAttente.size ? 'echec' : 'ok'))
    } catch {
      // Hors ligne : la réponse est gardée et renvoyée à la prochaine occasion
      this.enAttente.add(q.id)
      this.zone.run(() => (this.sauvegarde = 'echec'))
    }
  }

  private async renvoyerEnAttente(): Promise<void> {
    for (const id of Array.from(this.enAttente)) {
      const q = this.questions.find((x) => x.id === id)
      if (q) await this.enregistrer(q)
    }
  }

  aller(args: any, pas: number): void {
    pulser(args.object)
    if (!this.fermee && this.question) this.enregistrer(this.question)
    const suivant = this.index + pas
    if (suivant >= 0 && suivant < this.questions.length) this.index = suivant
    this.renvoyerEnAttente()
  }

  allerA(i: number): void {
    if (!this.fermee && this.question) this.enregistrer(this.question)
    this.index = i
  }

  repondue(q: Question): boolean {
    return TYPES_FERMES.includes(q.type) ? q.choix.length > 0 : !!q.texte.trim()
  }

  async confirmerRemise(args: any): Promise<void> {
    pulser(args.object)
    const reste = this.nonRepondues
    const ok = await Dialogs.confirm({
      title: this.l.t('examen.remettre'),
      message: reste
        ? this.l.t('examen.remettre.reste').replace('{n}', String(reste))
        : this.l.t('examen.remettre.complet'),
      okButtonText: this.l.t('examen.remettre'),
      cancelButtonText: this.l.t('examen.continuer'),
    })
    if (ok) this.remettre(false)
  }

  private async remettre(automatique: boolean): Promise<void> {
    if (this.remise) return
    // Fin automatique : le serveur fait foi. S'il a rendu du temps après une coupure, on continue.
    if (automatique) {
      if (this.verificationFin) return
      this.verificationFin = true
      const reste = await this.signalerPresence()
      this.verificationFin = false
      if (reste !== null && reste > 0) return
    }
    this.remise = true
    clearInterval(this.minuterie)
    clearInterval(this.presenceMinuterie)
    try {
      if (!automatique) {
        if (!this.fermee && this.question) await this.enregistrer(this.question)
        await this.renvoyerEnAttente()
      }
      await this.es.soumettre(this.id)
      this.versResultat()
    } catch (e) {
      this.zone.run(() => {
        this.remise = false
        this.erreur = this.l.t(this.es.messageErreur(e).cle)
      })
    }
  }

  // Retour au premier plan : le temps passé ailleurs est signalé, et le chronomètre recalé
  private async retour(): Promise<void> {
    if (!this.sortie || this.remise) return
    const duree = (Date.now() - this.sortie) / 1000
    this.sortie = 0
    if (duree >= 2) this.es.signaler(this.id, 'perte_focus', duree).catch(() => {})
    try {
      const s = await this.es.session(this.id)
      if (s.termine) return this.versResultat()
      this.zone.run(() => this.demarrerChrono(s.secondes))
    } catch {
      // Sans réseau, le chronomètre local continue
    }
  }

  // La copie est remise : le résultat s'affiche sur place, sans écran intermédiaire
  // (le bouton Retour ramène ainsi directement à la liste des examens)
  private versResultat(): void {
    clearInterval(this.minuterie)
    this.zone.run(() => {
      this.remise = true
      this.termine = true
    })
  }
}
