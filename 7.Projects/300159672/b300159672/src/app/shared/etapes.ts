export interface Etape {
  numero: number
  titre: string
  icone: string
  accroche: string
  points: string[]
}

export const ETAPES: Etape[] = [
  {
    numero: 1,
    titre: 'Planifier',
    icone: '~/assets/images/steps-icon-1.png',
    accroche: 'Vous nous confiez vos envies, nous construisons le voyage qui vous ressemble.',
    points: [
      'Un premier échange pour comprendre vos attentes',
      'Une proposition claire, adaptée à votre budget',
      'Des conseils sur la meilleure période pour partir',
      'Un devis gratuit et sans engagement',
    ],
  },
  {
    numero: 2,
    titre: 'Organiser',
    icone: '~/assets/images/steps-icon-2.png',
    accroche: "Nos spécialistes s'occupent de chaque détail pour que vous n'ayez à penser à rien.",
    points: [
      "Réservation du transport et de l'hébergement",
      'Sélection d’activités adaptées à votre groupe',
      'Un interlocuteur unique pour toutes vos questions',
      'Un programme clair, jour par jour',
    ],
  },
  {
    numero: 3,
    titre: 'Voyager',
    icone: '~/assets/images/steps-icon-3.png',
    accroche: 'Partez l’esprit libre : nous veillons sur votre sécurité et votre sérénité.',
    points: [
      'Une assistance joignable pendant tout le séjour',
      'Des informations pratiques avant le départ',
      'Un suivi attentif de votre voyage',
      'Un retour d’expérience pour vos prochains voyages',
    ],
  },
]