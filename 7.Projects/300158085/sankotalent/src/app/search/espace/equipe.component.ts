import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { Equipe, EquipeService, InvitationRecue } from '../../shared/equipe.service'
import { Membre, actionMembre, joursRestants, placesRestantes, validerInvitation } from '../../shared/equipe'
import { apparaitre } from '../../shared/animations'

// Équipe de l'entreprise (0059, 0061) : invitations reçues (compte entreprise ou talent),
// membres de chaque entreprise, invitations envoyées et formulaire d'invitation (propriétaire).
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Equipe',
  templateUrl: './equipe.component.html',
})
export class EquipeComponent implements OnInit {
  apparaitre = apparaitre
  recues: InvitationRecue[] = []
  equipes: Equipe[] = []
  limite = 20
  chargement = true
  envoi = false
  erreur = ''
  message = ''
  // Formulaire d'invitation, par entreprise
  courriel: Record<string, string> = {}
  fonction: Record<string, string> = {}

  constructor(public l: LangueService, private cs: CompteService, private es: EquipeService, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
    this.cs.limite('limite_membres_entreprise', 20).then((n) => this.zone.run(() => (this.limite = n)))
  }

  async charger(): Promise<void> {
    this.chargement = true
    try {
      const [recues, equipes] = await Promise.all([this.es.invitationsRecues(), this.es.equipes()])
      this.zone.run(() => {
        this.recues = recues
        this.equipes = equipes
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  nom(m: Membre): string {
    return `${m.prenom || ''} ${m.nom || ''}`.trim() || m.numero
  }

  action(m: Membre, e: Equipe) {
    return actionMembre(m, e.proprietaire)
  }

  places(e: Equipe): number {
    return placesRestantes(e.membres.length, e.invitations.length, this.limite)
  }

  jours(iso: string): number {
    return joursRestants(iso)
  }

  private async executer(f: () => Promise<unknown>, message: string): Promise<void> {
    this.envoi = true
    this.erreur = ''
    this.message = ''
    try {
      await f()
      this.zone.run(() => (this.message = this.l.t(message)))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || (e?.message ? this.l.t(e.message) : '') || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  repondre(i: InvitationRecue, accepter: boolean): Promise<void> {
    return this.executer(() => this.es.repondre(i.id, accepter), accepter ? 'equipe.ok.rejoint' : 'equipe.ok.refusee')
  }

  inviter(e: Equipe): Promise<void> {
    return this.executer(async () => {
      await this.es.inviter(e.id, validerInvitation(this.courriel[e.id], this.fonction[e.id]))
      this.zone.run(() => {
        this.courriel[e.id] = ''
        this.fonction[e.id] = ''
      })
    }, 'equipe.ok.invitee')
  }

  annulerInvitation(id: string): Promise<void> {
    return this.executer(() => this.es.annulerInvitation(id), 'equipe.ok.annulee')
  }

  async retirer(m: Membre, e: Equipe): Promise<void> {
    const quitter = m.moi
    const ok = await Dialogs.confirm({
      message: this.l.t(quitter ? 'equipe.quitter.confirmer' : 'equipe.retirer.confirmer').replace('{n}', quitter ? e.nom : this.nom(m)),
      okButtonText: this.l.t(quitter ? 'equipe.quitter' : 'equipe.retirer'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok) return
    await this.executer(() => this.es.retirer(e.id, m.id), quitter ? 'equipe.ok.quittee' : 'equipe.ok.retire')
  }
}
