import { Injectable, NgZone } from '@angular/core'
import { Application } from '@nativescript/core'
import { CompteService } from './compte.service'

// Mode maintenance, piloté depuis le serveur (platform_settings) sans republier l'application.
// Une coupure de réseau n'est PAS une maintenance : dans ce cas on garde l'application et ses données en cache.
@Injectable({ providedIn: 'root' })
export class MaintenanceService {
  active = false
  retour = '' // heure de retour prévue (ISO), facultative
  messageFr = ''
  messageEn = ''
  private minuterie: any = null

  constructor(private cs: CompteService, private zone: NgZone) {}

  demarrer(): void {
    this.verifier()
    Application.on(Application.resumeEvent, () => this.verifier())
  }

  async verifier(): Promise<void> {
    try {
      const r = await this.cs.rpcPublic('maintenance_status')
      // Les administrateurs passent outre, pour tester la nouvelle version avant de rouvrir
      const active = !!r?.active && !this.cs.estAdmin
      this.zone.run(() => {
        this.active = active
        this.retour = r?.retour || ''
        this.messageFr = r?.message_fr || ''
        this.messageEn = r?.message_en || ''
      })
      // Pendant une maintenance, on vérifie toutes les 60 s pour rouvrir dès que c'est fini
      clearInterval(this.minuterie)
      if (active) this.minuterie = setInterval(() => this.verifier(), 60000)
    } catch {
      // Hors ligne ou fonction pas encore installée : pas d'écran de maintenance
    }
  }
}
