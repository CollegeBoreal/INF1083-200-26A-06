import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Device, isIOS } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { sha256Hex } from '../../shared/empreinte'
import { formatDateHeure } from '../../shared/formats'

// Accords et contrats électroniques (migration 0038). Chaque document qui concerne la personne s'affiche en entier ;
// elle coche « J'ai lu et j'accepte » et, pour un contrat, tape son nom complet comme signature. Le serveur garde la
// preuve : numéro ST-ACC, date et heure, empreinte SHA-256 du texte exact affiché, plateforme.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Accords',
  templateUrl: './accords.component.html',
})
export class AccordsComponent implements OnInit {
  aAccepter: any[] = []
  acceptes: any[] = []
  coche: Record<string, boolean> = {}
  nom: Record<string, string> = {}
  ouvert: string | null = null
  relu: string | null = null
  chargement = true
  envoi = false
  erreur = ''
  info = ''

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const [p, a] = await Promise.all([this.cs.rpc('legal_pending'), this.cs.rpc('my_legal_acceptances')])
      this.zone.run(() => {
        this.aAccepter = p || []
        this.acceptes = a || []
        if (!this.ouvert && this.aAccepter.length) this.ouvert = this.aAccepter[0].id
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  basculer(d: any): void {
    this.coche[d.id] = !this.coche[d.id]
  }

  peutAccepter(d: any): boolean {
    return !!this.coche[d.id] && (!d.signature_requise || (this.nom[d.id] || '').trim().length >= 5) && !this.envoi
  }

  async accepter(d: any): Promise<void> {
    if (!this.peutAccepter(d)) return
    // L'empreinte est recalculée sur le texte affiché, pas recopiée : le serveur la compare à la sienne
    const empreinte = sha256Hex(d.texte || '')
    if (empreinte !== d.empreinte) {
      this.erreur = this.l.t('accord.texteModifie')
      await this.charger()
      return
    }
    this.envoi = true
    this.erreur = ''
    try {
      const r = await this.cs.rpc('accept_legal_document', {
        p_document: d.id,
        p_empreinte: empreinte,
        p_nom: d.signature_requise ? this.nom[d.id].trim() : null,
        p_plateforme: 'app',
        p_agent: `SankoTalent ${isIOS ? 'iOS' : 'Android'} ${Device.osVersion}`.slice(0, 200),
      })
      this.zone.run(() => {
        this.info = this.l.t('accord.accepte').replace('{n}', r?.numero || '')
        this.ouvert = null
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  date(iso: string): string {
    return formatDateHeure(new Date(iso), this.l.base, 'long')
  }

  court(empreinte: string): string {
    return (empreinte || '').slice(0, 16)
  }
}
