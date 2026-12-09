import { Component } from '@angular/core'

import { PAYS, Pays } from '../shared/pays'

interface Offre {
  titre: string
  texte: string
  image: string
  intro: string
  avantages: string[]
  conclusion: string
  ouvert: boolean
}

interface Reservation {
  numero: string
  offre: string
  client: string
  voyageurs: number
  trajet: string
  date: string
}

@Component({
  standalone: false,
  selector: 'Browse',
  templateUrl: './browse.component.html',
})
export class BrowseComponent {
  offres: Offre[] = [
    {
      titre: 'Partez en famille',
      texte: 'Offrez le meilleur à ceux que vous aimez et partagez des moments fabuleux !',
      image: '~/assets/images/article-image-1.jpg',
      intro: 'Voyager en famille, sans stress.',
      avantages: [
        'Un programme adapté à tous les âges : enfants, parents et grands-parents',
        'Un hébergement confortable, pensé pour les familles',
        "Un seul interlocuteur qui s'occupe de tout, avant et pendant le voyage",
        'Un devis gratuit et sans engagement, selon votre budget',
      ],
      conclusion: 'Vous profitez des moments en famille, nous gérons le reste.',
      ouvert: false,
    },
    {
      titre: 'Partez entre amis',
      texte: 'Organisez une escapade inoubliable avec vos amis, sans prise de tête.',
      image: '~/assets/images/article-image-2.jpg',
      intro: 'Le voyage idéal pour partir en groupe.',
      avantages: [
        'Des activités pour tous les goûts : détente, aventure, découvertes',
        'Un budget partagé clair, sans mauvaise surprise',
        'Des tarifs avantageux pour les groupes',
        'Un programme flexible que vous pouvez modifier',
      ],
      conclusion: 'Choisissez la destination, nous organisons le reste pour que tout le monde en profite.',
      ouvert: false,
    },
    {
      titre: 'Voyage sur mesure',
      texte: 'Dites-nous vos envies, nous créons un voyage rien que pour vous.',
      image: '~/assets/images/main.jpg',
      intro: 'Un voyage qui vous ressemble.',
      avantages: [
        'Une destination, des dates et un rythme choisis par vous',
        'Les conseils de nos spécialistes de chaque destination',
        'Un programme jour par jour, clair et détaillé',
        'Une assistance joignable pendant tout le séjour',
      ],
      conclusion: 'Un seul échange suffit pour démarrer : le devis est gratuit.',
      ouvert: false,
    },
  ]

  // Vue affichée : 'pays' (liste du monde) ou 'offres'
  vue = 'pays'
  recherche = ''
  resultats: Pays[] = PAYS
  paysChoisi: Pays = null

  offreChoisie: Offre = null
  prenom = ''
  nom = ''
  email = ''
  voyageurs = '2'
  paysActuel = ''
  paysDestination = ''
  villeDestination = ''
  dateDepart = ''
  erreur = ''
  confirmation = ''
  reservations: Reservation[] = []
    afficher(vue: string): void {
    this.vue = vue
  }

  // Met en minuscules et enleve les accents : "ivoire" trouve "Cote d Ivoire"
  private normaliser(texte: string): string {
    return texte
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  }

  rechercher(texte: string): void {
    this.recherche = texte || ''
    const t = this.normaliser(this.recherche.trim())
    this.resultats = PAYS.filter((p) => this.normaliser(p.nom).indexOf(t) !== -1)
  }

  choisirPays(index: number): void {
    const p = this.resultats[index]
    if (!p) {
      return
    }
    this.paysChoisi = p
    this.paysDestination = p.nom
    this.offreChoisie = this.offres[2]
    this.erreur = ''
  }

  plusInfos(o: Offre): void {
    o.ouvert = !o.ouvert
  }

  reserver(o: Offre): void {
    this.offreChoisie = o
    this.paysChoisi = null
    this.erreur = ''
  }

  annuler(): void {
    if (this.paysChoisi) {
      this.paysDestination = ''
    }
    this.offreChoisie = null
    this.paysChoisi = null
    this.erreur = ''
  }

  fermerConfirmation(): void {
    this.confirmation = ''
  }

  private dateValide(texte: string): boolean {
    const morceaux = texte.trim().split('/')
    if (morceaux.length !== 3 || morceaux[2].length !== 4) {
      return false
    }
    const j = parseInt(morceaux[0], 10)
    const m = parseInt(morceaux[1], 10)
    const a = parseInt(morceaux[2], 10)
    if (isNaN(j) || isNaN(m) || isNaN(a)) {
      return false
    }
    const d = new Date(a, m - 1, j)
    const aujourdhui = new Date()
    aujourdhui.setHours(0, 0, 0, 0)
    return d.getFullYear() === a && d.getMonth() === m - 1 && d.getDate() === j && d >= aujourdhui
  }
    confirmer(): void {
    const mail = this.email.trim()
    const arobase = mail.indexOf('@')
    const n = parseInt(this.voyageurs, 10)

    if (this.prenom.trim() === '' || this.nom.trim() === '') {
      this.erreur = 'Veuillez entrer votre prénom et votre nom.'
      return
    }
    if (arobase < 1 || mail.indexOf('.', arobase) === -1) {
      this.erreur = 'Veuillez entrer une adresse e-mail valide.'
      return
    }
    if (isNaN(n) || n < 1) {
      this.erreur = 'Le nombre de voyageurs doit être au moins 1.'
      return
    }
    if (this.paysActuel.trim() === '') {
      this.erreur = 'Veuillez indiquer votre pays actuel.'
      return
    }
    if (this.paysDestination.trim() === '' || this.villeDestination.trim() === '') {
      this.erreur = 'Veuillez indiquer le pays et la ville de destination.'
      return
    }
    if (!this.dateValide(this.dateDepart)) {
      this.erreur = 'Date de départ invalide. Utilisez le format JJ/MM/AAAA, à partir de la date du jour.'
      return
    }

    const numero = 'AT-' + (1001 + this.reservations.length)
    const client = this.prenom.trim() + ' ' + this.nom.trim()
    const trajet =
      this.paysActuel.trim() + ' → ' + this.villeDestination.trim() + ', ' + this.paysDestination.trim()
    const date = this.dateDepart.trim()
    const titre = this.offreChoisie.titre

    this.confirmation =
      '✔ Réservation confirmée · N° ' + numero + '\n' +
      client + ' · ' + titre + '\n' +
      n + ' voyageur(s) · départ le ' + date + '\n' +
      trajet + '\n' +
      'Confirmation pour : ' + mail

    this.reservations.push({ numero, offre: titre, client, voyageurs: n, trajet, date })

    this.offreChoisie = null
    this.paysChoisi = null
    this.prenom = ''
    this.nom = ''
    this.email = ''
    this.voyageurs = '2'
    this.paysActuel = ''
    this.paysDestination = ''
    this.villeDestination = ''
    this.dateDepart = ''
    this.erreur = ''
  }
}