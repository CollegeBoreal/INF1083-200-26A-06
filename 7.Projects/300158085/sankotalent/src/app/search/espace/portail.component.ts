import { Component, NgZone, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { EspaceService, Inscription, Note } from '../../shared/espace.service'
import { symboleFormation } from '../../shared/formations'
import { apparaitre, pulser } from '../../shared/animations'

@Component({
  standalone: false,
  selector: 'Portail',
  templateUrl: './portail.component.html',
})
export class PortailComponent implements OnInit {
  apparaitre = apparaitre
  liste: Inscription[] = []
  chargement = true
  erreur = ''

  constructor(public l: LangueService, public cs: CompteService, private es: EspaceService, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const liste = await this.es.inscriptions()
      this.zone.run(() => (this.liste = liste))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  symbole(i: Inscription): string {
    return symboleFormation({ code: i.code, categorie: 'reseau' } as any)
  }

  periode(i: Inscription): string {
    const f = (d: string) => (d ? new Date(d + 'T12:00:00').toLocaleDateString(this.l.base === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short' }) : '')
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
