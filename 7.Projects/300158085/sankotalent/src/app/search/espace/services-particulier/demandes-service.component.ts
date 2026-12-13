import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { LangueService } from '../../../shared/langue.service'
import { Cote, DemandeService, montant } from '../../../shared/demandes-service'
import { ServicesParticulierService } from '../../../shared/services-particulier.service'
import { apparaitre } from '../../../shared/animations'

// Mes demandes de service (0058) : « Envoyées » (je suis le client) et « Reçues » (je suis le professionnel)
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'DemandesService',
  templateUrl: './demandes-service.component.html',
})
export class DemandesServiceComponent implements OnInit {
  apparaitre = apparaitre
  cote: Cote = 'client'
  cotes: Cote[] = ['client', 'professionnel']
  liste: DemandeService[] = []
  chargement = true
  erreur = ''

  constructor(public l: LangueService, public sp: ServicesParticulierService, private zone: NgZone, private router: RouterExtensions, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.charger()
  }

  choisir(c: Cote): void {
    if (c === this.cote) return
    this.cote = c
    this.charger()
  }

  async charger(): Promise<void> {
    this.chargement = true
    this.erreur = ''
    try {
      const l = await this.sp.liste(this.cote)
      this.zone.run(() => (this.liste = l))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  nom(d: DemandeService): string {
    return `${d.autre.prenom || ''} ${d.autre.nom || ''}`.trim() || d.autre.numero
  }

  meta(d: DemandeService): string {
    const parts = [d.numero, this.nom(d), d.ville]
    if (d.devis) parts.push(montant(d.devis, this.l.base))
    return parts.join(' · ')
  }

  ouvrir(d: DemandeService): void {
    this.router.navigate(['../demande-service', d.id], { relativeTo: this.route })
  }
}
