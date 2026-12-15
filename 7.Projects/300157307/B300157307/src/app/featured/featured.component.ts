import { Page } from '@nativescript/core'

import { Component } from '@angular/core'
import { EventData, View } from '@nativescript/core'

@Component({
  standalone: false,
  selector: 'Featured',
  templateUrl: './featured.component.html',
})
export class FeaturedComponent {
  constructor(page: Page) { page.actionBarHidden = true }


  molecules = [
    {
      name: 'Glucose',
      formula: 'C₆H₁₂O₆',
      icon: '🍌',
      category: 'Glucide',
      role: 'Source essentielle d’énergie pour les cellules.',
      sources: 'Banane, raisin, miel',
      color: '#F5CFCE'
    },
    {
      name: 'Fructose',
      formula: 'C₆H₁₂O₆',
      icon: '🍎',
      category: 'Glucide',
      role: 'Sucre simple naturellement présent dans les fruits.',
      sources: 'Pomme, poire, miel',
      color: '#E5EBD4'
    },
    {
      name: 'Vitamine C',
      formula: 'C₆H₈O₆',
      icon: '🍓',
      category: 'Vitamine',
      role: 'Antioxydant qui participe au fonctionnement du système immunitaire.',
      sources: 'Fraise, orange, kiwi',
      color: '#F5CFCE'
    },
    {
      name: 'Acide oléique',
      formula: 'C₁₈H₃₄O₂',
      icon: '🥑',
      category: 'Acide gras',
      role: 'Acide gras mono-insaturé utilisé comme source d’énergie.',
      sources: 'Avocat, olive, huile d’olive',
      color: '#E5EBD4'
    },
    {
      name: 'Acide citrique',
      formula: 'C₆H₈O₇',
      icon: '🍋',
      category: 'Acide organique',
      role: 'Contribue à l’acidité naturelle des agrumes.',
      sources: 'Citron, orange, lime',
      color: '#FFF8F2'
    },
    {
      name: 'Lactose',
      formula: 'C₁₂H₂₂O₁₁',
      icon: '🥛',
      category: 'Glucide',
      role: 'Sucre du lait composé de glucose et de galactose.',
      sources: 'Lait, produits laitiers',
      color: '#F5CFCE'
    }
  ]

  animateCard(args: EventData): void {
    const view = args.object as View

    view.animate({
      scale: { x: 0.96, y: 0.96 },
      duration: 120
    }).then(() => {
      return view.animate({
        scale: { x: 1, y: 1 },
        duration: 220
      })
    }).catch(() => {})
  }
}
