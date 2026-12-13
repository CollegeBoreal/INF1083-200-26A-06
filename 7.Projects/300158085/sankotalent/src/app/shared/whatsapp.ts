// Notifications WhatsApp — SIMULATION (documentation de reprise, sections 33 et 34).
// Aucun message n'est envoyé : pas de compte WhatsApp Business, pas d'appel réseau. L'écran montre le
// consentement, le numéro (gardé seulement sur le téléphone) et un aperçu des messages que la plateforme
// enverrait. Règle 18 : une fonction simulée n'est jamais présentée comme opérationnelle.

export type EvenementWhatsApp = 'examen' | 'paiement' | 'demande' | 'rappel'
export const EVENEMENTS_WHATSAPP: EvenementWhatsApp[] = ['examen', 'paiement', 'demande', 'rappel']

export interface ReglagesWhatsApp {
  consentement: boolean
  numero: string // format international, ex. +243812345678
  evenements: EvenementWhatsApp[]
}

export const REGLAGES_PAR_DEFAUT: ReglagesWhatsApp = { consentement: false, numero: '', evenements: ['examen', 'paiement'] }

// Numéro international : « + », indicatif, 8 à 14 chiffres en tout (espaces et tirets tolérés à la saisie).
// RD Congo : +243 suivi de 9 chiffres.
export function normaliserNumero(saisie: string): string {
  const s = (saisie || '').replace(/[\s.-]/g, '')
  if (/^00\d/.test(s)) return '+' + s.slice(2)
  if (/^0\d{9}$/.test(s)) return '+243' + s.slice(1) // numéro congolais saisi sans indicatif (ex. 0812345678)
  return s
}

export function numeroValide(saisie: string): boolean {
  const n = normaliserNumero(saisie)
  if (n.startsWith('+243')) return /^\+243\d{9}$/.test(n)
  return /^\+[1-9]\d{7,13}$/.test(n)
}

// Masque le numéro dans l'aperçu : +243 ••• ••• 678
export function numeroMasque(saisie: string): string {
  const n = normaliserNumero(saisie)
  if (n.length < 7) return n
  return n.slice(0, 4) + ' ••• ••• ' + n.slice(-3)
}

const MODELES: Record<EvenementWhatsApp, { fr: string; en: string }> = {
  examen: {
    fr: 'SankoTalent : votre résultat à l’examen « Réseau – débutant » est disponible. Ouvrez l’application pour le voir. Code du badge : ST-BDG-…',
    en: 'SankoTalent: your result for the “Networking – beginner” exam is ready. Open the app to see it. Badge code: ST-BDG-…',
  },
  paiement: {
    fr: 'SankoTalent : paiement confirmé, reçu n° ST-REC-… Paiements électroniques et bancaires seulement, jamais en espèces.',
    en: 'SankoTalent: payment confirmed, receipt no. ST-REC-… Electronic and bank payments only, never cash.',
  },
  demande: {
    fr: 'SankoTalent : nouvelle demande de service à Kinshasa. Répondez depuis l’application ; ne partagez jamais de code par message.',
    en: 'SankoTalent: new service request in Kinshasa. Reply from the app; never share a code by message.',
  },
  rappel: {
    fr: 'SankoTalent : rappel, votre examen commencé hier vous attend. Vous pouvez le reprendre là où vous l’avez laissé.',
    en: 'SankoTalent: reminder, the exam you started yesterday is waiting. You can resume where you left off.',
  },
}

export function apercus(r: ReglagesWhatsApp, base: 'fr' | 'en'): { evenement: EvenementWhatsApp; texte: string }[] {
  if (!r.consentement) return []
  return EVENEMENTS_WHATSAPP.filter((e) => r.evenements.includes(e)).map((e) => ({ evenement: e, texte: MODELES[e][base] }))
}

export function lireReglages(brut: string): ReglagesWhatsApp {
  try {
    const r = JSON.parse(brut)
    return {
      consentement: r?.consentement === true,
      numero: typeof r?.numero === 'string' ? r.numero : '',
      evenements: Array.isArray(r?.evenements) ? r.evenements.filter((e: any) => EVENEMENTS_WHATSAPP.includes(e)) : REGLAGES_PAR_DEFAUT.evenements,
    }
  } catch {
    return { ...REGLAGES_PAR_DEFAUT }
  }
}
