import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { apparaitre } from '../../shared/animations'
import { NOUVEAUTES, VERSION_APP, marquerNouveautesVues } from '../../shared/version'

// « Nouveautés » : page publique, sans connexion, qui liste les versions de l'application
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'NouveautesPage',
  templateUrl: './nouveautes.component.html',
})
export class NouveautesComponent implements OnInit {
  apparaitre = apparaitre
  versions = NOUVEAUTES
  actuelle = VERSION_APP

  constructor(public l: LangueService) {}

  ngOnInit(): void {
    marquerNouveautesVues()
  }

  // Les langues nationales reprennent le texte français
  points(v: { fr: string[]; en: string[] }): string[] {
    return this.l.base === 'en' ? v.en : v.fr
  }
}
