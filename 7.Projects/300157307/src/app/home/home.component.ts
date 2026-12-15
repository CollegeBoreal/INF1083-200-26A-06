import { Page } from '@nativescript/core'

import { Component } from '@angular/core'
import { RouterExtensions } from '@nativescript/angular'
import { EventData, View } from '@nativescript/core'

@Component({
  standalone: false,
  selector: 'Home',
  templateUrl: './home.component.html',
})
export class HomeComponent {

  constructor(private routerExtensions: RouterExtensions, page: Page) { page.actionBarHidden = true }

  animateWelcome(args: EventData): void {
    const view = args.object as View

    view.opacity = 0
    view.scaleX = 0.8
    view.scaleY = 0.8

    view.animate({
      opacity: 1,
      scale: { x: 1, y: 1 },
      duration: 900,
      curve: 'easeOut'
    })
  }

  navigateTo(route: string): void {
    this.routerExtensions.navigate([route], {
      clearHistory: true,
      transition: {
        name: 'fade',
        duration: 300
      }
    })
  }
}
