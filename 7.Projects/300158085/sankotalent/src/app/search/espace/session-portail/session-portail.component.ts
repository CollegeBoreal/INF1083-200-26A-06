import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Dialogs, Utils } from '@nativescript/core'
import { LangueService } from '../../../shared/langue.service'
import { apparaitre, pulser } from '../../../shared/animations'
import { ouvrirFichier } from '../../../shared/fichiers'
import { etatDevoir, lienValide, ONGLETS_PORTAIL, OngletPortail, PortailService, TYPES_DEVOIR } from '../../../shared/portail.service'
import { formatDate } from '../../../shared/formats'

// Détail d'une session dans le portail de l'apprenant (section 52, migration 0053) :
// onglets Modules / Devoirs / Annonces / Absences. Le formateur de la session voit les mêmes onglets
// avec la gestion (ajout de module, devoir, correction, annonce, cours annulé ou déplacé, décision sur
// les justifications). Le serveur décide du rôle (portail_session) et refuse ce qui n'est pas permis.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'SessionPortail',
  templateUrl: './session-portail.component.html',
})
export class SessionPortailComponent implements OnInit {
  apparaitre = apparaitre
  onglets = ONGLETS_PORTAIL
  onglet: OngletPortail = 'modules'
  p: any = null
  chargement = true
  erreur = ''
  info = ''
  private id = ''

  constructor(public l: LangueService, private ps: PortailService, private zone: NgZone, route: ActivatedRoute) {
    this.id = route.snapshot.params['id']
  }

  async ngOnInit(): Promise<void> {
    await this.charger()
  }

  get formateur(): boolean {
    return this.p?.role === 'formateur'
  }

  get titre(): string {
    return this.p ? (this.l.base === 'en' ? this.p.session.titre_en : this.p.session.titre_fr) : this.l.t('classe.titre')
  }

  private async charger(): Promise<void> {
    try {
      const p = await this.ps.portail(this.id)
      this.zone.run(() => ((this.p = p), (this.erreur = '')))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // Exécute une action du serveur, affiche le résultat et recharge le portail
  private async agir(action: () => Promise<any>, succes: string): Promise<void> {
    try {
      await action()
      this.zone.run(() => (this.info = this.l.t(succes)))
      await this.charger()
    } catch (e: any) {
      const message = e?.message === 'lien' ? this.l.t('classe.lienInvalide') : e?.detail || this.l.t('compte.erreur.reseau')
      await Dialogs.alert({ message, okButtonText: 'OK' })
    }
  }

  choisir(args: any, o: OngletPortail): void {
    pulser(args.object)
    this.onglet = o
    this.info = ''
  }

  etat(d: any): string {
    return etatDevoir(d, Date.now())
  }

  date(iso: string): string {
    return iso ? formatDate(new Date(iso.length === 10 ? iso + 'T12:00:00' : iso), this.l.base, 'court') : ''
  }

  note(n: any, max: any): string {
    return `${Number(n)} / ${Number(max)}`
  }

  ouvrirLien(lien: string): void {
    if (lienValide(lien)) Utils.openUrl(lien)
  }

  async ouvrirFichier(chemin: string): Promise<void> {
    try {
      ouvrirFichier(await this.ps.telecharger(chemin))
    } catch (e: any) {
      await Dialogs.alert({ message: e?.detail || this.l.t('compte.erreur.reseau'), okButtonText: 'OK' })
    }
  }

  // Petite saisie de texte ; null si annulé
  private async saisir(titre: string, message = '', defaut = ''): Promise<string | null> {
    const r = await Dialogs.prompt({ title: this.l.t(titre), message: message ? this.l.t(message) : '', okButtonText: 'OK', cancelButtonText: this.l.t('examen.annuler'), defaultText: defaut })
    return r.result ? (r.text || '').trim() : null
  }

  private dateValide(d: string | null): boolean {
    return !!d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d))
  }

  // ---- Apprenant ----
  async rendre(d: any): Promise<void> {
    const mode = await Dialogs.action({
      title: d.titre,
      cancelButtonText: this.l.t('examen.annuler'),
      actions: [this.l.t('classe.rendre.texte'), this.l.t('classe.rendre.lien'), this.l.t('classe.rendre.fichier')],
    })
    if (mode === this.l.t('classe.rendre.texte')) {
      const t = await this.saisir('classe.rendre.texte', '', d.mon_rendu?.texte || '')
      if (t) await this.agir(() => this.ps.rendre(d.id, t, null, null), 'classe.rendu.ok')
    } else if (mode === this.l.t('classe.rendre.lien')) {
      const lien = await this.saisir('classe.rendre.lien', 'classe.lienAide', 'https://')
      if (lien) await this.agir(() => this.ps.rendre(d.id, null, lien, null), 'classe.rendu.ok')
    } else if (mode === this.l.t('classe.rendre.fichier')) {
      await this.agir(async () => {
        const chemin = await this.ps.deposerPdf()
        if (!chemin) throw { detail: this.l.t('classe.fichierAnnule') }
        return this.ps.rendre(d.id, null, null, chemin)
      }, 'classe.rendu.ok')
    }
  }

