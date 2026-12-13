import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../../shared/langue.service'
import { Action, Cote, DEVISES, DemandeService, actions, lireDateHeure, montant, validerReponse } from '../../../shared/demandes-service'
import { ServicesParticulierService } from '../../../shared/services-particulier.service'
import { HorsLigneService } from '../../../shared/hors-ligne.service'
import { CompteService } from '../../../shared/compte.service'
import { borner, cleNote, NOTE_MAX } from '../../../shared/notes-intervention'
import { formatDateHeure } from '../../../shared/formats'

// Une demande de service (0058) : détails, réponse ou devis du professionnel, réservation par le client,
// fin de l'intervention, annulation. Le paiement du devis est une SIMULATION clairement annoncée.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'DemandeService',
  templateUrl: './demande-service.component.html',
})
export class DemandeServiceComponent implements OnInit {
  id = ''
  d: DemandeService | null = null
  cote: Cote = 'client'
  actions: Action[] = []
  photos: string[] = []
  chargement = true
  envoi = false
  erreur = ''
  message = ''
  paye = false

  // Réponse du professionnel
  reponse = false
  devises = DEVISES
  montantSaisi = ''
  devise = 'USD'
  note = ''
  creneau = ''

  // Notes privées sur ce téléphone (jamais envoyées), gardées à chaque frappe, même sans réseau
  mesNotes = ''
  noteMax = NOTE_MAX
  private cleNote = ''

  constructor(public l: LangueService, public sp: ServicesParticulierService, private zone: NgZone, private hl: HorsLigneService,
    cs: CompteService, route: ActivatedRoute) {
    this.id = route.snapshot.params['id'] || ''
    this.cleNote = cleNote(cs.monId, this.id)
    this.mesNotes = this.hl.lireBrouillon<string>(this.cleNote)?.valeur || ''
  }

  changerNote(texte: string): void {
    this.mesNotes = borner(texte)
    if (this.mesNotes.trim()) this.hl.garderBrouillon(this.cleNote, borner(texte))
    else this.hl.effacerBrouillon(this.cleNote)
  }

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    this.chargement = true
    try {
      const r = await this.sp.une(this.id)
      if (!r) throw { detail: this.l.t('srv.introuvable') }
      // Hors ligne (copie), les photos (adresses signées) ne sont pas chargées
      const photos = this.sp.copieDu ? [] : await this.sp.photos(r.d.photos || [])
      this.zone.run(() => {
        this.d = r.d
        this.cote = r.cote
        // Copie hors ligne : aucune action (elles demandent le serveur)
        this.actions = this.sp.copieDu ? [] : actions(r.d, r.cote)
        this.photos = photos
        this.paye = this.sp.paiementSimule(r.d.id)
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  peut(a: Action): boolean {
    return this.actions.includes(a)
  }

  get nom(): string {
    if (!this.d) return ''
    return `${this.d.autre.prenom || ''} ${this.d.autre.nom || ''}`.trim() || this.d.autre.numero
  }

  get prix(): string {
    return this.d ? montant(this.d.devis, this.l.base) : ''
  }

  date(iso: string | null): string {
    if (!iso) return ''
    return formatDateHeure(new Date(iso), this.l.base, 'court')
  }

  private texteErreur(e: any): string {
    return e?.detail || (e?.message ? this.l.t(e.message) : '') || this.l.t('compte.erreur.reseau')
  }

  private async executer(f: () => Promise<unknown>, message: string): Promise<void> {
    this.envoi = true
    this.erreur = ''
    this.message = ''
    try {
      await f()
      this.zone.run(() => {
        this.reponse = false
        this.message = this.l.t(message)
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = this.texteErreur(e)))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  repondre(accepter: boolean): Promise<void> {
    if (!this.d) return Promise.resolve()
    const d = this.d
    return this.executer(async () => {
      const r = validerReponse(accepter, d.devis_demande, this.montantSaisi, this.devise, this.note, this.creneau)
      await this.sp.repondre(d.id, r)
    }, accepter ? (d.devis_demande ? 'srv.ok.devis' : 'srv.ok.acceptee') : 'srv.ok.refusee')
  }

  // Le client choisit le rendez-vous (proposé par le professionnel s'il y en a un), dans les 180 jours
  async reserver(): Promise<void> {
    if (!this.d) return
    const propose = this.d.creneau_propose || this.d.creneau_souhaite
    const r = await Dialogs.prompt({
      title: this.l.t('srv.reserver'),
      message: this.l.t('srv.reserver.texte'),
      defaultText: propose ? this.saisieDate(propose) : '',
      okButtonText: this.l.t('srv.reserver'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!r.result) return
    const d = this.d
    await this.executer(() => this.sp.reserver(d.id, lireDateHeure(r.text, new Date(), 180)), 'srv.ok.reservee')
  }

  async terminer(): Promise<void> {
    if (!this.d) return
    const ok = await Dialogs.confirm({ message: this.l.t('srv.terminer.confirmer'), okButtonText: this.l.t('srv.terminer'), cancelButtonText: this.l.t('examen.annuler') })
    if (!ok) return
    const d = this.d
    await this.executer(() => this.sp.terminer(d.id), 'srv.ok.terminee')
  }

  // Le professionnel doit donner une raison au client ; pour le client, elle est facultative
  async annuler(): Promise<void> {
    if (!this.d) return
    const r = await Dialogs.prompt({
      title: this.l.t('srv.annuler'),
      message: this.l.t(this.cote === 'professionnel' ? 'srv.annuler.raisonPro' : 'srv.annuler.raisonClient'),
      okButtonText: this.l.t('srv.annuler'),
      cancelButtonText: this.l.t('srv.garder'),
    })
    if (!r.result) return
    const raison = (r.text || '').trim().slice(0, 500) || null
    if (this.cote === 'professionnel' && !raison) {
      this.erreur = this.l.t('srv.annuler.raisonRequise')
      return
    }
    const d = this.d
    await this.executer(() => this.sp.annuler(d.id, raison), 'srv.ok.annulee')
  }

  // SIMULATION (règle 18) : aucun argent n'est versé
  async payerSimulation(): Promise<void> {
    if (!this.d) return
    const ok = await Dialogs.confirm({
      title: this.l.t('srv.simulation.titre'),
      message: this.l.t('srv.simulation.confirmer').replace('{m}', this.prix),
      okButtonText: this.l.t('srv.simulation.payer'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok) return
    this.sp.simulerPaiement(this.d.id)
    this.paye = true
  }

  // ISO → « AAAA-MM-JJ HH:MM » à l'heure du téléphone
  private saisieDate(iso: string): string {
    const d = new Date(iso)
    const z = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`
  }
}
