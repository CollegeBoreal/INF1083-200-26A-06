
import { Component, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application, View, CoreTypes } from '@nativescript/core'

@Component({
  standalone: false,
  selector: 'Browse',
  templateUrl: './browse.component.html',
})
export class BrowseComponent implements OnInit {

  isAnimating = false

  constructor() {}

  ngOnInit(): void {}

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }

  async animate(cible: unknown): Promise<void> {

    if (this.isAnimating) return

    const view = cible as View
    this.isAnimating = true

    try {

      await view.animate({
        opacity: 0,
        duration: 500
      })

      await view.animate({
        opacity: 1,
        duration: 500
      })

      await view.animate({
        translate: { x: 190, y: 0 },
        duration: 700,
        curve: CoreTypes.AnimationCurve.easeInOut
      })

      await view.animate({
        translate: { x: 190, y: 190 },
        rotate: 180,
        duration: 700
      })

      await view.animate({
        translate: { x: 0, y: 190 },
        rotate: 360,
        duration: 700
      })

      await view.animate({
        translate: { x: 100, y: 100 },
        scale: { x: 2, y: 2 },
        duration: 800
      })

      await view.animate({
        translate: { x: 0, y: 0 },
        scale: { x: 1, y: 1 },
        rotate: 0,
        duration: 800
      })

      console.log('Animation finished - Ouahiba Bouzidi')

    } catch (error) {
      console.log('Animation error:', error)
    } finally {
      this.isAnimating = false
    }
  }
}
