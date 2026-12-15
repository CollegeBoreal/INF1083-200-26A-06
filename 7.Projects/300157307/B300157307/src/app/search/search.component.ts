import { Page } from '@nativescript/core'

import { Component } from '@angular/core'
import { Color, View, EventData } from '@nativescript/core'

@Component({
  standalone: false,
  selector: 'Search',
  templateUrl: './search.component.html',
})
export class SearchComponent {
  constructor(page: Page) { page.actionBarHidden = true }


  foods = [
    {
      name: 'Citron', icon: '🍋', ph: 2.2,
      color: '#E57373',
      description: 'Le citron est très acide, notamment à cause de son acide citrique.'
    },
    {
      name: 'Pomme', icon: '🍎', ph: 3.5,
      color: '#F4A261',
      description: 'La pomme contient notamment de l’acide malique.'
    },
    {
      name: 'Fraise', icon: '🍓', ph: 3.6,
      color: '#F4A261',
      description: 'La fraise contient naturellement plusieurs acides organiques.'
    },
    {
      name: 'Banane', icon: '🍌', ph: 5.0,
      color: '#E9C46A',
      description: 'La banane est modérément acide.'
    },
    {
      name: 'Avocat', icon: '🥑', ph: 6.3,
      color: '#B8C77D',
      description: 'L’avocat est légèrement acide.'
    },
    {
      name: 'Lait', icon: '🥛', ph: 6.7,
      color: '#A8C686',
      description: 'Le lait frais possède un pH légèrement acide.'
    },
    {
      name: 'Eau pure', icon: '💧', ph: 7.0,
      color: '#849B50',
      description: 'L’eau pure est neutre à 25 °C.'
    },
    {
      name: 'Blanc d’œuf', icon: '🥚', ph: 8.5,
      color: '#81B5C9',
      description: 'Le blanc d’œuf est naturellement basique.'
    }
  ]

  foodNames = this.foods.map(food => food.name)
  selectedIndex = 0
  resultView: View | null = null

  get selectedFood() {
    return this.foods[this.selectedIndex]
  }

  get acidity(): string {
    const ph = this.selectedFood.ph

    if (ph < 7) return 'Acide'
    if (ph === 7) return 'Neutre'
    return 'Basique'
  }

  get concentration(): string {
    return Math.pow(10, -this.selectedFood.ph).toExponential(2)
  }

  registerView(args: EventData): void {
    this.resultView = args.object as View
    this.resultView.backgroundColor =
      new Color(this.selectedFood.color)
  }

  selectFood(args: any): void {
    const index = args.object.selectedIndex

    if (index < 0 || index >= this.foods.length) return

    this.selectedIndex = index

    if (this.resultView) {
      this.resultView.animate({
        backgroundColor: new Color(this.selectedFood.color),
        duration: 500,
        curve: 'easeInOut'
      }).catch(() => {})
    }
  }
}
