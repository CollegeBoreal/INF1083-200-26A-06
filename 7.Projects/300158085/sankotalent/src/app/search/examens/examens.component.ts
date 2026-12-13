import { ChangeDetectionStrategy, Component, NgZone } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { ApplicationSettings, Dialogs, Page } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { ExamensService, Examen, Tentative, EtatExamen } from '../../shared/examens.service'
import { categorieDe, iconeCategorie } from '../../shared/categories'
import { COULEURS } from '../../shared/formations'
import { apparaitre, pulser } from '../../shared/animations'

const ORDRE_NIVEAUX = ['debutant', 'intermediaire', 'avance', 'expert']

interface LigneExamen {
  examen: Examen
  icone: string
  couleur: string
  recommande: boolean
  derniere: Tentative | null
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Examens',
  templateUrl: './examens.component.html',
})
export class ExamensComponent {
  apparaitre = apparaitre
  lignes: LigneExamen[] = []
  lignesAffichees: LigneExamen[] = []
  niveauxPresents: string[] = []
  niveau: string | null = null
  chargement = true
  erreur = ''
  occupe = false
  private reprises = new Map<string, string>()

  constructor(
    public l: LangueService,
    public cs: CompteService,
    private es: ExamensService,
    private router: RouterExtensions,
    private route: ActivatedRoute,
    private zone: NgZone,
    page: Page,
  ) {
    // Recharge à chaque retour sur l'écran : après un examen, le statut a changé
    page.on('navigatedTo', () => {
      if (!this.chargement) this.charger()
    })
  }

  ngOnInit(): void {
    // Arrivée depuis « Niveau suivant » : le filtre de niveau est déjà choisi
    const n = this.route.snapshot.queryParams?.['niveau']
    if (typeof n === 'string' && ORDRE_NIVEAUX.includes(n)) this.niveau = n
    this.charger()
  }

