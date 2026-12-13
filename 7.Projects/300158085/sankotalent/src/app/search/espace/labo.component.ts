import { ChangeDetectionStrategy, Component, NgZone, OnDestroy, OnInit, ViewChild, ElementRef } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { ApplicationSettings, Dialogs, ScrollView, TextField } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { MAX_COMMANDES } from '../../shared/labo/moteur-ios'
import { corrigerLabo, modeCisco, MoteurLabo, moteurPour } from '../../shared/labo/moteur'

interface Ligne { texte: string; commande: boolean }

// Terminal SIMULÉ, Cisco IOS ou Linux (laboratoires pratiques, section 13, migrations 0021-0022).
// Les commandes sont simulées sur le téléphone ; à l'envoi, le serveur les rejoue avec le
// même moteur et enregistre la note. Les commandes sont sauvegardées sur l'appareil à chaque
// ligne : une coupure de courant ou de réseau ne fait rien perdre.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Labo',
  templateUrl: './labo.component.html',
})
export class LaboComponent implements OnInit, OnDestroy {
  @ViewChild('defilement') defilement: ElementRef<ScrollView>
  @ViewChild('saisie') saisie: ElementRef<TextField>

  lab: any = null
  session: MoteurLabo | null = null
  lignes: Ligne[] = []
  commandes: string[] = []
  ligne = ''
  private rappel = -1
  consigneVisible = true
  restant = ''
  depasse = false
  private minuteur: any = null

