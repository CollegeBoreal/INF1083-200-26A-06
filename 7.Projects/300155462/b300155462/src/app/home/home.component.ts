import { Component, inject } from '@angular/core';
import { RevisionsService } from '../shared/revisions.service';

@Component({ standalone: false, selector: 'Home', templateUrl: './home.component.html' })
export class HomeComponent {
  carnet = inject(RevisionsService);
}
