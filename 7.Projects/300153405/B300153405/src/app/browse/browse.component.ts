import { Component } from '@angular/core';
import { Observable } from 'rxjs';

import { ApicallService } from '../shared/apicall.service';
import { Canari } from '../shared/canari';

@Component({
  standalone: false,
  selector: 'Browse',
  templateUrl: './browse.component.html',
  styleUrls: ['./browse.component.css'],
})
export class BrowseComponent {
  readonly canaris$: Observable<Canari[]>;

  constructor(private readonly apiService: ApicallService) {
    this.canaris$ = this.apiService.getCanaris();
  }
}
