import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { formatDateHeure } from '../../shared/formats'

// Contrat de mission et accord de confidentialité (migration 0031). Chaque partie lit le texte et l'accepte ;
// le serveur enregistre la date, l'heure et l'empreinte du texte exact qui a été affiché.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Contrat',
  templateUrl: './contrat.component.html',
})
export class ContratComponent implements OnInit {
  demande = ''
  k: any = null
  chargement = true
  envoi = false
  erreur = ''

  constructor(private route: ActivatedRoute, public l: LangueService, private cs: CompteService, private zone: NgZone) {}

  ngOnInit(): void {
    this.demande = this.route.snapshot.params['demande']
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const k = await this.cs.rpc('mission_contract', { p_request: this.demande })
      this.zone.run(() => {
        this.k = k
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  get dejaAccepte(): boolean {
    return this.k?.moi === 'professionnel' ? !!this.k.professionnel_le : this.k?.moi === 'entreprise' ? !!this.k.entreprise_le : true
  }

  date(iso: string): string {
    return formatDateHeure(new Date(iso), this.l.base, 'court')
  }

  async accepter(): Promise<void> {
    const ok = await Dialogs.confirm({
      message: this.l.t('contrat.confirmer'),
      okButtonText: this.l.t('contrat.accepter'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok) return
    this.envoi = true
    try {
      await this.cs.rpc('accept_mission_contract', { p_request: this.demande, p_empreinte: this.k.empreinte })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }
}
