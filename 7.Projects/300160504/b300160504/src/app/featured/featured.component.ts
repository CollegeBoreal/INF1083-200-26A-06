import { Component, ElementRef, OnInit, ViewChild } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application, View } from '@nativescript/core'

interface Question {
  texte: string
  choix: string[]
  bonne: number
}

@Component({
  standalone: false,
  selector: 'Featured',
  templateUrl: './featured.component.html',
})
export class FeaturedComponent implements OnInit {
  @ViewChild('carte', { static: false }) carte!: ElementRef<View>

  questions: Question[] = [
    { texte: 'Combien de points gagne le vainqueur d\'un Grand Prix ?', choix: ['10', '20', '25'], bonne: 2 },
    { texte: 'Quel drapeau annonce la fin de la course ?', choix: ['Rouge', 'À damier', 'Jaune'], bonne: 1 },
    { texte: 'Quelle écurie participe à la F1 depuis 1950 ?', choix: ['Ferrari', 'Red Bull', 'McLaren'], bonne: 0 },
    { texte: 'Quel Grand Prix se court dans les rues de Monte-Carlo ?', choix: ['Singapour', 'Bakou', 'Monaco'], bonne: 2 },
    { texte: 'Combien de pilotes chaque écurie aligne-t-elle en course ?', choix: ['1', '2', '3'], bonne: 1 },
  ]

  index = 0
  score = 0
  reponse = -1          // choix de l'utilisateur pour la question en cours
  termine = false

  ngOnInit(): void {}

  get question(): Question {
    return this.questions[this.index]
  }

  choisir(i: number): void {
    if (this.reponse !== -1) return
    this.reponse = i
    const ok = i === this.question.bonne
    if (ok) this.score++
    console.log('Question ' + (this.index + 1) + ' : ' + (ok ? 'bonne réponse' : 'mauvaise réponse'))

    // Animation impérative : la carte grossit si c'est juste, tremble si c'est faux
    const v = this.carte.nativeElement
    if (ok) {
      v.animate({ scale: { x: 1.08, y: 1.08 }, duration: 150 })
        .then(() => v.animate({ scale: { x: 1, y: 1 }, duration: 150 }))
    } else {
      v.animate({ translate: { x: -15, y: 0 }, duration: 60 })
        .then(() => v.animate({ translate: { x: 15, y: 0 }, duration: 60 }))
        .then(() => v.animate({ translate: { x: 0, y: 0 }, duration: 60 }))
    }
  }

  couleurChoix(i: number): string {
    if (this.reponse === -1) return '#2A2A38'
    if (i === this.question.bonne) return '#16A34A'
    if (i === this.reponse) return '#DC2626'
    return '#2A2A38'
  }

  suivante(): void {
    if (this.index < this.questions.length - 1) {
      this.index++
      this.reponse = -1
    } else {
      this.termine = true
      console.log('Quiz terminé : ' + this.score + '/' + this.questions.length)
    }
  }

  recommencer(): void {
    this.index = 0
    this.score = 0
    this.reponse = -1
    this.termine = false
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}