  chargement = true
  envoi = false
  erreur = ''
  resultat: any = null          // résultat enregistré par le serveur
  indicatif: any = null         // résultat calculé sur l'appareil si l'envoi échoue

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone, private route: ActivatedRoute) {}

  private get cleSauvegarde(): string {
    return 'labo.' + this.lab?.tentative
  }

  async ngOnInit(): Promise<void> {
    try {
      const r = await this.cs.rpc('lab_start', { p_lab: this.route.snapshot.params['id'] })
      this.zone.run(() => {
        this.lab = r
        this.session = moteurPour(r.appareil, r.etat_initial)
        this.ecrire(this.l.t('labo.bienvenue'), false)
        // Reprise après une interruption : on rejoue les commandes déjà tapées
        let anciennes: string[] = []
        try {
          anciennes = JSON.parse(ApplicationSettings.getString(this.cleSauvegarde, '[]'))
        } catch {
          anciennes = []
        }
        if (anciennes.length) {
          this.ecrire(this.l.t('labo.reprise').replace('{n}', '' + anciennes.length), false)
          for (const c of anciennes) this.lancer(c, false)
        }
        this.lancerMinuteur()
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = this.messageErreur(e)))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  ngOnDestroy(): void {
    if (this.minuteur) clearInterval(this.minuteur)
  }

  get invite(): string {
    return this.session ? this.session.invite() : ''
  }

  get titre(): string {
    return this.lab ? (this.l.base === 'fr' ? this.lab.titre_fr : this.lab.titre_en) : ''
  }

  get consigne(): string {
    return this.lab ? (this.l.base === 'fr' ? this.lab.consigne_fr : this.lab.consigne_en) : ''
  }

  // ---------- Terminal ----------
  private ecrire(texte: string, commande: boolean): void {
    for (const t of texte.split('\n')) this.lignes.push({ texte: t, commande })
    if (this.lignes.length > 400) this.lignes.splice(0, this.lignes.length - 400)
  }

  private lancer(c: string, sauver = true): void {
    if (!this.session) return
    this.ecrire(this.invite + ' ' + c, true)
    const sortie = this.session.executer(c)
    if (sortie) this.ecrire(sortie, false)
    if (c.trim()) this.commandes.push(c.trim())
    if (sauver) ApplicationSettings.setString(this.cleSauvegarde, JSON.stringify(this.commandes))
  }

  valider(): void {
    if (!this.session || this.resultat) return
    if (this.commandes.length >= MAX_COMMANDES) {
      this.ecrire(this.l.t('labo.limite'), false)
      return
    }
    const c = this.ligne
    this.ligne = ''
    this.rappel = -1
    if (c.trim() === '?' && !this.session.linux) this.ecrire(this.aide(), false)
    else this.lancer(c)
    this.defiler()
    setTimeout(() => this.saisie?.nativeElement?.focus(), 50)
  }

  // Pas de flèches sur un téléphone : boutons pour rappeler les commandes précédentes
  precedente(): void {
    if (!this.commandes.length) return
    this.rappel = this.rappel < 0 ? this.commandes.length - 1 : Math.max(0, this.rappel - 1)
    this.ligne = this.commandes[this.rappel]
  }

  suivante(): void {
    if (this.rappel < 0) return
    this.rappel++
    if (this.rappel >= this.commandes.length) {
      this.rappel = -1
      this.ligne = ''
    } else this.ligne = this.commandes[this.rappel]
  }

  private aide(): string {
    const m = this.session ? modeCisco(this.session) : 'user'
    const listes: Record<string, string> = {
      user: 'enable · ping <ip> · show ...',
      priv: 'configure terminal · show running-config · show ip interface brief · show ip route · show vlan brief · ping <ip> · copy running-config startup-config · write memory · disable',
      config: 'hostname <nom> · interface <g0/0> · vlan <id> · ip route <réseau> <masque> <passerelle> · enable secret <mdp> · service password-encryption · banner motd #texte# · line console 0 · line vty 0 4 · do <commande> · exit · end',
      if: 'ip address <ip> <masque> · no shutdown · shutdown · description <texte> · switchport mode access|trunk · switchport access vlan <id> · exit · end',
      vlan: 'name <nom> · exit · end',
      line: 'password <mdp> · login · transport input ssh · exit · end',
    }
    return '? ' + (listes[m ?? 'user'] ?? '')
  }

  private defiler(): void {
    setTimeout(() => {
      const sv = this.defilement?.nativeElement
      if (sv) sv.scrollToVerticalOffset(sv.scrollableHeight, false)
    }, 30)
  }

  // ---------- Chronomètre (indicatif : un dépassement est noté, jamais sanctionné automatiquement) ----------
  private lancerMinuteur(): void {
    const fin = new Date(this.lab.debut).getTime() + this.lab.duree_minutes * 60000
    const maj = () => {
      const r = Math.round((fin - Date.now()) / 1000)
      const a = Math.abs(r)
      this.depasse = r < 0
      this.restant = (r < 0 ? '+' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0')
    }
    maj()
    this.minuteur = setInterval(() => this.zone.run(maj), 1000)
  }

  // ---------- Envoi et correction ----------
  async soumettre(): Promise<void> {
    if (this.envoi || !this.lab) return
    const ok = await Dialogs.confirm({
      message: this.l.t('labo.soumettre.confirmer'),
      okButtonText: this.l.t('labo.soumettre'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok) return
    this.envoi = true
    this.erreur = ''
    try {
      const r = await this.cs.fonctionEdge('labo-correction', { tentative: this.lab.tentative, commandes: this.commandes })
      this.zone.run(() => {
        this.resultat = r
        this.indicatif = null
        if (this.minuteur) clearInterval(this.minuteur)
        ApplicationSettings.remove(this.cleSauvegarde)
      })
    } catch {
      // Le serveur ne répond pas : résultat indicatif calculé ici, commandes gardées pour renvoyer
      const c = corrigerLabo(this.lab.appareil, this.lab.etat_initial, this.lab.objectifs_complets, this.commandes)
      this.zone.run(() => {
        this.indicatif = { ...c, reussi: c.score >= this.lab.seuil }
        this.erreur = this.l.t('labo.envoiEchoue')
      })
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  get detailsAffiches(): any[] {
    const d = (this.resultat || this.indicatif)?.details || []
    return (this.lab?.objectifs || []).map((o: any) => ({
      texte: this.l.base === 'fr' ? o.fr : o.en,
      ok: !!d.find((x: any) => x.id === o.id && x.ok),
    }))
  }

  private messageErreur(e: any): string {
    const d: string = e?.detail || ''
    const cle = 'labo.err.' + d
    if (d && this.l.t(cle) !== cle) return this.l.t(cle)
    return d || this.l.t(e?.cle || 'compte.erreur.reseau')
  }
}
