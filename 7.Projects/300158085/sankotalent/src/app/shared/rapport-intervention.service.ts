import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'
import { lireOctets } from './fichiers'
import { ESPACE_PHOTOS, lireRapports, Piece, RapportIntervention } from './rapport-intervention'

// Rapport d'intervention (contrat serveur 0073) : écrit par le professionnel affecté, lu par l'entreprise cliente
@Injectable({ providedIn: 'root' })
export class RapportInterventionService {
  constructor(private cs: CompteService) {}

  async rapports(mission: string): Promise<RapportIntervention[]> {
    return lireRapports(await this.cs.rpc('intervention_reports_for', { p_request: mission }))
  }

  async jalon(id: string): Promise<{ id: string; title: string; position: number; status: string } | null> {
    const l = await this.cs.lire(`milestones?select=id,title,position,status&id=eq.${id}`)
    return (l || [])[0] || null
  }

  envoyer(jalon: string, travail: string, pieces: Piece[], photos: string[]): Promise<string> {
    return this.cs.rpc('submit_intervention_report', { p_milestone: jalon, p_travail: travail.trim(), p_pieces: pieces, p_photos: photos })
  }

  deposerPhoto(chemin: string, fichierLocal: string): Promise<void> {
    return this.cs.deposerFichier(ESPACE_PHOTOS, chemin, lireOctets(fichierLocal), 'image/jpeg')
  }

  urlPhoto(chemin: string): Promise<string> {
    return this.cs.urlSignee(ESPACE_PHOTOS, chemin)
  }

  supprimerPhoto(chemin: string): Promise<void> {
    return this.cs.supprimerFichier(ESPACE_PHOTOS, chemin)
  }
}
