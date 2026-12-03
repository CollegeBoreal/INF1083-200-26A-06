import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'

import { FormationsComponent } from './formations.component'
import { FormationDetailComponent } from './formation-detail/formation-detail.component'
import { FormateurComponent } from './formateur/formateur.component'
import { PaiementComponent } from './paiement/paiement.component'

const routes: Routes = [
  { path: 'default', component: FormationsComponent },
  { path: 'formation/:id', component: FormationDetailComponent },
  { path: 'formateur', component: FormateurComponent },
  { path: 'paiement/:id', component: PaiementComponent },
]

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule],
})
export class FormationsRoutingModule {}
