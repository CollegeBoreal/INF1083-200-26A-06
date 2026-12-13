import { ChangeDetectionStrategy, Component, Input, NgZone, OnChanges } from '@angular/core'
import { Utils } from '@nativescript/core'
import { RouterExtensions } from '@nativescript/angular'
import { ActivatedRoute } from '@angular/router'
import { FormationsService } from '../../shared/formations.service'
import { NavigationService } from '../../shared/navigation.service'
import { Formation } from '../../shared/formations'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { Examen, ExamensService, Resultat, ResultatTheme } from '../../shared/examens.service'
import { apparaitre, pulser, zoomer } from '../../shared/animations'

// Résultat d'une tentative : score global et score par thème.
// Les bonnes réponses ne sont jamais affichées, pour protéger la banque de questions.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'ResultatExamen',
  templateUrl: './resultat-examen.component.html',
})
export class ResultatExamenComponent implements OnChanges {
  @Input() tentative = ''
  apparaitre = apparaitre
  zoomer = zoomer
  resultat: Resultat = null
  // Examen du niveau suivant, proposé après une réussite
  suivant: Examen | null = null
  chargement = true
  erreur = ''
  private lecture = 0

  constructor(
    public l: LangueService,
    private es: ExamensService,
    private zone: NgZone,
    private fs: FormationsService,
    private nav: NavigationService,
    private router: RouterExtensions,
    private route: ActivatedRoute,
    private cs: CompteService,
  ) {}

  private static ORDRE = ['debutant', 'intermediaire', 'avance', 'expert']

  // Plus haut niveau validé (0 à 4, rang debutant=1 … expert=4) dans une spécialité, d'après le tableau de bord.
  // Erreur réseau ou serveur sans la migration 0029 : 0, la proposition reste celle du niveau juste au-dessus.
  private async niveauValide(specialite: string): Promise<number> {
    try {
      const t = await this.cs.rpc('candidate_dashboard')
      const b = (t?.radar || []).find((x: any) => x?.specialite === specialite)
      const v = Number(b?.valide)
      return Number.isFinite(v) ? v : 0
    } catch {
      return 0
    }
  }

  // Après une réussite : même spécialité, premier niveau au-dessus de l'examen réussi ET du plus haut niveau validé
  // (comme la notification de la migration 0042, rien n'est proposé pour un niveau déjà détenu)
  private async chercherSuivant(lecture: number): Promise<void> {
    try {
      const [examId, examens] = await Promise.all([this.es.examenDeTentative(this.tentative), this.es.examens()])
      const actuel = examens.find((e) => e.id === examId)
      if (!actuel) return
      const valide = await this.niveauValide(actuel.specialite)
      const rang = Math.max(ResultatExamenComponent.ORDRE.indexOf(actuel.niveau), valide - 1)
      const suivant = examens
        .filter((e) => e.specialite === actuel.specialite && ResultatExamenComponent.ORDRE.indexOf(e.niveau) > rang)
        .sort((a, b) => ResultatExamenComponent.ORDRE.indexOf(a.niveau) - ResultatExamenComponent.ORDRE.indexOf(b.niveau))[0]
      if (lecture === this.lecture) this.zone.run(() => (this.suivant = suivant || null))
    } catch {
      // Proposition facultative : sans réseau, on n'affiche simplement rien
    }
  }

  ouvrirSuivant(args: any): void {
    pulser(args.object)
    if (!this.suivant) return
    this.router.navigate(['../examens'], { relativeTo: this.route, queryParams: { niveau: this.suivant.niveau } })
  }

  // Formation SankoTalent conseillée : celle de la spécialité de l'examen, s'il y en a une au catalogue
  get formationConseillee(): Formation | null {
    const s = this.resultat?.specialite
    return s ? this.fs.getFormations().find((f) => f.categorie === s) || null : null
  }

  ouvrirFormation(args: any, f: Formation): void {
    pulser(args.object)
    this.nav.onglet = 2
    setTimeout(() => this.router.navigate([{ outlets: { formationsTab: ['formations', 'formation', f.id] } }]), 250)
  }

  ouvrirLien(url: string): void {
    if (url?.startsWith('https://')) Utils.openUrl(url)
  }

  ngOnChanges(): void {
    this.lecture++
    this.resultat = null
    this.erreur = ''
    if (this.tentative) this.charger()
    else this.chargement = false
  }

  async charger(): Promise<void> {
    const lecture = ++this.lecture
    this.resultat = null
    this.suivant = null
    this.chargement = !!this.tentative
    if (!this.tentative) return
    this.erreur = ''
    try {
      const r = await this.es.resultat(this.tentative)
      if (lecture === this.lecture) this.zone.run(() => (this.resultat = r))
      if (r?.statut === 'corrigee' && r.reussi) this.chercherSuivant(lecture)
    } catch (e) {
      if (lecture === this.lecture) this.zone.run(() => (this.erreur = this.l.t(this.es.messageErreur(e).cle)))
    } finally {
      if (lecture === this.lecture) this.zone.run(() => (this.chargement = false))
    }
  }

  get corrige(): boolean {
    return this.resultat?.statut === 'corrigee'
  }

  get enCorrection(): boolean {
    return this.resultat?.statut === 'a_corriger'
  }

  get score(): string {
    const r = this.resultat
    return this.l.t('resultat.points').replace('{s}', this.nombre(r.score)).replace('{m}', this.nombre(r.max))
  }

  get seuil(): string {
    return this.l.t('resultat.seuil').replace('{s}', String(this.resultat.seuil))
  }

  pourcent(t: ResultatTheme): number {
    return t.max ? Math.round((100 * t.points) / t.max) : 0
  }

  colonnes(t: ResultatTheme): string {
    const p = this.pourcent(t)
    return `${Math.max(1, p)}*, ${Math.max(0.001, 100 - p)}*`
  }

  // Un thème sous le seuil devient une piste de révision
  aRevoir(t: ResultatTheme): boolean {
    return this.pourcent(t) < (this.resultat?.seuil ?? 70)
  }

  get themesARevoir(): string {
    return (this.resultat?.themes || []).filter((t) => this.aRevoir(t)).map((t) => t.theme).join(', ')
  }

  private nombre(n: number): string {
    return Number.isInteger(n) ? String(n) : n.toFixed(1)
  }
}
