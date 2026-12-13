import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { DocumentPrive, DocumentsService } from '../../shared/documents.service'
import { ouvrirFichier } from '../../shared/fichiers'
import { documentJoignable, LONGUEUR_MAX, MOTIFS_SIGNALEMENT, texteEnvoyable } from '../../shared/messagerie'
import { formatDateHeure } from '../../shared/formats'

// Messagerie d'une mission (migration 0054) : professionnel affecté et entreprise cliente.
// L'administration ne lit le fil qu'en cas de litige. Tout passe par les fonctions du serveur
// (mission_thread, send_mission_message, mark_mission_messages_read, report_mission_message).
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Messages',
  templateUrl: './messages.component.html',
})
export class MessagesComponent implements OnInit {
  demande = ''
  fil: any = null
  texte = ''
  piece: DocumentPrive | null = null
  chargement = true
  envoi = false
  erreur = ''
  longueurMax = LONGUEUR_MAX

  constructor(
    private route: ActivatedRoute,
    public l: LangueService,
    private cs: CompteService,
    private ds: DocumentsService,
    private zone: NgZone,
  ) {}

  ngOnInit(): Promise<void> {
    this.demande = this.route.snapshot.params['demande']
    return this.charger()
  }

  async charger(): Promise<void> {
    try {
      const fil = await this.cs.rpc('mission_thread', { p_request: this.demande })
      this.zone.run(() => {
        this.fil = fil
        this.erreur = ''
      })
      // Ouvrir le fil vaut lecture (sauf pour l'administration, qui n'est pas participante)
      if (fil && fil.moi !== 'administration' && fil.non_lus > 0) {
        await this.cs.rpc('mark_mission_messages_read', { p_request: this.demande }).catch(() => undefined)
      }
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  get peutEnvoyer(): boolean {
    return !!this.fil?.peut_ecrire && !this.envoi && texteEnvoyable(this.texte)
  }

  auteur(m: any): string {
    return m.moi ? this.l.t('msg.moi') : m.auteur + ' · ' + this.l.t(m.cote === 'professionnel' ? 'msg.professionnel' : 'msg.entreprise')
  }

  date(iso: string): string {
    return formatDateHeure(new Date(iso), this.l.base, 'court')
  }

  async envoyer(): Promise<void> {
    if (!this.peutEnvoyer) return
    this.envoi = true
    try {
      await this.cs.rpc('send_mission_message', { p_request: this.demande, p_contenu: this.texte.trim(), p_document: this.piece?.id ?? null })
      this.zone.run(() => {
        this.texte = ''
        this.piece = null
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  // Joindre un de MES documents déjà déposés (PDF, JPEG ou PNG) : aucun nouveau téléversement
  async joindre(): Promise<void> {
    try {
      const docs = (await this.ds.liste()).filter((d) => documentJoignable(d))
      if (!docs.length) {
        await Dialogs.alert({ message: this.l.t('msg.aucunDocument'), okButtonText: 'OK' })
        return
      }
      const choix = await Dialogs.action({
        title: this.l.t('msg.joindre'),
        cancelButtonText: this.l.t('examen.annuler'),
        actions: docs.map((d) => d.titre),
      })
      const d = docs.find((x) => x.titre === choix)
      if (d) this.zone.run(() => (this.piece = d))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  retirerPiece(): void {
    this.piece = null
  }

  async ouvrirPiece(m: any): Promise<void> {
    try {
      const chemin = await this.ds.telecharger({ chemin: m.piece_jointe.chemin } as DocumentPrive)
      ouvrirFichier(chemin)
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  async signaler(m: any): Promise<void> {
    if (m.moi || m.masque || this.fil?.moi === 'administration') return
    const libelles = MOTIFS_SIGNALEMENT.map((x) => this.l.t('msg.motif.' + x))
    const choix = await Dialogs.action({
      title: this.l.t('msg.signaler'),
      message: this.l.t('msg.signaler.aide'),
      cancelButtonText: this.l.t('examen.annuler'),
      actions: libelles,
    })
    const i = libelles.indexOf(choix)
    if (i < 0) return
    try {
      await this.cs.rpc('report_mission_message', { p_message: m.id, p_motif: MOTIFS_SIGNALEMENT[i], p_explication: null })
      await Dialogs.alert({ message: this.l.t('msg.signale'), okButtonText: 'OK' })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }
}
