import { Component, inject } from '@angular/core';
import { RevisionsService } from '../shared/revisions.service';

@Component({ standalone: false, selector: 'Search', templateUrl: './search.component.html' })
export class SearchComponent {
  carnet = inject(RevisionsService);
}
