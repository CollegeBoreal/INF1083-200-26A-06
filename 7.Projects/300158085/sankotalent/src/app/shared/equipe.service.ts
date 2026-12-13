import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'
import { CarriereService } from './carriere.service'
import { Membre } from './equipe'

export interface InvitationRecue {
  id: string
  entreprise: string
  entreprise_numero: string
  verification: string
  fonction: string | null
  invite_par: string | null
  expire_le: string
}

export interface Equipe {
  id: string
  nom: string
  verifiee: boolean
  proprietaire: boolean
  membres: Membre[]
  invitations: { id: string; email: string; fonction: string | null; expire_le: string }[]
}

// Équipe d'entreprise (0059, 0061) : le serveur vérifie qui peut inviter, accepter, retirer
@Injectable({ providedIn: 'root' })
export class EquipeService {
  constructor(private cs: CompteService, private carriere: CarriereService) {}

  invitationsRecues(): Promise<InvitationRecue[]> {
    return this.cs.rpc('my_company_invitations').then((l) => l || [])
  }

  repondre(id: string, accepter: boolean): Promise<void> {
    return this.cs.rpc('answer_company_invitation', { p_id: id, p_accepter: accepter })
  }

  // Les entreprises dont je suis membre, chacune avec son équipe
  async equipes(): Promise<Equipe[]> {
    const entreprises = await this.carriere.mesEntreprises()
    return Promise.all(entreprises.map(async (e) => {
      const t = await this.cs.rpc('company_team', { p_company: e.id })
      return { ...e, proprietaire: !!t.proprietaire, membres: t.membres || [], invitations: t.invitations || [] }
    }))
  }

  inviter(entreprise: string, d: { p_email: string; p_fonction: string | null }): Promise<string> {
    return this.cs.rpc('invite_company_member', { p_company: entreprise, ...d })
  }

  annulerInvitation(id: string): Promise<void> {
    return this.cs.rpc('cancel_company_invitation', { p_id: id })
  }

  // Retirer un membre (propriétaire) ou quitter l'entreprise (soi-même)
  retirer(entreprise: string, utilisateur: string): Promise<void> {
    return this.cs.rpc('remove_company_member', { p_company: entreprise, p_user: utilisateur })
  }
}
