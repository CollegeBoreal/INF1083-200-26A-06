import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'

// Espace Incidents : déclaration, suivi des étapes, échanges, réouverture et fermeture.
// Le serveur fixe le numéro, la gravité minimale et le délai de première réponse.

export const TYPES_INCIDENT = [
  'paiement_non_recu',
  'paiement_en_double',
  'remboursement',
  'securite_compte',
  'fraude',
  'panne_application',
  'litige_mission',
  'formation',
  'examen',
  'autre',
]
export const GRAVITES = ['faible', 'normale', 'elevee', 'critique']

export interface Incident {
  id: string
  publicId: string
  type: string
  gravite: string
  titre: string
  description: string
  survenuLe: string
  reference: string
  statut: string
  reponseDue: string
  resolution: string
  resoluLe: string
  reouvertures: number
  satisfaction: number | null
  creeLe: string
}

export interface EtapeIncident {
  id: number
  moi: boolean
  statut: string
  note: string
  date: string
}

@Injectable({ providedIn: 'root' })
export class IncidentsService {
  constructor(private cs: CompteService) {}

  async incidents(): Promise<Incident[]> {
    const l = await this.cs.lire('incidents?select=*&order=created_at.desc')
    return (l || []).map((i: any) => this.versIncident(i))
  }

  async incident(id: string): Promise<Incident> {
    const l = await this.cs.lire(`incidents?select=*&id=eq.${id}`)
    return l?.[0] ? this.versIncident(l[0]) : null
  }

  async etapes(id: string): Promise<EtapeIncident[]> {
    const l = await this.cs.lire(`incident_events?select=id,auteur_id,statut,note,created_at&incident_id=eq.${id}&order=created_at.asc`)
    return (l || []).map((e: any) => ({
      id: e.id,
      moi: e.auteur_id === this.cs.monId,
      statut: e.statut || '',
      note: e.note || '',
      date: e.created_at,
    }))
  }

  async declarer(d: { type: string; gravite: string; titre: string; description: string; reference: string; survenuLe: Date }): Promise<string> {
    const r = await this.cs.ecrire('POST', 'incidents', {
      type: d.type,
      gravite: d.gravite,
      titre: d.titre.trim(),
      description: d.description.trim(),
      reference_liee: d.reference.trim() || null,
      survenu_le: d.survenuLe.toISOString(),
    })
    return r?.[0]?.id
  }

  commenter(id: string, note: string): Promise<any> {
    return this.cs.rpc('comment_incident', { p_incident: id, p_note: note.trim() })
  }

  rouvrir(id: string, raison: string): Promise<any> {
    return this.cs.rpc('reopen_incident', { p_incident: id, p_raison: raison.trim() })
  }

  fermer(id: string, note: number): Promise<any> {
    return this.cs.rpc('close_incident', { p_incident: id, p_satisfaction: note })
  }

  private versIncident(i: any): Incident {
    return {
      id: i.id,
      publicId: i.public_id,
      type: i.type,
      gravite: i.gravite,
      titre: i.titre,
      description: i.description,
      survenuLe: i.survenu_le,
      reference: i.reference_liee || '',
      statut: i.statut,
      reponseDue: i.reponse_due,
      resolution: i.resolution || '',
      resoluLe: i.resolu_le || '',
      reouvertures: i.reouvertures,
      satisfaction: i.satisfaction,
      creeLe: i.created_at,
    }
  }
}
