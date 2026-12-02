// Choisit le moteur de simulation d'après l'appareil du laboratoire (routeur/commutateur Cisco ou Linux)
import { corriger, creerSession, executer, invite, SessionIos } from './moteur-ios'
import { corrigerLinux, creerSessionLinux, executerLinux, inviteLinux, SessionLinux } from './moteur-linux'

export interface MoteurLabo {
  linux: boolean
  invite(): string
  executer(commande: string): string
}

export function moteurPour(appareil: string, etatInitial: any): MoteurLabo {
  if (appareil === 'linux') {
    const s: SessionLinux = creerSessionLinux(etatInitial)
    return { linux: true, invite: () => inviteLinux(s), executer: (c) => executerLinux(s, c) }
  }
  const s: SessionIos = creerSession(etatInitial)
  return { linux: false, invite: () => invite(s), executer: (c) => executer(s, c) }
}

export function corrigerLabo(appareil: string, etatInitial: any, objectifs: any[], commandes: string[]): { score: number; details: any[] } {
  return appareil === 'linux' ? corrigerLinux(etatInitial, objectifs, commandes) : corriger(etatInitial, objectifs, commandes)
}

// Mode courant d'un terminal Cisco, pour l'aide « ? »
export function modeCisco(m: MoteurLabo): string {
  const p = m.invite()
  if (p.endsWith('(config-if)#')) return 'if'
  if (p.endsWith('(config-vlan)#')) return 'vlan'
  if (p.endsWith('(config-line)#')) return 'line'
  if (p.endsWith('(config)#')) return 'config'
  return p.endsWith('#') ? 'priv' : 'user'
}
