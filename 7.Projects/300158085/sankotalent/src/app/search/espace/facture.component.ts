import { ChangeDetectionStrategy, Component, ElementRef, NgZone, OnInit, ViewChild } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { FacturesService } from '../../shared/factures.service'
import { Facture, montantFacture, peutDemanderAnnulation, RAISON_MAX, statutFacture, validerRaison } from '../../shared/factures'
import { zoomer } from '../../shared/animations'
import { formatDate } from '../../shared/formats'
import { exporterPdf, nomPdf } from '../../shared/pdf'

// Une facture (0069). Le document est écrit dans la langue de l'entreprise cliente (f.langue) ;
// le reste de l'écran suit la langue de l'app.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Facture',
  templateUrl: './facture.component.html',
})
export class FactureComponent implements OnInit {
  zoomer = zoomer
  RAISON_MAX = RAISON_MAX
  numero = ''
  f: Facture = null
  erreur = ''
  raison = ''
  erreurRaison = ''
  envoi = false
  @ViewChild('papier') papier: ElementRef

  constructor(public l: LangueService, private fs: FacturesService, route: ActivatedRoute, private zone: NgZone) {
    this.numero = route.snapshot.params['numero']
  }

  async ngOnInit(): Promise<void> {
    await this.charger()
  }

  private async charger(): Promise<void> {
    try {
      const f = await this.fs.facture(this.numero)
      this.zone.run(() => (this.f = f))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t(e?.cle || 'compte.erreur.reseau')))
    }
  }

  // Textes du document, dans la langue de la facture
  d(cle: string): string {
    return this.l.tl(cle, this.f.langue)
  }

  montant(n: number): string {
    return montantFacture(n, this.f.devise, this.f.langue)
  }

  date(iso: string): string {
    return formatDate(new Date(iso), this.f.langue, 'long')
  }

  // Valeur légale du vendeur ou du client ; vide tant que l'administration ne l'a pas saisie
  valeur(v: string | null | undefined): string {
    return v || '—'
  }

  get statut(): string {
    return statutFacture(this.f)
  }

  get peutDemander(): boolean {
    return peutDemanderAnnulation(this.f)
  }

  // PDF de la facture telle qu'elle est affichée, sur pages A4 (iOS : feuille de partage, dont
  // « Enregistrer dans Fichiers » ; Android : dossier Téléchargements)
  async telechargerPdf(): Promise<void> {
    if (!this.f || !this.papier) return
    try {
      const nom = exporterPdf(this.papier.nativeElement, nomPdf(this.f.numero, this.f.langue))
      if (!this.papier.nativeElement.ios) await Dialogs.alert({ title: this.l.t('factures.pdf.enregistre'), message: nom, okButtonText: 'OK' })
    } catch (e: any) {
      await Dialogs.alert({ title: this.l.t(e?.message === 'android-ancien' ? 'factures.pdf.androidAncien' : 'factures.pdf.erreur'), okButtonText: 'OK' })
    }
  }

  async demanderAnnulation(): Promise<void> {
    const err = validerRaison(this.raison)
    this.erreurRaison = err ? this.l.t(err) : ''
    if (err || this.envoi) return
    this.envoi = true
    try {
      await this.fs.demanderAnnulation(this.f.numero, this.raison)
      await Dialogs.alert({ title: this.l.t('factures.demandeEnvoyee'), message: this.l.t('factures.demandeEnvoyee.texte'), okButtonText: 'OK' })
      this.zone.run(() => (this.raison = ''))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreurRaison = e?.detail || this.l.t(e?.cle || 'compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }
}
