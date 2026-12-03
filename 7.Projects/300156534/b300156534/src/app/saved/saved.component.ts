import { Component } from '@angular/core'
import { Application } from '@nativescript/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { FavoritesService } from '../shared/favorites.service'
@Component({standalone:false, selector:'Saved', templateUrl:'./saved.component.html'})
export class SavedComponent { constructor(public saved: FavoritesService) {}
 onDrawerButtonTap(): void { (Application.getRootView() as RadSideDrawer).showDrawer() }
}