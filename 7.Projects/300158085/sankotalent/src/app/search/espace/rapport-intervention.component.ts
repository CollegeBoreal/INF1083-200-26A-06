import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Dialogs, ImageSource, path } from '@nativescript/core'
import { create, ImagePickerMediaType } from '@nativescript/imagepicker'
import { LangueService } from '../../shared/langue.service'
import { RapportInterventionService } from '../../shared/rapport-intervention.service'
import { cheminPhoto, lirePieces, PHOTOS_MAX, rapportModifiable, TRAVAIL_MAX, validerRapport } from '../../shared/rapport-intervention'
import { dossierTemporaire } from '../../shared/fichiers'

interface Photo {
  chemin: string // chemin dans l'espace « interventions » (photo déjà envoyée), vide pour une nouvelle
  local: string // fichier sur le téléphone (nouvelle photo)
  apercu: string // adresse signée ou fichier local
}

// Rapport d'intervention d'un jalon (0073) : travail effectué, pièces utilisées, photos ; par le professionnel affecté
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'RapportIntervention',
  templateUrl: './rapport-intervention.component.html',
})
export class RapportInterventionComponent implements OnInit {
  readonly TRAVAIL_MAX = TRAVAIL_MAX
  readonly PHOTOS_MAX = PHOTOS_MAX
  mission: string
  jalonId: string
  titreJalon = ''
  modifiable = false
  dejaEnvoye = false
  travail = ''
  pieces: { designation: string; quantite: string }[] = []
  photos: Photo[] = []
  retirees: string[] = []
  chargement = true
  charge = false
  envoi = false
  erreur = ''

  constructor(public l: LangueService, private rs: RapportInterventionService, private zone: NgZone, route: ActivatedRoute, private router: RouterExtensions) {
    this.mission = route.snapshot.params['mission']
    this.jalonId = route.snapshot.params['jalon']
  }

  async ngOnInit(): Promise<void> {
    try {
      const [j, rapports] = await Promise.all([this.rs.jalon(this.jalonId), this.rs.rapports(this.mission)])
      if (!j) throw new Error()
      const r = rapports.find((x) => x.jalon === j.position)
      const apercus = r ? await Promise.all(r.photos.map((p) => this.rs.urlPhoto(p).catch(() => ''))) : []
      this.zone.run(() => {
        this.titreJalon = j.title
        this.modifiable = rapportModifiable(j.status)
        this.dejaEnvoye = !!r
        this.travail = r?.travail || ''
        this.pieces = (r?.pieces || []).map((p) => ({ designation: p.designation, quantite: String(p.quantite) }))
        this.photos = (r?.photos || []).map((c, i) => ({ chemin: c, local: '', apercu: apercus[i] }))
        this.charge = true
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  ajouterPiece(): void {
    this.pieces = [...this.pieces, { designation: '', quantite: '1' }]
  }

  retirerPiece(i: number): void {
    this.pieces = this.pieces.filter((_, k) => k !== i)
  }

  // Photo choisie dans la photothèque, réduite à 1600 px, en JPEG (sans les métadonnées de l'appareil, comme le lieu)
  async ajouterPhoto(): Promise<void> {
    if (this.photos.length >= PHOTOS_MAX) return
    try {
      const sel: any[] = await create({ mode: 'single', mediaType: ImagePickerMediaType.Image }).present()
      if (!sel?.length) return
      const src = await ImageSource.fromAsset(sel[0].asset)
      const reduite = src.width > 1600 || src.height > 1600 ? src.resize(1600) : src
      const dest = path.join(dossierTemporaire().path, `${Date.now()}-intervention.jpg`)
      reduite.saveToFile(dest, 'jpg', 80)
      this.zone.run(() => (this.photos = [...this.photos, { chemin: '', local: dest, apercu: dest }]))
    } catch {
      // annulé par la personne
    }
  }

  retirerPhoto(i: number): void {
    const p = this.photos[i]
    if (p.chemin) this.retirees.push(p.chemin)
    this.photos = this.photos.filter((_, k) => k !== i)
  }

  async envoyer(): Promise<void> {
    const pieces = lirePieces(this.pieces)
    const err = validerRapport(this.travail, pieces, this.photos.length)
    if (err) {
      this.erreur = this.l.t(err)
      return
    }
    this.envoi = true
    this.erreur = ''
    const deposees: string[] = []
    try {
      const t = Date.now()
      const chemins: string[] = []
      for (const [i, p] of this.photos.entries()) {
        if (p.chemin) {
          chemins.push(p.chemin)
          continue
        }
        const c = cheminPhoto(this.mission, t, i)
        await this.rs.deposerPhoto(c, p.local)
        deposees.push(c)
        chemins.push(c)
      }
      await this.rs.envoyer(this.jalonId, this.travail, pieces, chemins)
      // Photos retirées du rapport : effacées de l'espace privé (sans bloquer si l'effacement échoue)
      await Promise.all(this.retirees.map((c) => this.rs.supprimerPhoto(c).catch(() => undefined)))
      await Dialogs.alert({ title: this.l.t('interv.envoye'), message: this.l.t('interv.envoye.texte'), okButtonText: 'OK' })
      this.router.back()
    } catch (e: any) {
      await Promise.all(deposees.map((c) => this.rs.supprimerPhoto(c).catch(() => undefined)))
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }
}
