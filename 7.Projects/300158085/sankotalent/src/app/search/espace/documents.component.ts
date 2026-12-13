import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs, ImageSource, path } from '@nativescript/core'
import { isAvailable, requestPermissions, takePicture } from '@nativescript/camera'
import { create, ImagePickerMediaType } from '@nativescript/imagepicker'
import { LangueService } from '../../shared/langue.service'
import { DocumentPrive, DocumentsService, DUREE_MAX, TAILLE_MAX, TypeDocument } from '../../shared/documents.service'
import { choisirPdf, compresserVideo, dossierTemporaire, ouvrirFichier, taille } from '../../shared/fichiers'
import { apparaitre } from '../../shared/animations'

interface Brouillon {
  type: TypeDocument
  titre: string
  cheminLocal: string
  mime: string
  taille: number
  duree: number | null
  partage: boolean
  rattachement: string // 'e:<id>' (études) ou 'c:<id>' (certification)
}

// « Mes documents » : CV, diplômes, certifications et vidéo de présentation, dans un espace privé.
// On voit le fichier choisi, on peut recommencer, puis on l'envoie.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'MesDocuments',
  templateUrl: './documents.component.html',
})
export class DocumentsComponent implements OnInit {
  apparaitre = apparaitre
  liste: DocumentPrive[] = []
  etudes: { id: string; libelle: string }[] = []
  certifications: { id: string; libelle: string }[] = []
  brouillon: Brouillon | null = null
  chargement = true
  envoi = false
  preparation = false
  erreur = ''
  message = ''
  readonly types: TypeDocument[] = ['cv', 'video_presentation', 'diplome', 'releve_notes', 'certification', 'portfolio', 'autre']

