import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule } from '@nativescript/angular'

import { BrowseRoutingModule } from './browse-routing.module'
import { BrowseComponent } from './browse.component'
import { RechercheComponent } from './recherche/recherche.component'
import { AssistantModule } from '../assistant/assistant.module'

@NgModule({
  imports: [NativeScriptCommonModule, BrowseRoutingModule, AssistantModule],
  declarations: [BrowseComponent, RechercheComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class BrowseModule {}
