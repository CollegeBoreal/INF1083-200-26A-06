import { ChangeDetectionStrategy, Component, NgZone } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { lireHistorique, normaliserNumero, NOTE_MAX, numeroValide, Revocation, validerNote } from '../../shared/admin-badges'
import { MOTIFS_REVOCATION, cleMotif, jourBadge } from '../../shared/etat-badge'

// Administration des badges (décision de Kevin « Site et app », 13 déc. 2026 ; serveur 0066).
// Retirer ou rétablir un badge par son numéro public ST-BDG-… ; raison obligatoire ; historique.
// Le serveur refuse tout appel d'un compte qui n'est pas administrateur.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'AdminBadges',
  templateUrl: './admin-badges.component.html',
})
export class AdminBadgesComponent {
  NOTE_MAX = NOTE_MAX
  motifs = MOTIFS_REVOCATION
  cleMotif = cleMotif
  jour = jourBadge
  numero = ''
  recherche = false
  erreur = ''
  // Badge attribué (badge_awards) ou null s'il est retiré ou inconnu
  badge: { nom: string; obtenuLe: string; expireLe: string | null } | null = null
  historique: Revocation[] = []
  cherche = ''
  motif = MOTIFS_REVOCATION[0]
  note = ''
  erreurNote = ''
  envoi = false

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone) {}

  get revocationActive(): Revocation | null {
    return this.historique.find((r) => r.active) || null
  }

  async chercher(): Promise<void> {
    const n = normaliserNumero(this.numero)
    this.erreur = ''
    if (!numeroValide(n)) {
      this.erreur = this.l.t('adminBadges.erreur.numero')
      return
    }
    this.recherche = true
    try {
      const filtre = encodeURIComponent(n)
      const [actifs, revocations] = await Promise.all([
        this.cs.lire(`badge_awards?public_id=eq.${filtre}&select=awarded_at,expires_at,def:badge_definitions(name_fr,name_en)`),
        this.cs.lire(`badge_revocations?public_id=eq.${filtre}&select=motif,note,revoque_le,reintegre_le,reintegration_note,badge_key&order=revoque_le.desc`),
      ])
      const a = (actifs || [])[0]
      this.zone.run(() => {
        this.cherche = n
        this.badge = a ? { nom: this.l.base === 'fr' ? a.def?.name_fr : a.def?.name_en, obtenuLe: a.awarded_at, expireLe: a.expires_at || null } : null
        this.historique = lireHistorique(revocations || [])
        this.note = ''
        this.erreurNote = ''
        if (!a && !this.historique.length) this.erreur = this.l.t('badges.inconnu')
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t(e?.cle || 'compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.recherche = false))
    }
  }

  async choisirMotif(): Promise<void> {
    const libelles = this.motifs.map((m) => this.l.t(cleMotif(m)))
    const choix = await Dialogs.action({ title: this.l.t('adminBadges.motif'), actions: libelles, cancelButtonText: this.l.t('adminBadges.annuler') })
    const i = libelles.indexOf(choix)
    if (i > -1) this.zone.run(() => (this.motif = this.motifs[i]))
  }

  async retirer(): Promise<void> {
    await this.agir('revoke_badge', { p_badge: this.cherche, p_motif: this.motif, p_note: this.note.trim() }, 'adminBadges.retire')
  }

  async retablir(): Promise<void> {
    await this.agir('reinstate_badge', { p_badge: this.cherche, p_note: this.note.trim() }, 'adminBadges.retabli')
  }

  private async agir(fonction: string, parametres: Record<string, unknown>, succes: string): Promise<void> {
    const err = validerNote(this.note)
    this.erreurNote = err ? this.l.t(err) : ''
    if (err || this.envoi) return
    const ok = await Dialogs.confirm({ title: this.l.t(fonction === 'revoke_badge' ? 'adminBadges.confirmerRetrait' : 'adminBadges.confirmerRetablir').replace('{n}', this.cherche), okButtonText: 'OK', cancelButtonText: this.l.t('adminBadges.annuler') })
    if (!ok) return
    this.envoi = true
    try {
      await this.cs.rpc(fonction, parametres)
      await Dialogs.alert({ title: this.l.t(succes), message: this.l.t('adminBadges.notifie'), okButtonText: 'OK' })
      this.numero = this.cherche
      await this.chercher()
    } catch (e: any) {
      this.zone.run(() => (this.erreurNote = e?.detail || this.l.t(e?.cle || 'compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }
}
