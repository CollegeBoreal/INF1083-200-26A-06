import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'

import { BrowseComponent } from './browse.component'
import { AssistantComponent } from '../assistant/assistant.component'
import { RechercheComponent } from './recherche/recherche.component'
import { OffresComponent } from './offres/offres.component'

const routes: Routes = [
  { path: 'default', component: BrowseComponent },
  { path: 'assistant', component: AssistantComponent },
  { path: 'recherche', component: RechercheComponent },
  { path: 'offres', component: OffresComponent },
]

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule],
})
export class BrowseRoutingModule {}