  async justifier(j: any): Promise<void> {
    const motif = await this.saisir('classe.justifier', 'classe.justifier.aide')
    if (!motif) return
    if (motif.length < 5) return void (await Dialogs.alert({ message: this.l.t('classe.motifCourt'), okButtonText: 'OK' }))
    const piece = await Dialogs.confirm({ message: this.l.t('classe.justifier.piece'), okButtonText: this.l.t('avis.oui'), cancelButtonText: this.l.t('avis.non') })
    await this.agir(async () => this.ps.justifier(this.id, j.date, motif, piece ? await this.ps.deposerPdf() : null), 'classe.justifier.ok')
  }

  // ---- Formateur ----
  async ajouterModule(): Promise<void> {
    const titre = await this.saisir('classe.module.titre')
    if (!titre) return
    const description = await this.saisir('classe.module.description')
    const lien = await this.saisir('classe.module.lien', 'classe.lienAide', 'https://')
    await this.agir(() => this.ps.ajouterModule(this.id, titre, description || '', lien && lien !== 'https://' ? lien : ''), 'classe.module.ok')
  }

  async creerDevoir(): Promise<void> {
    const titre = await this.saisir('classe.devoir.titre')
    if (!titre) return
    const type = await Dialogs.action({ title: this.l.t('classe.devoir.type'), cancelButtonText: this.l.t('examen.annuler'), actions: TYPES_DEVOIR.map((x) => this.l.t('classe.type.' + x)) })
    const cle = TYPES_DEVOIR.find((x) => this.l.t('classe.type.' + x) === type)
    if (!cle) return
    const consignes = await this.saisir('classe.devoir.consignes')
    const echeance = await this.saisir('classe.devoir.echeance', 'classe.dateAide')
    if (!this.dateValide(echeance)) return void (await Dialogs.alert({ message: this.l.t('classe.dateInvalide'), okButtonText: 'OK' }))
    const noteMax = Number(await this.saisir('classe.devoir.noteMax', '', '20'))
    if (!(noteMax > 0)) return
    await this.agir(() => this.ps.creerDevoir(this.id, titre, consignes || '', cle, new Date(echeance + 'T23:59:00'), noteMax), 'classe.devoir.ok')
  }

  async corriger(d: any, r: any): Promise<void> {
    const n = await this.saisir('classe.corriger', '', r.note != null ? String(r.note) : '')
    if (n === null) return
    const note = Number(n.replace(',', '.'))
    if (!(note >= 0 && note <= Number(d.note_max))) return void (await Dialogs.alert({ message: this.l.t('classe.noteInvalide').replace('{max}', String(Number(d.note_max))), okButtonText: 'OK' }))
    const commentaire = await this.saisir('classe.commentaire', '', r.commentaire || '')
    await this.agir(() => this.ps.corriger(r.id, note, commentaire || ''), 'classe.corrige.ok')
  }

  async publierAnnonce(): Promise<void> {
    const titre = await this.saisir('classe.annonce.titre')
    if (!titre) return
    const corps = await this.saisir('classe.annonce.corps')
    if (corps) await this.agir(() => this.ps.publierAnnonce(this.id, titre, corps), 'classe.annonce.ok')
  }

  async changerCours(): Promise<void> {
    const choix = await Dialogs.action({ title: this.l.t('classe.changement'), cancelButtonText: this.l.t('examen.annuler'), actions: [this.l.t('classe.annule'), this.l.t('classe.deplace')] })
    if (!choix) return
    const type = choix === this.l.t('classe.annule') ? 'annule' : choix === this.l.t('classe.deplace') ? 'deplace' : null
    if (!type) return
    const date = await this.saisir('classe.changement.date', 'classe.dateAide')
    if (!this.dateValide(date)) return void (await Dialogs.alert({ message: this.l.t('classe.dateInvalide'), okButtonText: 'OK' }))
    let nouvelle: string | null = null
    let lieu: string | null = null
    if (type === 'deplace') {
      nouvelle = await this.saisir('classe.changement.nouvelle', 'classe.dateAide')
      if (nouvelle && !this.dateValide(nouvelle)) return void (await Dialogs.alert({ message: this.l.t('classe.dateInvalide'), okButtonText: 'OK' }))
      lieu = (await this.saisir('classe.changement.lieu')) || null
    }
    const motif = await this.saisir('classe.changement.motif')
    if (motif) await this.agir(() => this.ps.signalerChangement(this.id, date, type, motif, nouvelle || null, lieu), 'classe.changement.ok')
  }

  async decider(j: any, acceptee: boolean): Promise<void> {
    const motif = acceptee ? '' : await this.saisir('classe.refusMotif')
    if (!acceptee && !motif) return
    await this.agir(() => this.ps.decider(j.id, acceptee, motif || ''), 'classe.decision.ok')
  }
}
