import { Component, NgZone, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { VILLES } from '../../shared/villes'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { apparaitre, pulser } from '../../shared/animations'
import { AvisService } from '../../shared/avis.service'

// « Mon travail » : ce que le professionnel est en train de faire (missions, gains, examens, badges).
// Le serveur ne renvoie que ses propres données (fonction my_work, migration 0013).
@Component({
  standalone: false,
  selector: 'MonTravail',
  templateUrl: './mon-travail.component.html',
})
export class MonTravailComponent implements OnInit {
  apparaitre = apparaitre
  t: any = null
  chargement = true
  erreur = ''

  // Missions dont un jalon est validé et que je n'ai pas encore évaluées (évaluation de l'entreprise)
  aEvaluer: { id: string; public_id: string; title: string }[] = []
  // Missions en cours et état de leur contrat (migration 0031)
  missions: { id: string; public_id: string; title: string; signe: boolean }[] = []
  info = ''
  // Liste de garde pour les urgences (migration 0032)
  garde: { gardes: any[]; propositions: any[]; specialites_validees: string[] } = null
  villes = VILLES
  joursSemaine = [1, 2, 3, 4, 5, 6, 7]
  nouvelleGarde: { specialization: string; city: string; jours: number[]; debut: string; fin: string } | null = null

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone, private avis: AvisService) {}

  async ngOnInit(): Promise<void> {
    await this.charger()
  }

  private async charger(): Promise<void> {
    try {
      const [t, missions, faites, contrats, garde] = await Promise.all([
        this.cs.rpc('my_work'),
        this.cs.lire(`service_requests?select=id,public_id,title,milestones(status)&assigned_to=eq.${this.cs.monId}&order=created_at.desc&limit=20`).catch(() => []),
        this.avis.dejaEvaluees('professionnel_vers_entreprise'),
        this.cs.lire(`mission_contracts?select=request_id,professionnel_le&professional_id=eq.${this.cs.monId}`).catch(() => []),
        this.cs.rpc('my_on_call').catch(() => null),
      ])
      this.zone.run(() => {
        this.t = t
        this.garde = garde
        const signes = new Set((contrats || []).filter((k: any) => k.professionnel_le).map((k: any) => k.request_id))
        this.missions = (missions || [])
          .filter((m: any) => (m.milestones || []).length && !(m.milestones || []).every((j: any) => j.status === 'verse'))
          .map((m: any) => ({ id: m.id, public_id: m.public_id, title: m.title, signe: signes.has(m.id) }))
        this.aEvaluer = (missions || []).filter(
          (m: any) => !faites.has(m.id) && (m.milestones || []).some((j: any) => j.status === 'valide' || j.status === 'verse'),
        )
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // ---- Liste de garde ----
  heure(iso: string): string {
    return new Date(iso).toLocaleTimeString(this.l.base === 'fr' ? 'fr-CA' : 'en-CA', { hour: '2-digit', minute: '2-digit' })
  }

  async repondre(args: any, p: any, accepte: boolean): Promise<void> {
    pulser(args.object)
    if (accepte) {
      const ok = await Dialogs.confirm({ message: this.l.t('garde.accepter.confirmer'), okButtonText: this.l.t('garde.accepter'), cancelButtonText: this.l.t('examen.annuler') })
      if (!ok) return
    }
    await this.agirGarde(() => this.cs.rpc('answer_urgent_offer', { p_offer: p.id, p_accepte: accepte }), accepte ? 'garde.acceptee' : 'garde.refusee')
  }

  ouvrirGarde(): void {
    const s = this.garde?.specialites_validees || []
    this.nouvelleGarde = { specialization: s[0] || '', city: 'Kinshasa', jours: [1, 2, 3, 4, 5], debut: '08:00', fin: '18:00' }
  }

  basculerJour(j: number): void {
    const g = this.nouvelleGarde
    g.jours = g.jours.includes(j) ? g.jours.filter((x) => x !== j) : [...g.jours, j].sort()
  }

  async enregistrerGarde(): Promise<void> {
    const g = this.nouvelleGarde
    const hh = /^([01]\d|2[0-3]):[0-5]\d$/
    if (!g.specialization || !g.jours.length || !hh.test(g.debut) || !hh.test(g.fin)) {
      this.erreur = this.l.t('garde.champs')
      return
    }
    await this.agirGarde(async () => {
      await this.cs.ecrire('POST', 'on_call', { specialization: g.specialization, city: g.city, jours: g.jours, heure_debut: g.debut, heure_fin: g.fin })
      this.zone.run(() => (this.nouvelleGarde = null))
    }, 'garde.enregistree')
  }

  async activerGarde(args: any, g: any): Promise<void> {
    pulser(args.object)
    await this.agirGarde(() => this.cs.ecrire('PATCH', `on_call?id=eq.${g.id}`, { actif: !g.actif }), '')
  }

  private async agirGarde(action: () => Promise<unknown>, message: string): Promise<void> {
    this.erreur = ''
    try {
      await action()
      this.zone.run(() => (this.info = message ? this.l.t(message) : ''))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  async evaluer(args: any, m: any): Promise<void> {
    pulser(args.object)
    try {
      if (await this.avis.evaluer('professionnel_vers_entreprise', m.id)) {
        this.zone.run(() => (this.info = this.l.t('avis.merci')))
        await this.charger()
      }
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  usd(n: unknown): string {
    return Number(n || 0).toFixed(2) + ' USD'
  }

  date(iso: string): string {
    return new Date(iso).toLocaleDateString(this.l.base === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', year: 'numeric' })
  }
}
