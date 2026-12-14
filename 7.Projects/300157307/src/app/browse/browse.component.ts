import { Page } from '@nativescript/core'

import { Component } from '@angular/core'
import { BehaviorSubject, combineLatest } from 'rxjs'
import { map } from 'rxjs/operators'

@Component({
  standalone: false,
  selector: 'Browse',
  templateUrl: './browse.component.html',
})
export class BrowseComponent {
  constructor(page: Page) { page.actionBarHidden = true }


  foods = [
    {
      name: 'Pomme', icon: '🍎',
      calories: 52, proteins: 0.3, carbs: 13.8, fats: 0.2,
      molecule: 'Fructose', formula: 'C₆H₁₂O₆'
    },
    {
      name: 'Banane', icon: '🍌',
      calories: 89, proteins: 1.1, carbs: 22.8, fats: 0.3,
      molecule: 'Glucose', formula: 'C₆H₁₂O₆'
    },
    {
      name: 'Fraise', icon: '🍓',
      calories: 32, proteins: 0.7, carbs: 7.7, fats: 0.3,
      molecule: 'Vitamine C', formula: 'C₆H₈O₆'
    },
    {
      name: 'Avocat', icon: '🥑',
      calories: 160, proteins: 2, carbs: 8.5, fats: 14.7,
      molecule: 'Acide oléique', formula: 'C₁₈H₃₄O₂'
    },
    {
      name: 'Citron', icon: '🍋',
      calories: 29, proteins: 1.1, carbs: 9.3, fats: 0.3,
      molecule: 'Acide citrique', formula: 'C₆H₈O₇'
    },
    {
      name: 'Lait entier', icon: '🥛',
      calories: 61, proteins: 3.2, carbs: 4.8, fats: 3.3,
      molecule: 'Lactose', formula: 'C₁₂H₂₂O₁₁'
    }
  ]

  foodNames = this.foods.map(food => food.name)

  selectedFood$ = new BehaviorSubject<number>(0)
  quantity$ = new BehaviorSubject<number>(100)

  nutrition$ = combineLatest([
    this.selectedFood$,
    this.quantity$
  ]).pipe(
    map(([index, quantity]) => {
      const food = this.foods[index]
      const factor = quantity / 100

      return {
        ...food,
        quantity,
        calories: (food.calories * factor).toFixed(1),
        proteins: (food.proteins * factor).toFixed(1),
        carbs: (food.carbs * factor).toFixed(1),
        fats: (food.fats * factor).toFixed(1)
      }
    })
  )

  selectFood(args: any): void {
    const index = args.object.selectedIndex

    if (index >= 0 && index < this.foods.length) {
      this.selectedFood$.next(index)
    }
  }

  changeQuantity(args: any): void {
    this.quantity$.next(Math.round(args.object.value))
  }
}
