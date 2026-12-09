import { Component, OnInit } from '@angular/core'

import { TabService } from './shared/tab.service'

@Component({
  standalone: false,
  selector: 'ns-app',
  templateUrl: 'app.component.html',
})
export class AppComponent implements OnInit {
  constructor(public tabs: TabService) {}

  ngOnInit(): void {}
}
