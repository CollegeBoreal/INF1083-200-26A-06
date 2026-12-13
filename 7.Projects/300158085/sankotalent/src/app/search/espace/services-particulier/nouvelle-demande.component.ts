import { ChangeDetectionStrategy, Component, NgZone } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { ImageSource, path } from '@nativescript/core'
import { create, ImagePickerMediaType } from '@nativescript/imagepicker'
import { LangueService } from '../../../shared/langue.service'
import { CompteService } from '../../../shared/compte.service'
import { PHOTOS_MAX, URGENCES, Urgence, validerDemande } from '../../../shared/demandes-service'
import { ServicesParticulierService } from '../../../shared/services-particulier.service'
import { dossierTemporaire } from '../../../shared/fichiers'

// Demander un service à un professionnel, depuis sa fiche (0058).
// L'adresse n'est montrée au professionnel qu'après la réservation ; la ville, dès le début.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'NouvelleDemande',
  templateUrl: './nouvelle-demande.component.html',
})
export class NouvelleDemandeComponent {
  talent = ''
  nom = ''
  titre = ''
  description = ''
  ville = ''
  adresse = ''
  urgence: Urgence = 'normale'
  urgences = URGENCES
  devis = true
  creneau = ''
  photos: string[] = []
  photosMax = PHOTOS_MAX
  envoi = false
  erreur = ''

  constructor(public l: LangueService, cs: CompteService, private sp: ServicesParticulierService, private zone: NgZone, private router: RouterExtensions, private route: ActivatedRoute) {
    this.talent = route.snapshot.params['talent'] || ''
    this.nom = route.snapshot.queryParams['nom'] || ''
    this.ville = cs.compte?.ville || ''
  }

  // Photos du problème : réduites à 1600 px et ré-encodées en JPEG (sans le lieu ni le modèle de l'appareil)
  async ajouterPhotos(): Promise<void> {
    try {
      const sel: any[] = await create({ mode: 'multiple', maximumNumberOfSelection: PHOTOS_MAX - this.photos.length, mediaType: ImagePickerMediaType.Image } as any).present()
      const nouvelles: string[] = []
      for (const [i, s] of (sel || []).slice(0, PHOTOS_MAX - this.photos.length).entries()) {
        const src = await ImageSource.fromAsset(s.asset)
        const r = src.width > 1600 || src.height > 1600 ? src.resize(1600) : src
        const dest = path.join(dossierTemporaire().path, `${Date.now()}-${i}-demande.jpg`)
        r.saveToFile(dest, 'jpg', 80)
        nouvelles.push(dest)
      }
      this.zone.run(() => (this.photos = [...this.photos, ...nouvelles]))
    } catch {
      // annulé par la personne
    }
  }

  retirerPhoto(i: number): void {
    this.photos = this.photos.filter((_, k) => k !== i)
  }

  async envoyer(): Promise<void> {
    this.envoi = true
    this.erreur = ''
    try {
      const d = validerDemande({ titre: this.titre, description: this.description, ville: this.ville, adresse: this.adresse, urgence: this.urgence, devis: this.devis, creneau: this.creneau })
      const r = await this.sp.creer(this.talent, d, this.photos)
      this.zone.run(() => this.router.navigate(['../../demande-service', r.id], { relativeTo: this.route, replaceUrl: true }))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || (e?.message ? this.l.t(e.message) : '') || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }
}
