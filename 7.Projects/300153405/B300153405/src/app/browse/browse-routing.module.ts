import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'

import { BrowseComponent } from './browse.component'
import { CanariDetailComponent } from './canari-detail/canari-detail.component'

const routes: Routes = [
  { path: 'default', component: BrowseComponent },
  { path: 'canari/:id', component: CanariDetailComponent },
]

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule],
})
export class BrowseRoutingModule {}
