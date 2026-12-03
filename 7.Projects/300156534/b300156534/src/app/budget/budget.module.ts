import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule } from '@nativescript/angular'

import { BudgetRoutingModule } from './budget-routing.module'
import { BudgetComponent } from './budget.component'

@NgModule({
  imports: [NativeScriptCommonModule, BudgetRoutingModule],
  declarations: [BudgetComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class BudgetModule {}
