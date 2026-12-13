import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs, Utils } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { EspaceService, Badge } from '../../shared/espace.service'
import { CompteService } from '../../shared/compte.service'
import { apparaitre, pulser, zoomer } from '../../shared/animations'
import { aRenouveler, cleMotif, jourBadge } from '../../shared/etat-badge'

const COULEURS: Record<string, string> = { niveau: '#1E9E57', mission: '#C77700', formation: '#8E5CE6', verification: '#0A84C6' }

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Badges',
  templateUrl: './badges.component.html',
})
export class BadgesComponent implements OnInit {
  apparaitre = apparaitre
  zoomer = zoomer
  liste: Badge[] = []
  chargement = true
  erreur = ''

  constructor(public l: LangueService, private es: EspaceService, private zone: NgZone, private cs: CompteService) {}

  async ngOnInit(): Promise<void> {
    try {
      const liste = await this.es.badges()
      this.zone.run(() => (this.liste = liste))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  couleur(b: Badge): string {
    return COULEURS[b.famille] || '#007FFF'
  }

  date(b: Badge): string {
    return jourBadge(b.date)
  }

  // « Révoqué le … · motif » ou « Expiré le … » ; vide pour un badge valide
  mention(b: Badge): string {
    if (b.etat === 'revoque') return this.l.t('badges.revoque').replace('{d}', jourBadge(b.revoqueLe || b.date)) + ' · ' + this.l.t(cleMotif(b.motif))
    if (b.etat === 'expire') return this.l.t('badges.expire').replace('{d}', jourBadge(b.expireLe || b.date))
    return ''
  }

  // Badge de niveau qui expire bientôt ou a expiré : repasser l'examen du même niveau le prolonge (0067)
  aRenouveler(b: Badge): boolean {
    return b.etat !== 'revoque' && aRenouveler(b.expireLe)
  }

  validite(b: Badge): string {
    return this.l.t('badges.valideJusqua').replace('{d}', jourBadge(b.expireLe || ''))
  }

  code(b: Badge): string {
    return b.jeton.slice(0, 12).toUpperCase()
  }

  // Interroge le serveur comme le ferait un employeur, puis copie le code de vérification
  async verifier(args: any, b: Badge): Promise<void> {
    pulser(args.object)
    try {
      const r = await this.es.verifierBadge(b.jeton)
      Utils.copyToClipboard(b.jeton)
      await Dialogs.alert({
        // serveur 0066 : statut « expire » (encore authentique) ou « revoque » (plus authentique)
        title:
          r?.statut === 'revoque'
            ? this.l.t('badges.revoque').replace('{d}', r.revoque_le || '')
            : r?.statut === 'expire'
              ? this.l.t('badges.expire').replace('{d}', r.expire_le || '')
              : r?.authentique
                ? this.l.t('badges.authentique')
                : this.l.t('badges.inconnu'),
        message: r?.authentique
          ? this.l
              .t('badges.preuve')
              .replace('{b}', this.l.base === 'fr' ? r.badge_fr : r.badge_en)
              .replace('{t}', r.titulaire)
              .replace('{d}', r.obtenu_le) +
            // serveur 0071 : badge obtenu ou prolongé par une vraie certification vérifiée
            (r.obtenu_par ? '\n' + this.l.t('badges.obtenuPar').replace('{c}', r.obtenu_par) : '')
          : '',
        okButtonText: 'OK',
      })
    } catch {
      await Dialogs.alert({ title: this.l.t('compte.erreur.reseau'), okButtonText: 'OK' })
    }
  }

  // Export Open Badges 3.0 (migration 0047) : JSON NON SIGNÉ, copié dans le presse-papiers.
  // Pas de partage natif dans l'application : même mécanisme que le code de vérification.
  async exporter(args: any, b: Badge): Promise<string | null> {
    if (args?.object) pulser(args.object)
    try {
      const json = await this.cs.rpc('my_badge_ob3', { p_public_id: b.numero, p_langue: this.l.base })
      if (!json || typeof json !== 'object') throw new Error('vide')
      const texte = JSON.stringify(json, null, 2)
      Utils.copyToClipboard(texte)
      await Dialogs.alert({ title: this.l.t('badges.ob3.copie'), message: this.l.t('badges.ob3.nonsigne'), okButtonText: 'OK' })
      return texte
    } catch {
      await Dialogs.alert({ title: this.l.t('compte.erreur.reseau'), okButtonText: 'OK' })
      return null
    }
  }
}
