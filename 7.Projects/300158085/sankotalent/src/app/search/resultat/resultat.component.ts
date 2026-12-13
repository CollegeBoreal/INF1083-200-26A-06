import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { LangueService } from '../../shared/langue.service'

// Page « Résultat », ouverte depuis la liste des examens
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Resultat',
  template: `
    <ActionBar [title]="l.t('resultat.page')"></ActionBar>
    <ScrollView>
      <StackLayout class="ecran"><ResultatExamen [tentative]="id"></ResultatExamen></StackLayout>
    </ScrollView>
  `,
})
export class ResultatComponent {
  id: string

  constructor(public l: LangueService, route: ActivatedRoute) {
    this.id = route.snapshot.params['id']
  }
}