  constructor(public l: LangueService, private ds: DocumentsService, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const [liste, r] = await Promise.all([this.ds.liste(), this.ds.rattachements()])
      this.zone.run(() => {
        this.liste = liste
        this.etudes = r.etudes
        this.certifications = r.certifications
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t(e?.cle || 'compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  de(type: TypeDocument): DocumentPrive[] {
    return this.liste.filter((d) => d.type === type)
  }

  get autres(): DocumentPrive[] {
    return this.liste.filter((d) => d.type !== 'cv' && d.type !== 'video_presentation')
  }

  icone(d: { mime: string; type: string }): string {
    return d.type === 'video_presentation' ? '' : d.mime === 'application/pdf' ? '' : ''
  }

  taille(octets: number): string {
    return octets > 1048576 ? (octets / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(octets / 1024)) + ' Ko'
  }

  duree(s: number | null): string {
    if (!s) return ''
    return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
  }

  // 1. Choisir le type, puis la source
  async ajouter(type?: TypeDocument): Promise<void> {
    this.message = ''
    this.erreur = ''
    if (!type) {
      const choix = await Dialogs.action({
        title: this.l.t('documents.ajouter'),
        cancelButtonText: this.l.t('examen.annuler'),
        actions: this.types.map((t) => this.l.t('documents.type.' + t)),
      })
      type = this.types.find((t) => this.l.t('documents.type.' + t) === choix)
      if (!type) return
    }
    if (type === 'video_presentation') return this.choisirVideo()
    const sources = type === 'cv' ? ['pdf'] : ['pdf', 'photo', 'galerie']
    let source = 'pdf'
    if (sources.length > 1) {
      const c = await Dialogs.action({
        title: this.l.t('documents.type.' + type),
        cancelButtonText: this.l.t('examen.annuler'),
        actions: sources.map((s) => this.l.t('documents.source.' + s)),
      })
      source = sources.find((s) => this.l.t('documents.source.' + s) === c) || ''
      if (!source) return
    }
    if (source === 'pdf') {
      const f = await choisirPdf()
      if (f) this.preparer(type, f.chemin, f.mime, f.taille, null, f.nom.replace(/\.pdf$/i, ''))
    } else {
      await this.choisirImage(type, source === 'photo')
    }
  }

  private async choisirImage(type: TypeDocument, camera: boolean): Promise<void> {
    try {
      let src: ImageSource
      if (camera) {
        if (!isAvailable()) {
          this.zone.run(() => (this.erreur = this.l.t('camera.absente')))
          return
        }
        await requestPermissions()
        src = await ImageSource.fromAsset(await takePicture({ width: 2000, height: 2000, keepAspectRatio: true, saveToGallery: false }))
      } else {
        const sel: any[] = await create({ mode: 'single', mediaType: ImagePickerMediaType.Image }).present()
        if (!sel?.length) return
        src = await ImageSource.fromAsset(sel[0].asset)
      }
      // Ré-encodé en JPEG : plus léger et sans les métadonnées de l'appareil (lieu, modèle)
      const dest = path.join(dossierTemporaire().path, `${Date.now()}-scan.jpg`)
      src.saveToFile(dest, 'jpg', 80)
      this.preparer(type, dest, 'image/jpeg', taille(dest), null, '')
    } catch {
      // annulé par la personne
    }
  }

  private async choisirVideo(): Promise<void> {
    try {
      const sel: any[] = await create({ mode: 'single', mediaType: ImagePickerMediaType.Video, copyToAppFolder: 'documents' } as any).present()
      if (!sel?.length) return
      const v = sel[0]
      if ((v.duration || 0) > DUREE_MAX) {
        this.zone.run(() => (this.erreur = this.l.t('documents.erreur.duree')))
        return
      }
      this.zone.run(() => (this.preparation = true))
      const chemin = await compresserVideo(v.path)
      const t = taille(chemin) || v.filesize
      this.zone.run(() => {
        this.preparation = false
        if (t > TAILLE_MAX) {
          this.erreur = this.l.t('documents.erreur.taille')
          return
        }
        this.preparer('video_presentation', chemin, chemin.toLowerCase().endsWith('.mov') ? 'video/quicktime' : 'video/mp4', t, v.duration || null, this.l.t('documents.type.video_presentation'))
      })
    } catch {
      this.zone.run(() => (this.preparation = false))
    }
  }

  // 2. Aperçu avant l'envoi : voir le fichier, recommencer ou envoyer
  private preparer(type: TypeDocument, cheminLocal: string, mime: string, octets: number, duree: number | null, titre: string): void {
    this.zone.run(() => {
      if (octets > TAILLE_MAX) {
        this.erreur = this.l.t('documents.erreur.taille')
        return
      }
      this.brouillon = { type, titre: titre || this.l.t('documents.type.' + type), cheminLocal, mime, taille: octets, duree, partage: false, rattachement: '' }
    })
  }

  voirBrouillon(): void {
    if (this.brouillon) ouvrirFichier(this.brouillon.cheminLocal)
  }

  recommencer(): void {
    const t = this.brouillon?.type
    this.brouillon = null
    if (t) this.ajouter(t)
  }

  peutPartager(type: TypeDocument): boolean {
    return type === 'cv' || type === 'video_presentation' || type === 'portfolio'
  }

  async envoyer(): Promise<void> {
    const b = this.brouillon
    if (!b || !b.titre.trim()) return
    this.envoi = true
    this.erreur = ''
    try {
      await this.ds.deposer({
        type: b.type,
        titre: b.titre,
        cheminLocal: b.cheminLocal,
        mime: b.mime,
        taille: b.taille,
        duree: b.duree,
        partage: b.partage,
        educationId: b.rattachement.startsWith('e:') ? b.rattachement.slice(2) : null,
        certificationId: b.rattachement.startsWith('c:') ? b.rattachement.slice(2) : null,
      })
      this.zone.run(() => {
        this.brouillon = null
        this.message = this.l.t('documents.envoye')
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t(e?.cle || 'compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  async ouvrir(d: DocumentPrive): Promise<void> {
    try {
      const chemin = await this.ds.telecharger(d)
      ouvrirFichier(chemin)
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  async basculerPartage(d: DocumentPrive): Promise<void> {
    try {
      await this.ds.changerPartage(d, !d.partage)
      this.zone.run(() => (d.partage = !d.partage))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  async supprimer(d: DocumentPrive): Promise<void> {
    const ok = await Dialogs.confirm({
      message: this.l.t('documents.supprimer.confirmer').replace('{titre}', d.titre),
      okButtonText: this.l.t('documents.supprimer'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok) return
    try {
      await this.ds.supprimer(d)
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }
}