  async charger(): Promise<void> {
    this.erreur = ''
    try {
      const [examens, tentatives] = await Promise.all([this.es.examens(), this.es.tentatives()])
      // La spécialité saisie dans « Mon profil » place son examen en tête
      const texte = ApplicationSettings.getString('profil.specialite', '')
      const maSpecialite = texte ? categorieDe({ specialite: { fr: texte, en: texte } }) : ''
      const lignes = examens.map((e) => {
        return {
          examen: e,
          icone: iconeCategorie(e.specialite),
          couleur: COULEURS[e.specialite] || '#E0661A',
          recommande: !!maSpecialite && e.specialite === maSpecialite,
          derniere: tentatives.find((t) => t.examenId === e.id && t.statut !== 'annulee') || null,
        }
      })
      // Ma spécialité d'abord, puis par spécialité, puis du niveau débutant à expert
      lignes.sort(
        (a, b) =>
          Number(b.recommande) - Number(a.recommande) ||
          a.examen.specialite.localeCompare(b.examen.specialite) ||
          ORDRE_NIVEAUX.indexOf(a.examen.niveau) - ORDRE_NIVEAUX.indexOf(b.examen.niveau),
      )
      this.zone.run(() => {
        for (const ligne of lignes) {
          if (ligne.derniere?.id === this.reprises.get(ligne.examen.id)) this.reprises.delete(ligne.examen.id)
        }
        this.lignes = lignes
        this.niveauxPresents = ORDRE_NIVEAUX.filter((n) => lignes.some((x) => x.examen.niveau === n))
        if (this.niveau && !this.niveauxPresents.includes(this.niveau)) this.niveau = null
        this.filtrer()
      })
    } catch (e) {
      this.zone.run(() => (this.erreur = this.texteErreur(e)))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  choisirNiveau(args: any, n: string | null): void {
    pulser(args.object)
    this.niveau = n
    this.filtrer()
  }

  private filtrer(): void {
    this.lignesAffichees = this.niveau ? this.lignes.filter((x) => x.examen.niveau === this.niveau) : this.lignes
  }

  titre(ligne: LigneExamen): string {
    return this.l.tr(ligne.examen.titre)
  }

  details(e: Examen): string {
    return this.l
      .t('examen.details')
      .replace('{q}', String(e.nbQuestions))
      .replace('{m}', String(e.duree))
      .replace('{s}', String(e.seuil))
  }

  // Libellé du bouton selon la dernière tentative
  action(ligne: LigneExamen): string {
    if (this.reprises.has(ligne.examen.id)) return this.l.t('examen.reprendre')
    const t = ligne.derniere
    if (!t) return this.l.t('examen.commencer')
    if (t.statut === 'en_cours') return this.l.t('examen.reprendre')
    return this.l.t('examen.voirResultat')
  }

  etat(ligne: LigneExamen): string {
    const t = ligne.derniere
    if (!t) return ''
    if (t.statut === 'en_cours') return this.l.t('examen.etat.enCours')
    if (t.statut === 'a_corriger') return this.l.t('examen.etat.aCorriger')
    if (t.statut === 'corrigee') return `${this.l.t(t.reussi ? 'examen.reussi' : 'examen.nonReussi')} · ${t.pourcentage} %`
    return ''
  }

  async ouvrir(args: any, ligne: LigneExamen): Promise<void> {
    pulser(args.object)
    if (this.occupe) return
    const reprise = this.reprises.get(ligne.examen.id)
    const t = ligne.derniere
    if (reprise || t) {
      this.occupe = true
      this.erreur = ''
      try {
        const chemin = reprise || t.statut === 'en_cours' ? '../examen' : '../resultat'
        await this.aller(chemin, reprise || t.id)
      } catch (err) {
        this.zone.run(() => (this.erreur = this.texteErreur(err)))
      } finally {
        this.occupe = false
      }
      return
    }
    return this.commencer(ligne)
  }

  // Nouvelle tentative : le serveur refuse avant la fin du délai et donne la date
  repasser(args: any, ligne: LigneExamen): Promise<void> {
    pulser(args.object)
    if (this.occupe) return Promise.resolve()
    if (this.reprises.has(ligne.examen.id)) return this.ouvrir(args, ligne)
    return this.commencer(ligne)
  }

  peutRepasser(ligne: LigneExamen): boolean {
    return !this.reprises.has(ligne.examen.id) && ligne.derniere?.statut === 'corrigee' && !ligne.derniere.reussi
  }

  private async commencer(ligne: LigneExamen): Promise<void> {
    const e = ligne.examen
    if (this.occupe) return
    this.occupe = true
    this.erreur = ''
    try {
      // Tentative déjà en cours (autre appareil, double appui, liste pas encore à jour) : reprise directe ;
      // examen déjà terminé : son résultat. Serveur sans cette fonction : on continue comme avant.
      let etat: EtatExamen | null = null
      try {
        etat = await this.es.etat(e.id)
      } catch {
        etat = null
      }
      if (etat?.etat === 'en_cours' && etat.tentative) {
        this.reprises.set(e.id, etat.tentative)
        return await this.aller('../examen', etat.tentative)
      }
      if (etat?.etat === 'termine' && etat.tentative) return await this.aller('../resultat', etat.tentative)
      const ok = await Dialogs.confirm({
        title: this.titre(ligne),
        message: this.l
          .t('examen.regles')
          .replace('{q}', String(e.nbQuestions))
          .replace('{m}', String(e.duree))
          .replace('{s}', String(e.seuil))
          .replace('{j}', String(e.delaiJours)),
        okButtonText: this.l.t('examen.commencer'),
        cancelButtonText: this.l.t('examen.annuler'),
      })
      if (!ok) return
      const id = await this.es.demarrer(e.id)
      // Conserver la tentative jusqu’à ce que le serveur la renvoie dans la liste.
      this.reprises.set(e.id, id)
      await this.aller('../examen', id)
    } catch (err) {
      this.zone.run(() => (this.erreur = this.texteErreur(err)))
    } finally {
      this.occupe = false
    }
  }

  private async aller(chemin: string, id: string): Promise<void> {
    const navigue = await this.zone.run(() => this.router.navigate([chemin, id], { relativeTo: this.route }))
    if (!navigue) throw Object.assign(new Error('Navigation annulée'), { chemin })
  }

  private texteErreur(e: unknown): string {
    // Navigation vers l'examen annulée : la tentative reste disponible via « Reprendre »
    if (e instanceof Error && e.message === 'Navigation annulée' && (e as any).chemin === '../examen') return this.l.t('examen.erreur.navigation')
    const m = this.es.messageErreur(e)
    return this.l.t(m.cle).replace('{date}', m.date)
  }
}
