// Équipe d'une entreprise (migrations 0059 et 0061, serveur de test) : logique pure, testée.
// Le propriétaire invite par courriel ; la personne invitée (compte entreprise ou talent) accepte depuis son compte.

export interface Membre {
  id: string
  numero: string
  prenom: string | null
  nom: string | null
  fonction: string | null
  proprietaire: boolean
  moi: boolean
}

// Mêmes règles que company_invitations : minuscules, forme a@b.c, 254 caractères ; fonction 80 au plus
export function validerInvitation(courriel: string, fonction: string): { p_email: string; p_fonction: string | null } {
  const e = (courriel || '').trim().toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) || e.length > 254) throw new Error('equipe.courrielInvalide')
  const f = (fonction || '').trim().replace(/\s+/g, ' ')
  if (f.length > 80) throw new Error('equipe.fonctionLongue')
  return { p_email: e, p_fonction: f || null }
}

// Ce que la personne connectée peut faire sur un membre : le propriétaire retire les autres membres ;
// chacun peut partir de lui-même ; un propriétaire ne peut jamais être retiré ici.
export function actionMembre(m: Pick<Membre, 'proprietaire' | 'moi'>, jeSuisProprietaire: boolean): 'retirer' | 'quitter' | null {
  if (m.proprietaire) return null
  if (m.moi) return 'quitter'
  return jeSuisProprietaire ? 'retirer' : null
}

// Membres et invitations en attente comptent ensemble dans la limite (réglable par l'administration)
export function placesRestantes(membres: number, invitations: number, limite: number): number {
  return Math.max(0, limite - membres - invitations)
}

export function joursRestants(expireLe: string, maintenant = new Date()): number {
  return Math.max(0, Math.ceil((new Date(expireLe).getTime() - maintenant.getTime()) / 86400000))
}
