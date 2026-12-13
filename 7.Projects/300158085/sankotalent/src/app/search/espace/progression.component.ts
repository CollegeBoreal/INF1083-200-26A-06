import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs, Page, Utils } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { NavigationService } from '../../shared/navigation.service'
import { apparaitre } from '../../shared/animations'
import { anneau, courbe, preparerWebView, radar } from '../../shared/graphiques'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Examen, ExamensService } from '../../shared/examens.service'
import { formatDate } from '../../shared/formats'

// Rang des niveaux, identique à public.niveau_rang côté serveur
const RANGS: Record<string, number> = { debutant: 1, intermediaire: 2, avance: 3, expert: 4 }

const OBJECTIFS = ['ccna', 'security_plus', 'az_900', 'az_104', 'linux_essentials', 'scrum_master', 'admin_reseau', 'admin_systemes',
  'analyste_soc', 'dev_web', 'technicien_support', 'installateur_video', 'technicien_voip', 'chef_projet_ti']

// Centre de progression : diagnostic, parcours recommandé, suivi et objectifs (migration 0017)
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Progression',
  templateUrl: './progression.component.html',
})
export class ProgressionComponent implements OnInit {
  apparaitre = apparaitre
  plan: any = null
  // Tableau de bord du candidat (migration 0029) : anneau, radar et frise des 17 étapes
  tableau: any = null
  html = { anneau: '', radar: '' }
  // Courbes des examens par spécialité (migration 0030), les 3 spécialités les plus récentes
  courbes: { specialite: string; html: string; dernier: number; seuil: number }[] = []
  etapes = Array.from({ length: 17 }, (_, i) => i + 1)
  preparerWebView = preparerWebView
  chargement = true
  erreur = ''
  nouvelObjectif: string | null = null
  mois = 3
  // Prochain examen à passer dans chaque spécialité suivie
  prochains: { specialite: string; examen: Examen; valide: number }[] = []

  constructor(
    public l: LangueService,
    private cs: CompteService,
    private nav: NavigationService,
    private zone: NgZone,
    private es: ExamensService,
    private router: RouterExtensions,
    private route: ActivatedRoute,
    page: Page,
  ) {
    // Recharge à chaque retour sur l'écran : après un examen, le niveau validé a changé
    page.on('navigatedTo', () => {
      if (!this.chargement) this.charger()
    })
  }

  // Spécialités suivies : niveau validé ou visé, ou la spécialité du dossier ; examen du niveau juste au-dessus du validé
  private calculerProchains(t: any, examens: Examen[]): { specialite: string; examen: Examen; valide: number }[] {
    const suivies = (t?.radar || []).filter((b: any) => b.valide > 0 || b.vise > 0 || b.specialite === t?.specialite)
    const out: { specialite: string; examen: Examen; valide: number }[] = []
    for (const b of suivies) {
      const examen = examens
        .filter((e) => e.specialite === b.specialite && (RANGS[e.niveau] || 0) > b.valide)
        .sort((x, y) => (RANGS[x.niveau] || 0) - (RANGS[y.niveau] || 0))[0]
      if (examen) out.push({ specialite: b.specialite, examen, valide: b.valide })
    }
    return out
  }

  niveauDe(rang: number): string {
    return Object.keys(RANGS).find((k) => RANGS[k] === rang) || 'debutant'
  }

  ouvrirExamen(niveau: string): void {
    this.router.navigate(['../examens'], { relativeTo: this.route, queryParams: { niveau } })
  }

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const [p, t, h] = await Promise.all([
        this.cs.rpc('progress_plan'),
        // Serveur sans la migration 0029 : le tableau de bord ne s'affiche simplement pas
        this.cs.rpc('candidate_dashboard').catch(() => null),
        this.cs.rpc('my_exam_history').catch(() => []),
      ])
      const examens = t ? await this.es.examens().catch(() => [] as Examen[]) : []
      this.zone.run(() => {
        this.plan = p
        this.tableau = t
        if (t) {
          this.html.anneau = anneau(t.completion, this.l.t('tdb.dossier'))
          this.html.radar = radar(
            (t.radar || []).map((b: any) => ({ nom: this.l.t('prog2.specialite.' + b.specialite), valide: b.valide, vise: b.vise })),
            this.l.t('tdb.valide'),
            this.l.t('tdb.vise'),
          )
        }
        this.courbes = this.preparerCourbes(h || [])
        this.prochains = this.calculerProchains(t, examens)
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  private preparerCourbes(h: any[]): { specialite: string; html: string; dernier: number; seuil: number }[] {
    const parSpecialite = new Map<string, any[]>()
    for (const x of h) parSpecialite.set(x.specialite, [...(parSpecialite.get(x.specialite) || []), x])
    return [...parSpecialite.entries()]
      .sort((a, b) => (a[1][a[1].length - 1].date < b[1][b[1].length - 1].date ? 1 : -1))
      .slice(0, 3)
      .map(([specialite, l]) => {
        const seuil = Number(l[l.length - 1].seuil) || 70
        const points = l.slice(-8).map((x: any) => ({ date: x.date, pourcentage: Number(x.pourcentage) || 0, reussi: !!x.reussi }))
        return { specialite, seuil, dernier: points[points.length - 1].pourcentage, html: courbe(points, seuil, this.l.t('tdb.seuil')) }
      })
  }

  get objectifsDisponibles(): string[] {
    const pris = new Set((this.plan?.objectifs || []).map((o: any) => o.objectif))
    return OBJECTIFS.filter((o) => !pris.has(o))
  }

  async choisirObjectif(): Promise<void> {
    const r = await Dialogs.action({
      title: this.l.t('prog2.choisirObjectif'),
      cancelButtonText: this.l.t('examen.annuler'),
      actions: this.objectifsDisponibles.map((o) => this.l.t('prog2.objectif.' + o)),
    })
    this.nouvelObjectif = this.objectifsDisponibles.find((o) => this.l.t('prog2.objectif.' + o) === r) || null
  }

  async ajouterObjectif(): Promise<void> {
    if (!this.nouvelObjectif) return
    const d = new Date()
    d.setMonth(d.getMonth() + this.mois)
    try {
      await this.cs.ecrire('POST', 'career_goals', { objectif: this.nouvelObjectif, date_visee: d.toISOString().slice(0, 10) })
      this.nouvelObjectif = null
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  async retirerObjectif(o: any): Promise<void> {
    try {
      await this.cs.supprimer(`career_goals?id=eq.${o.id}`)
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  // À faire → En cours → Terminé → À faire
  async avancer(r: any): Promise<void> {
    try {
      if (r.statut === 'termine') await this.cs.supprimer(`learning_progress?resource_id=eq.${r.id}`)
      else if (r.statut === 'en_cours') await this.cs.ecrire('PATCH', `learning_progress?resource_id=eq.${r.id}`, { statut: 'termine' })
      else await this.cs.ecrire('POST', 'learning_progress', { resource_id: r.id, statut: 'en_cours' })
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  ouvrir(r: any): void {
    Utils.openUrl(r.url)
  }

  formations(): void {
    this.nav.onglet = 2
  }

  date(iso: string): string {
    return formatDate(new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')), this.l.base, 'long')
  }

  get termines(): number {
    return (this.plan?.ressources || []).filter((r: any) => r.statut === 'termine').length
  }
}
