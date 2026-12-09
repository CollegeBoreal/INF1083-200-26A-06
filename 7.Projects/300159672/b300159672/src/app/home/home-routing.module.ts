import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'

import { HomeComponent } from './home.component'
import { ItemDetailComponent } from './item-detail/item-detail.component'
import { EtapeComponent } from './etape/etape.component'

const routes: Routes = [
  { path: 'default', component: HomeComponent },
  { path: 'item/:id', component: ItemDetailComponent },
  { path: 'etape/:id', component: EtapeComponent },
]

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule],
})
export class HomeRoutingModule {}