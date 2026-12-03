import { Component, inject } from '@angular/core';
import { RevisionsService } from '../shared/revisions.service';

@Component({ standalone: false, selector: 'Browse', templateUrl: './browse.component.html' })
export class BrowseComponent {
  carnet = inject(RevisionsService);
  title = '';
  selected = 0;
  message = '';

  add(): void {
    if (!this.title.trim()) { this.message = 'Entre une tâche à réviser.'; return; }
    this.carnet.add(this.title, this.carnet.courses[this.selected]);
    this.title = '';
    this.message = 'Révision enregistrée.';
  }
}
