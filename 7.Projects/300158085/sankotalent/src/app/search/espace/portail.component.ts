import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { EspaceService, Inscription, Note } from '../../shared/espace.service'
import { FORMATIONS_INTEGREES, symboleFormation, marqueFormation } from '../../shared/formations'
import { iconeCategorie } from '../../shared/categories'
import { apparaitre, pulser } from '../../shared/animations'
import { PortailService } from '../../shared/portail.service'
import { formatDate } from '../../shared/formats'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Portail',
  templateUrl: './portail.component.html',
})
export class PortailComponent implements OnInit {
  apparaitre = apparaitre
  liste: Inscription[] = []
  chargement = true
  erreur = ''

  // Sessions que j'anime comme formateur (mes_sessions_portail, migration 0053)
  animees: any[] = []

  constructor(public l: LangueService, public cs: CompteService, private es: EspaceService, private zone: NgZone, private ps: PortailService) {}

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const [liste, sessions] = await Promise.all([this.es.inscriptions(), this.ps.mesSessions().catch(() => [])])
      this.zone.run(() => {
        this.liste = liste
        this.animees = (sessions || []).filter((s: any) => s.role === 'formateur')
      })
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  symbole(i: Inscription): string {
    return symboleFormation(i)
  }

  marque(i: Inscription): string {
    return marqueFormation(i)
  }

  // L'inscription ne porte que le code : le domaine vient du catalogue intégré
  icone(i: Inscription): string {
    const f = FORMATIONS_INTEGREES.find((x) => x.code.toUpperCase() === (i.code || '').toUpperCase())
    return iconeCategorie(f?.categorie || '')
  }

  periode(i: Inscription): string {
    const f = (d: string) => (d ? formatDate(new Date(d + 'T12:00:00'), this.l.base, 'jourMois') : '')
    return `${f(i.debut)} → ${f(i.fin)} · ${this.l.t('portail.mode.' + i.mode)}${i.ville ? ' · ' + i.ville : ''}`
  }

  moyenne(i: Inscription): string {
    const total = i.notes.reduce((s, n) => s + n.score, 0)
    const max = i.notes.reduce((s, n) => s + n.max, 0)
    return max ? `${Math.round((100 * total) / max)} %` : '—'
  }

  presence(i: Inscription): string {
    return i.seances ? `${Math.round((100 * i.presences) / i.seances)} % (${i.presences}/${i.seances})` : '—'
  }

  note(n: Note): string {
    return `${n.score} / ${n.max}`
  }

  // Le détail de la session (cours, devoirs, annonces, absences) s'ouvre une fois l'inscription payée
  ouvrable(i: Inscription): boolean {
    return i.statut === 'confirmee' || i.statut === 'terminee'
  }

  annulable(i: Inscription): boolean {
    return i.statut === 'en_attente_paiement' || i.statut === 'confirmee'
  }

  async annuler(args: any, i: Inscription): Promise<void> {
    pulser(args.object)
    const ok = await Dialogs.confirm({
      title: this.l.t('portail.annuler'),
      message: this.l.t(i.statut === 'confirmee' ? 'portail.annuler.paye' : 'portail.annuler.texte'),
      okButtonText: this.l.t('portail.annuler'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok) return
    try {
      await this.es.annulerInscription(i.id)
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.inconnue')))
    }
  }
}
