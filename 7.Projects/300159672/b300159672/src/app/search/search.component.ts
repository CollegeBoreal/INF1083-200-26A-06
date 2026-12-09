import { Component } from '@angular/core'

@Component({
  standalone: false,
  selector: 'Search',
  templateUrl: './search.component.html',
})
export class SearchComponent {
  prenom = ''
  nom = ''
  email = ''
  telephone = ''
  erreur = ''
  confirmation = ''

  fermerConfirmation(): void {
    this.confirmation = ''
  }

  envoyer(): void {
    const mail = this.email.trim()
    const arobase = mail.indexOf('@')
    const chiffres = this.telephone.replace(/\D/g, '')

    if (this.prenom.trim() === '' || this.nom.trim() === '') {
      this.erreur = 'Veuillez entrer votre prénom et votre nom.'
      return
    }
    if (arobase < 1 || mail.indexOf('.', arobase) === -1) {
      this.erreur = 'Veuillez entrer une adresse e-mail valide.'
      return
    }
    if (chiffres.length < 8) {
      this.erreur = 'Veuillez entrer un numéro de téléphone valide (8 chiffres minimum).'
      return
    }

    this.confirmation =
      '✔ Votre demande est envoyée !\n' +
      'Merci ' + this.prenom.trim() + ' ' + this.nom.trim() + '.\n' +
      'Nous vous contacterons au ' + this.telephone.trim() + '\n' +
      'ou à : ' + mail

    this.prenom = ''
    this.nom = ''
    this.email = ''
    this.telephone = ''
    this.erreur = ''
  }
}