import { Component, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'

import { Etape, ETAPES } from '../../shared/etapes'
import { TabService } from '../../shared/tab.service'

@Component({
  standalone: false,
  selector: 'Etape',
  templateUrl: './etape.component.html',
})
export class EtapeComponent implements OnInit {
  etape: Etape

  constructor(
    private _route: ActivatedRoute,
    private _routerExtensions: RouterExtensions,
    private tabs: TabService
  ) {}

  ngOnInit(): void {
    const id = +this._route.snapshot.params.id
    this.etape = ETAPES[id]
  }

  onBackTap(): void {
    this._routerExtensions.back()
  }

  voirDestinations(): void {
    this.tabs.index = 1
    this._routerExtensions.back()
  }
}