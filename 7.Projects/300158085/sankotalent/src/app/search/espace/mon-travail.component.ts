import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { VILLES } from '../../shared/villes'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { apparaitre, pulser } from '../../shared/animations'
import { AvisService, CAUSES_RETARD, CRITERES_PRO, INDICATEURS_CONTESTABLES } from '../../shared/avis.service'
import { formatDate, formatHeure, formatNombre, montantDevise } from '../../shared/formats'
import { rapportModifiable } from '../../shared/rapport-intervention'

// « Mon travail » : ce que le professionnel est en train de faire (missions, gains, examens, badges).
// Le serveur ne renvoie que ses propres données (fonction my_work, migration 0013, enrichie en 0051 :
// notes par critère, jalons livrés à temps, réactivité, prochains badges, contestations ; section 53).
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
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
  // Jalons en cours ou livrés : rapport d'intervention à écrire ou à compléter (0073)
  aRapporter: { mission: string; public_id: string; jalon: string; title: string }[] = []
  info = ''
  // Liste de garde pour les urgences (migration 0032)
  garde: { gardes: any[]; propositions: any[]; specialites_validees: string[] } = null
  villes = VILLES
  joursSemaine = [1, 2, 3, 4, 5, 6, 7]
  criteres = CRITERES_PRO
  // Jalons dont l'échéance est dépassée (livrés après, ou pas encore livrés) : retard à signaler (migration 0051)
  jalonsEnRetard: { id: string; title: string; mission: string; echeance: string }[] = []
  // Avis publiés me concernant : peuvent être contestés (section 53.2)
  avisRecus: { id: string; stars: number; comment: string | null; created_at: string }[] = []
  nouvelleGarde: { specialization: string; city: string; jours: number[]; debut: string; fin: string } | null = null

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone, private avis: AvisService) {}

  async ngOnInit(): Promise<void> {
    await this.charger()
  }

  private async charger(): Promise<void> {
    try {
      const [t, missions, faites, contrats, garde, avisRecus] = await Promise.all([
        this.cs.rpc('my_work'),
        this.cs.lire(`service_requests?select=id,public_id,title,milestones(id,title,status,echeance,livre_le)&assigned_to=eq.${this.cs.monId}&order=created_at.desc&limit=20`).catch(() => []),
        this.avis.dejaEvaluees('professionnel_vers_entreprise'),
        this.cs.lire(`mission_contracts?select=request_id,professionnel_le&professional_id=eq.${this.cs.monId}`).catch(() => []),
        this.cs.rpc('my_on_call').catch(() => null),
        this.cs.lire(`reviews?select=id,stars,comment,created_at&reviewee_id=eq.${this.cs.monId}&direction=eq.entreprise_vers_professionnel&order=created_at.desc&limit=10`).catch(() => []),
      ])
      this.zone.run(() => {
        this.t = t
        this.garde = garde
        const signes = new Set((contrats || []).filter((k: any) => k.professionnel_le).map((k: any) => k.request_id))
        this.missions = (missions || [])
          .filter((m: any) => (m.milestones || []).length && !(m.milestones || []).every((j: any) => j.status === 'verse'))
          .map((m: any) => ({ id: m.id, public_id: m.public_id, title: m.title, signe: signes.has(m.id) }))
        this.avisRecus = avisRecus || []
        this.jalonsEnRetard = MonTravailComponent.enRetard(missions || [], Date.now())
        this.aRapporter = (missions || []).flatMap((m: any) =>
          (m.milestones || []).filter((j: any) => rapportModifiable(j.status)).map((j: any) => ({ mission: m.id, public_id: m.public_id, jalon: j.id, title: j.title })),
        )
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

  // ---- Indicateurs (section 53, migration 0051) ----

  // Jalons à échéance dépassée : livrés après l'échéance, ou non livrés alors qu'elle est passée
  static enRetard(missions: any[], maintenant: number): { id: string; title: string; mission: string; echeance: string }[] {
    const l: { id: string; title: string; mission: string; echeance: string }[] = []
    for (const m of missions || []) {
      for (const j of m.milestones || []) {
        if (!j.echeance) continue
        const limite = new Date(j.echeance).getTime()
        const fin = j.livre_le ? new Date(j.livre_le).getTime() : maintenant
        if (fin > limite) l.push({ id: j.id, title: j.title, mission: m.public_id, echeance: j.echeance })
      }
    }
    return l
  }

  // « 67 % » ; « — » quand rien n'est encore mesurable (aucune échéance, aucun avis)
  pct(v: unknown): string {
    return v === null || v === undefined ? '—' : v + ' %'
  }

  note(v: unknown): string {
    return v === null || v === undefined ? '—' : Number(v).toFixed(1).replace('.', this.l.base === 'fr' ? ',' : '.') + ' / 5'
  }

  minutes(v: unknown): string {
    return v === null || v === undefined ? '—' : this.l.t('travail.minutes').replace('{n}', String(Math.round(Number(v))))
  }

  nomBadge(b: any): string {
    return (this.l.base === 'fr' ? b.nom_fr : b.nom_en) || b.badge
  }

  async signalerRetard(args: any, j: any): Promise<void> {
    pulser(args.object)
    const causes = CAUSES_RETARD.map((c) => this.l.t('travail.retard.cause.' + c))
    const choix = await Dialogs.action({ title: this.l.t('travail.retard.titre'), message: j.title, cancelButtonText: this.l.t('examen.annuler'), actions: causes })
    const cause = CAUSES_RETARD[causes.indexOf(choix)]
    if (!cause) return
    const r = await Dialogs.prompt({ title: this.l.t('travail.retard.titre'), message: this.l.t('travail.retard.explication'), okButtonText: this.l.t('travail.envoyer'), cancelButtonText: this.l.t('examen.annuler'), defaultText: '' })
    if (!r.result) return
    if ((r.text || '').trim().length < 10) {
      this.zone.run(() => (this.erreur = this.l.t('travail.explication.courte')))
      return
    }
    await this.agirGarde(() => this.avis.signalerRetard(j.id, cause, r.text), 'travail.retard.envoye')
  }

  // Contester un indicateur ou un avis publié : décision par un administrateur, jamais par un calcul seul
  async contester(args: any): Promise<void> {
    pulser(args.object)
    const cles: string[] = [...INDICATEURS_CONTESTABLES, ...this.avisRecus.map((a) => 'avis:' + a.id)]
    const libelles = cles.map((c) => {
      if (!c.startsWith('avis:')) return this.l.t('travail.indicateur.' + c)
      const a = this.avisRecus.find((x) => 'avis:' + x.id === c)
      return this.l.t('travail.indicateur.avis') + ' ' + '★'.repeat(a.stars) + ' · ' + this.date(a.created_at)
    })
    const choix = await Dialogs.action({ title: this.l.t('travail.contester'), message: this.l.t('travail.contester.texte'), cancelButtonText: this.l.t('examen.annuler'), actions: libelles })
    const cle = cles[libelles.indexOf(choix)]
    if (!cle) return
    const r = await Dialogs.prompt({ title: this.l.t('travail.contester'), message: this.l.t('travail.contester.explication'), okButtonText: this.l.t('travail.envoyer'), cancelButtonText: this.l.t('examen.annuler'), defaultText: '' })
    if (!r.result) return
    if ((r.text || '').trim().length < 10) {
      this.zone.run(() => (this.erreur = this.l.t('travail.explication.courte')))
      return
    }
    const avis = cle.startsWith('avis:') ? cle.slice(5) : null
    await this.agirGarde(() => this.avis.contester(avis ? 'avis' : cle, r.text, avis), 'travail.contestation.envoyee')
  }

  // ---- Liste de garde ----
  heure(iso: string): string {
    return formatHeure(new Date(iso), this.l.base)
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
    return formatNombre(Number(n || 0), this.l.base, 2) + ' USD'
  }

  // Urgence de la liste de garde : montant dans la monnaie de la mission (my_on_call, serveur 0070)
  montantMission(n: unknown, devise: string | null | undefined): string {
    return montantDevise(Number(n || 0), devise, this.l.base)
  }

  date(iso: string): string {
    return formatDate(new Date(iso), this.l.base, 'court')
  }
}
