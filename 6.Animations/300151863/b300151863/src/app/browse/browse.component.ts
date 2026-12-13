import { Component, OnInit, signal } from '@angular/core'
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

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }

  busy = signal(false)
  etat = signal('')
  async animate(view: View) {
    if (this.busy()) return
    this.busy.set(true)
    this.etat.set('Animation en cours')
    try {
      for (const effet of [
        { opacity: 0 }, { opacity: 1 },
        { translate: { x: 200, y: 200 } }, { translate: { x: 0, y: 0 } },
        { scale: { x: 5, y: 5 } }, { scale: { x: 1, y: 1 } },
        { rotate: 180 }, { rotate: 0 }
      ]) {
        await view.animate({ ...effet, duration: 300 })
      }
      this.etat.set('Animation terminée')
    } catch {
      this.etat.set('Animation interrompue')
    } finally {
      this.busy.set(false)
    }
  }
}
