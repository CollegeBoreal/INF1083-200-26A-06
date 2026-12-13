import { VERSION_APP } from './version'
import { Injectable } from '@angular/core'
import { Application, Device } from '@nativescript/core'
import { CompteService } from './compte.service'

export interface Composant {
  cle: string
  nomFr: string
  nomEn: string
  etat: 'operationnel' | 'degrade' | 'panne' | 'maintenance'
}

export interface EtatService {
  composants: Composant[]
  disponibilite90: number | null
  jours: { jour: string; dispo: number }[]
  reponseSupportMin: number | null
  satisfaction: number | null
  avis: number
  incidents: { composant: string; titreFr: string; titreEn: string; etat: string; debut: string; fin: string | null; resolutionFr: string; resolutionEn: string }[]
}

// État du service public (migration 0007) et remontée anonyme des erreurs de l'application.
@Injectable({ providedIn: 'root' })
export class EtatServiceService {
  private envoyees = 0

  constructor(private cs: CompteService) {}

  async etat(): Promise<EtatService> {
    const r = await this.cs.rpcPublic('service_status')
    return {
      composants: (r?.composants || []).map((c: any) => ({
        cle: c.cle,
        nomFr: c.nom_fr,
        nomEn: c.nom_en,
        etat: c.etat,
      })),
      disponibilite90: r?.disponibilite_90j == null ? null : Number(r.disponibilite_90j),
      jours: (r?.jours || []).map((j: any) => ({ jour: j.jour, dispo: Number(j.dispo) })),
      reponseSupportMin: r?.reponse_support_min == null ? null : Number(r.reponse_support_min),
      satisfaction: r?.satisfaction == null ? null : Number(r.satisfaction),
      avis: Number(r?.nombre_avis || 0),
      incidents: (r?.incidents || []).map((i: any) => ({
        composant: i.composant,
        titreFr: i.titre_fr,
        titreEn: i.titre_en,
        etat: i.etat,
        debut: i.debut,
        fin: i.fin,
        resolutionFr: i.resolution_fr || '',
        resolutionEn: i.resolution_en || '',
      })),
    }
  }

  // Aucune donnée personnelle : écran, message, pile. Le serveur masque encore courriels et numéros.
  signaler(ecran: string, erreur: unknown): void {
    if (this.envoyees >= 20) return
    this.envoyees++
    const e = erreur as any
    this.cs
      .rpcPublic('report_client_error', {
        p_ecran: String(ecran).slice(0, 80),
        p_message: String(e?.message || e || 'inconnue').slice(0, 300),
        p_pile: String(e?.stack || '').slice(0, 2000),
        p_version: `${VERSION_APP} (${Device.os} ${Device.osVersion})`.slice(0, 20),
        p_plateforme: Device.os.toLowerCase() === 'ios' ? 'ios' : 'android',
      })
      .catch(() => undefined)
  }

  // Branche la remontée sur les erreurs non interceptées
  brancher(): void {
    Application.on(Application.uncaughtErrorEvent, (args: any) => this.signaler('global', args?.error))
    Application.on(Application.discardedErrorEvent, (args: any) => this.signaler('global', args?.error))
  }
}
