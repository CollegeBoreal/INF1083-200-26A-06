import { Component, NgZone, OnInit, ViewChild, ElementRef } from '@angular/core'
import { RouterExtensions } from '@nativescript/angular'
import { ScrollView } from '@nativescript/core'
import { LangueService } from '../shared/langue.service'
import { AssistantService, Bulle } from '../shared/assistant.service'
import { NavigationService } from '../shared/navigation.service'
import { apparaitre, pulser } from '../shared/animations'

@Component({
  standalone: false,
  selector: 'Assistant',
  templateUrl: './assistant.component.html',
})
export class AssistantComponent implements OnInit {
  @ViewChild('defilement', { static: false }) defilement: ElementRef<ScrollView>
  apparaitre = apparaitre
  saisie = ''
  ecrit = false

  constructor(
    public l: LangueService,
    public sanko: AssistantService,
    private nav: NavigationService,
    private router: RouterExtensions,
    private zone: NgZone,
  ) {}

  ngOnInit(): void {
    this.sanko.ouvrir()
  }

  async envoyer(texte?: string): Promise<void> {
    const t = (texte ?? this.saisie).trim()
    if (!t || this.ecrit) return
    this.saisie = ''
    this.ecrit = true
    this.descendre()
    await this.sanko.envoyer(t)
    this.zone.run(() => (this.ecrit = false))
    this.descendre()
  }

  suggestion(args: any, cle: string): void {
    pulser(args.object)
    this.envoyer(this.l.t(cle))
  }

  // Bouton d'action sous une réponse : ouvre l'écran concerné
  agir(args: any, b: Bulle): void {
    pulser(args.object)
    if (b.action === 'formations') return void (this.nav.onglet = 2)
    if (b.action === 'profil') return void (this.nav.onglet = 3)
    // Tickets et examens se trouvent dans l'onglet Mon profil
    this.nav.onglet = 3
    const page = b.action === 'ticket' ? 'assistance' : 'examens'
    // Navigation dans l'onglet Mon profil seulement : les autres onglets gardent leur écran
    setTimeout(() => this.router.navigate([{ outlets: { searchTab: ['search', page] } }]), 250)
  }

  libelleAction(b: Bulle): string {
    return this.l.t('sanko.a.' + b.action)
  }

  recommencer(args: any): void {
    pulser(args.object)
    this.sanko.recommencer()
  }

  private descendre(): void {
    setTimeout(() => {
      const sv = this.defilement?.nativeElement
      if (sv) sv.scrollToVerticalOffset(sv.scrollableHeight, true)
    }, 80)
  }
}
