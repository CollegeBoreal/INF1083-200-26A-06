import { Component, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application, View } from '@nativescript/core'

@Component({
  standalone: false,
  selector: 'Browse',
  templateUrl: './browse.component.html',
})
export class BrowseComponent implements OnInit {
  constructor() {
    // Use the component constructor to inject providers.
  }

  ngOnInit(): void {
    // Init your component properties here.
  }

  animating = false

  // Angular infère HTMLElement pour la référence locale #cible du modèle.
  animate(view: HTMLElement): void
  animate(view: View): void
  animate(view: View | HTMLElement): void {
    if (!(view instanceof View)) return
    if (this.animating) return
    this.animating = true
    const duration = 300
    view.animate({ opacity: 0, duration })
      .then(() => view.animate({ opacity: 1, duration }))
      .then(() => view.animate({ translate: { x: 200, y: 200 }, duration }))
      .then(() => view.animate({ translate: { x: 0, y: 0 }, duration }))
      .then(() => view.animate({ scale: { x: 5, y: 5 }, duration }))
      .then(() => view.animate({ scale: { x: 1, y: 1 }, duration }))
      .then(() => view.animate({ rotate: 180, duration }))
      .then(() => view.animate({ rotate: 0, duration }))
      .then(() => console.log('Animation finished'))
      .catch((error) => console.error(error))
      .finally(() => { this.animating = false })
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}

