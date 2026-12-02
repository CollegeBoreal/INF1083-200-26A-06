import { Injectable } from '@angular/core'
import { ApplicationSettings, Connectivity } from '@nativescript/core'

// Mode économie de données (sections 40.2 et 42, P1). En RD Congo, la connexion est chère et lente :
// sur données mobiles, l'application ne télécharge que l'essentiel.
//   auto : actif sur données mobiles, inactif en Wi-Fi (réglage par défaut)
//   oui  : toujours actif          non : jamais
export type ModeEconomie = 'auto' | 'oui' | 'non'

const CLE = 'economie_donnees'
// Délais entre deux mises à jour automatiques quand le mode est actif (la mise à jour manuelle reste possible)
export const DELAI_ECONOMIE_MS = 6 * 60 * 60 * 1000

@Injectable({ providedIn: 'root' })
export class EconomieService {
  mode: ModeEconomie = (ApplicationSettings.getString(CLE, 'auto') as ModeEconomie) || 'auto'

  get actif(): boolean {
    if (this.mode === 'oui') return true
    if (this.mode === 'non') return false
    return Connectivity.getConnectionType() === Connectivity.connectionType.mobile
  }

  choisir(mode: ModeEconomie): void {
    this.mode = mode
    ApplicationSettings.setString(CLE, mode)
  }
}
