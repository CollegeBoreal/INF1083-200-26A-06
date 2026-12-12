import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule } from '@nativescript/angular'

import { BrowseRoutingModule } from './browse-routing.module'
import { BrowseComponent } from './browse.component'
import { CanariDetailComponent } from './canari-detail/canari-detail.component'

@NgModule({
  imports: [NativeScriptCommonModule, BrowseRoutingModule],
  declarations: [BrowseComponent, CanariDetailComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class BrowseModule {}
