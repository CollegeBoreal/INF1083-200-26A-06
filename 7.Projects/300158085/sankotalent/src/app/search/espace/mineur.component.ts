import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ApplicationSettings, Dialogs, isIOS, Utils } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService, URL_SITE } from '../../shared/compte.service'
import { ageDe, AGE_MINIMUM, dateNaissanceIso } from '../../shared/age'

const RELATIONS = ['mere', 'pere', 'tuteur_legal', 'autre']

// Âge et accord parental (migration 0023, protection des mineurs).
// Un candidat de moins de 18 ans indique son parent ou tuteur, puis lui transmet un lien
// (WhatsApp ou SMS) : le tuteur choisit ce qu'il autorise sur sankoveya.com/tuteur.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Mineur',
  templateUrl: './mineur.component.html',
})
export class MineurComponent implements OnInit {
  relations = RELATIONS
  statut: any = null
  chargement = true
  occupe = false
  erreur = ''

  dateNaissance = ''
  tuteurNom = ''
  relation = 'mere'
  telephone = ''
  courriel = ''
  lien = ''

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone) {}

  ngOnInit(): void {
    this.lien = ApplicationSettings.getString('tuteur.lien', '')
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const s = await this.cs.rpc('my_minor_status')
      this.zone.run(() => {
        this.statut = s
        if (s?.tuteur) {
          this.tuteurNom = this.tuteurNom || s.tuteur.nom
          this.relation = s.tuteur.relation
        }
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  get etat(): string {
    return this.statut?.etat || ''
  }

  get mineur(): boolean {
    return this.etat.startsWith('mineur')
  }

  // ---------- Date de naissance (comptes sans date, ex. connexion LinkedIn) ----------
  async enregistrerDate(): Promise<void> {
    const iso = dateNaissanceIso(this.dateNaissance)
    if (!iso) return void (this.erreur = this.l.t('age.erreur.format'))
    if (ageDe(iso) < AGE_MINIMUM) return void (this.erreur = this.l.t('age.erreur.tropJeune'))
    const ok = await Dialogs.confirm({
      message: this.l.t('age.confirmer').replace('{date}', this.dateNaissance),
      okButtonText: this.l.t('age.enregistrer'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (!ok) return
    this.occupe = true
    this.erreur = ''
    try {
      const s = await this.cs.rpc('set_birthdate', { p_date: iso })
      this.zone.run(() => (this.statut = s))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.occupe = false))
    }
  }

  // ---------- Parent ou tuteur ----------
  async choisirRelation(): Promise<void> {
    const r = await Dialogs.action({
      title: this.l.t('age.relation'),
      cancelButtonText: this.l.t('examen.annuler'),
      actions: RELATIONS.map((x) => this.l.t('age.relation.' + x)),
    })
    const x = RELATIONS.find((k) => this.l.t('age.relation.' + k) === r)
    if (x) this.relation = x
  }

  async creerLien(): Promise<void> {
    if (this.tuteurNom.trim().length < 3) return void (this.erreur = this.l.t('age.erreur.nom'))
    if (!this.telephone.trim() && !this.courriel.trim()) return void (this.erreur = this.l.t('age.erreur.contact'))
    this.occupe = true
    this.erreur = ''
    try {
      const r = await this.cs.rpc('request_guardian_consent', {
        p_nom: this.tuteurNom.trim(), p_relation: this.relation,
        p_telephone: this.telephone.trim() || null, p_courriel: this.courriel.trim() || null,
      })
      const lien = `${URL_SITE}/tuteur/${r.jeton}`
      ApplicationSettings.setString('tuteur.lien', lien)
      this.zone.run(() => (this.lien = lien))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.occupe = false))
    }
  }

  private get message(): string {
    const prenom = this.cs.compte?.prenom || ''
    return this.l.t('age.message').replace('{prenom}', prenom).replace('{lien}', this.lien)
  }

  partagerWhatsApp(): void {
    Utils.openUrl('https://wa.me/?text=' + encodeURIComponent(this.message))
  }

  partagerSms(): void {
    const num = this.telephone.replace(/\s/g, '') || this.statut?.tuteur?.telephone || ''
    Utils.openUrl(`sms:${num}${isIOS ? '&' : '?'}body=${encodeURIComponent(this.message)}`)
  }

  get libelleEtat(): string {
    return this.etat ? this.l.t('age.etat.' + this.etat) : ''
  }
}
