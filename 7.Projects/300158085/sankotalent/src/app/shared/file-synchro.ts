// File de synchronisation hors ligne (documentation de reprise, section 19) : logique pure, sans NativeScript,
// pour être testée seule. Le stockage et la détection du réseau sont dans hors-ligne.service.ts.
//
// Règles :
// - une opération a une clé : en ajouter une autre avec la même clé remplace l'ancienne (pas de doublon,
//   la dernière modification gagne) ;
// - la file est vidée dans l'ordre d'ajout ;
// - erreur temporaire (pas de réseau, session à renouveler) : on s'arrête et on garde tout pour plus tard ;
// - refus du serveur : un essai de plus ; après MAX_ESSAIS, l'opération passe en échec et reste visible
//   pour que la personne la retire elle-même (rien n'est jeté en silence).

export interface Operation {
  id: string
  type: string // nom du gestionnaire qui sait l'envoyer (ex. « dossier »)
  cle: string // une seule opération en attente par clé
  donnees: any
  creeLe: string // ISO
  essais: number
  erreur?: string
  echec?: boolean
}

export const MAX_ESSAIS = 3

export function nouvelId(): string {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
}

export function ajouter(file: Operation[], type: string, cle: string, donnees: any, maintenant = new Date()): Operation[] {
  const op: Operation = { id: nouvelId(), type, cle, donnees, creeLe: maintenant.toISOString(), essais: 0 }
  return [...file.filter((o) => o.cle !== cle), op]
}

export function enAttente(file: Operation[]): Operation[] {
  return file.filter((o) => !o.echec)
}

export function echecs(file: Operation[]): Operation[] {
  return file.filter((o) => o.echec)
}

export interface Bilan {
  file: Operation[]
  envoyees: number
  arretReseau: boolean
}

// executer : envoie une opération (rejette si échec) ; temporaire : dit si l'erreur vient du réseau ou de la session.
// Une opération dont le type n'a pas (encore) de gestionnaire est gardée telle quelle.
export async function vider(
  file: Operation[],
  executer: (op: Operation) => Promise<void> | null,
  temporaire: (e: unknown) => boolean,
): Promise<Bilan> {
  const reste: Operation[] = []
  let envoyees = 0
  let arretReseau = false
  for (const op of file) {
    if (arretReseau || op.echec) {
      reste.push(op)
      continue
    }
    const envoi = executer(op)
    if (!envoi) {
      reste.push(op)
      continue
    }
    try {
      await envoi
      envoyees++
    } catch (e) {
      if (temporaire(e)) {
        arretReseau = true
        reste.push(op)
      } else {
        const essais = op.essais + 1
        reste.push({ ...op, essais, erreur: messageDe(e), echec: essais >= MAX_ESSAIS })
      }
    }
  }
  return { file: reste, envoyees, arretReseau }
}

// Après un envoi : reste = ce que vider() a gardé de depart ; actuelle = la file au moment où l'envoi se termine
// (elle peut contenir des opérations ajoutées pendant l'envoi). Une clé ajoutée pendant l'envoi remplace l'ancienne.
export function fusionner(depart: Operation[], reste: Operation[], actuelle: Operation[]): Operation[] {
  const nouvelles = actuelle.filter((o) => !depart.some((d) => d.id === o.id))
  const retirees = depart.filter((d) => !actuelle.some((o) => o.id === d.id)) // retirées par la personne pendant l'envoi
  const gardees = reste.filter((o) => !nouvelles.some((n) => n.cle === o.cle) && !retirees.some((r) => r.id === o.id))
  return [...gardees, ...nouvelles]
}

function messageDe(e: unknown): string {
  const x = e as any
  return String(x?.detail || x?.cle || x?.message || e || '')
}
