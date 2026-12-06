import { Component } from '@angular/core'
import { Application } from '@nativescript/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
@Component({standalone:false, selector:'Budget', templateUrl:'./budget.component.html'})
export class BudgetComponent { days = '5'; daily = '120'; transport = '400'; get total(): string { const n = [this.days,this.daily,this.transport].map(Number); return n.every(x => Number.isFinite(x) && x >= 0) && n[0] > 0 ? (n[0]*n[1]+n[2]).toFixed(2)+' CAD' : 'Valeurs invalides' }
 onDrawerButtonTap(): void { (Application.getRootView() as RadSideDrawer).showDrawer() }
}