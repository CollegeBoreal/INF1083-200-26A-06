import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { profilsDe } from '../../shared/acces'
import { formatNombre } from '../../shared/formats'

const SPECIALITES = ['reseau', 'securite', 'support', 'systemes', 'developpement', 'cloud', 'projets', 'videosurveillance', 'telephonie']
const NIVEAUX = ['debutant', 'intermediaire', 'avance']

// Observatoire des compétences et des salaires TI (migration 0035) : rapport trimestriel agrégé et anonyme.
// Partie publique pour tous ; rapport complet (par ville et par niveau) pour les entreprises vérifiées Pro ou Premium.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Observatoire',
  templateUrl: './observatoire.component.html',
})
export class ObservatoireComponent implements OnInit {
  specialites = SPECIALITES
  niveaux = NIVEAUX
  r: any = null
  complet: any = null
  maDeclaration: any = null
  chargement = true
  erreur = ''
  info = ''
  formulaire = false
  d = { specialite: 'reseau', niveau: 'intermediaire', ville: 'Kinshasa', montant: '', devise: 'USD' }

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone) {}

  get peutDeclarer(): boolean {
    const p = profilsDe(this.cs.compte)
    return p.has('professionnel') || p.has('etudiant') || p.has('equipe')
  }

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const [r, m] = await Promise.all([
        this.cs.rpc('observatory_public'),
        this.peutDeclarer ? this.cs.lire('salary_reports?select=annee,specialization,niveau,ville,salaire_mensuel_usd&order=annee.desc&limit=1') : Promise.resolve([]),
      ])
      this.zone.run(() => {
        this.r = r
        this.maDeclaration = (m || [])[0] || null
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  async ouvrirComplet(): Promise<void> {
    try {
      const c = await this.cs.rpc('observatory_full', { p_trimestre: this.r?.trimestre })
      this.zone.run(() => (this.complet = c))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  villes(): string {
    return (this.r?.villes_demandees || []).map((v: any) => `${v.ville} (${v.demandes})`).join(' · ')
  }

  spec(s: string): string {
    return this.l.t('prog2.specialite.' + s)
  }

  // Barres de demande (proportionnelles à la plus forte)
  largeurDemande(n: number, liste: any[]): string {
    const max = Math.max(1, ...liste.map((x) => x.demandes))
    const p = Math.round((100 * n) / max)
    return `${Math.max(1, p)}*, ${Math.max(0.001, 100 - p)}*`
  }

  // Fourchette p25–p75 sur une échelle commune
  colonnesFourchette(x: any, liste: any[]): string {
    const max = Math.max(1, ...liste.map((y) => Number(y.p75)))
    const a = Number(x.p25), b = Number(x.p75)
    return `${Math.max(0.001, a)}*, ${Math.max(1, b - a)}*, ${Math.max(0.001, max - b)}*`
  }

  usd(n: number): string {
    return formatNombre(Math.round(Number(n)), this.l.base) + ' $'
  }

  async declarer(): Promise<void> {
    const montant = Number(String(this.d.montant).replace(/\s/g, '').replace(',', '.'))
    if (!(montant > 0) || this.d.ville.trim().length < 2) {
      this.erreur = this.l.t('obs.decl.champs')
      return
    }
    this.erreur = ''
    try {
      await this.cs.rpc('declare_salary', { p_specialite: this.d.specialite, p_niveau: this.d.niveau, p_ville: this.d.ville.trim(), p_montant: montant, p_devise: this.d.devise })
      this.zone.run(() => {
        this.formulaire = false
        this.info = this.l.t('obs.decl.merci')
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  async supprimer(): Promise<void> {
    const ok = await Dialogs.confirm({ message: this.l.t('obs.decl.supprimer.confirmer'), okButtonText: this.l.t('obs.decl.supprimer'), cancelButtonText: this.l.t('examen.annuler') })
    if (!ok) return
    try {
      await this.cs.rpc('delete_my_salary')
      this.zone.run(() => (this.info = this.l.t('obs.decl.supprimee')))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }
}
