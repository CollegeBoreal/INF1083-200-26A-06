import { Component, OnInit } from '@angular/core'

import { DataService, DataItem } from '../shared/data.service'
import { TabService } from '../shared/tab.service'

@Component({
  standalone: false,
  selector: 'Home',
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  items: Array<DataItem>

  constructor(private _itemService: DataService, private tabs: TabService) {}

  ngOnInit(): void {
    this.items = this._itemService.getItems()
  }

  goDestinations(): void {
    this.tabs.index = 1
  }
}