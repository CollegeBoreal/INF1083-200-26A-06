import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ApplicationSettings, CoreTypes, Dialogs, ImageAsset, Page } from '@nativescript/core'
import { isAvailable, requestPermissions, takePicture } from '@nativescript/camera'
import * as geolocation from '@nativescript/geolocation'
import { create, ImagePickerMediaType } from '@nativescript/imagepicker'
import { peutVoir, profilsDe } from '../shared/acces'
import { AGE_MAJORITE, AGE_MINIMUM, ageDe, dateNaissanceIso } from '../shared/age'
import { LangueService } from '../shared/langue.service'
import { apparaitre, pulser, zoomer } from '../shared/animations'
import { ouvrirCarteCoordonnees } from '../shared/carte'
import { CompteService, ErreurCompte, URL_SITE } from '../shared/compte.service'
import { connexionLinkedIn } from '../shared/linkedin'
import { EspaceService } from '../shared/espace.service'
import { categorieDe } from '../shared/categories'
import { courrielValide } from '../shared/courriel'
import { EconomieService, ModeEconomie } from '../shared/economie.service'
import { VERSION_APP, nouveautesNonVues } from '../shared/version'

import { HorsLigneService, erreurTemporaire } from '../shared/hors-ligne.service'
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Search',
  templateUrl: './search.component.html',
})
export class SearchComponent implements OnInit {
  nom = ''
  specialite = ''
  experience = ''
  latitude: number = null
  longitude: number = null
  erreurPosition = false
  photo: ImageAsset
  apparaitre = apparaitre
  zoomer = zoomer

  // Compte SankoTalent (le mot de passe n'est jamais enregistré, il est effacé après l'envoi)
  modeInscription = false
  // Adresse d'une inscription pas encore confirmée : propose le renvoi du courriel
  courrielAConfirmer = ''
  // Type de compte choisi à l'inscription : il décide de ce que la personne verra ensuite
  typeCompte = 'talent'
  typesCompte = [
    { code: 'apprenant', icone: '\ue234', cle: 'inscription.type.etudiant' },
    { code: 'talent', icone: '\ue1b1', cle: 'inscription.type.professionnel' },
    { code: 'entreprise', icone: '\ue290', cle: 'inscription.type.entreprise' },
    { code: 'client', icone: '\ue0e8', cle: 'inscription.type.client' },
  ]
  prenom = ''
  nomFamille = ''
  // Inscription d'une entreprise (migration 0039) : l'entité et la personne qui la représente
  entrepriseNom = ''
  entrepriseVille = ''
  entrepriseRccm = ''
  entrepriseFonction = ''
  courriel = ''
  motDePasse = ''
  dateNaissance = ''
  // État de la protection des mineurs (migration 0023) : bandeau dans Mon espace
  statutMineur: any = null
  // Accords et contrats à accepter (migration 0038) : bandeau dans Mon espace
  accordsManquants = 0
  accordInscription = false
  message = ''
  messageOk = false

  // Entrées de « Mon espace » (icônes Font Awesome)
  // « Mon espace » regroupé en quatre thèmes (Missions en tête), une seule couleur d'accent (voir DESIGN.md)
  private tousLesGroupes = [
    {
      titre: 'espace.groupe.missions',
      entrees: [
        { route: 'mon-travail', icone: '\ue062', titre: 'espace.monTravail', texte: 'espace.monTravail.texte' },
        { route: 'opportunites', icone: '\ue062', titre: 'espace.opportunites', texte: 'espace.opportunites.texte' },
        { route: 'demandes-service', icone: '\ue1b1', titre: 'espace.demandesService', texte: 'espace.demandesService.texte' },
        { route: 'offres-entreprise', icone: '\ue235', titre: 'espace.offresEntreprise', texte: 'espace.offresEntreprise.texte' },
        { route: 'demandes', icone: '\ue1b1', titre: 'espace.demandes', texte: 'espace.demandes.texte' },
        { route: 'equipe', icone: '\ue290', titre: 'espace.equipe', texte: 'espace.equipe.texte' },
      ],
    },
    {
      titre: 'espace.groupe.activite',
      entrees: [
        { route: 'profil-pro', icone: '\ue617', titre: 'espace.profilPro', texte: 'espace.profilPro.texte' },
        { route: 'documents', icone: '\ue0c0', titre: 'espace.documents', texte: 'espace.documents.texte' },
        { route: 'mon-stage', icone: '\ue54d', titre: 'espace.monStage', texte: 'espace.monStage.texte' },
        { route: 'progression', icone: '\ue2a5', titre: 'espace.progression', texte: 'espace.progression.texte' },
        { route: 'bourses', icone: '\ue5b9', titre: 'espace.bourses', texte: 'espace.bourses.texte' },
        { route: 'observatoire', icone: '\ue2a3', titre: 'espace.observatoire', texte: 'espace.observatoire.texte' },
        { route: 'simulation', icone: '\ue118', titre: 'espace.simulation', texte: 'espace.simulation.texte' },
        { route: 'laboratoires', icone: '\ue181', titre: 'espace.laboratoires', texte: 'espace.laboratoires.texte' },
        { route: 'examens', icone: '\ue1ff', titre: 'espace.examens', texte: 'espace.examens.texte' },
        { route: 'badges', icone: '\ue04f', titre: 'espace.badges', texte: 'espace.badges.texte' },
        { route: 'admin-badges', icone: '\ue04f', titre: 'espace.adminBadges', texte: 'espace.adminBadges.texte' },
        { route: 'portail', icone: '\ue234', titre: 'espace.portail', texte: 'espace.portail.texte' },
        { route: 'notifications', icone: '\ue059', titre: 'espace.notifications', texte: 'espace.notifications.texte' },
        { route: 'historique', icone: '\ue1f5', titre: 'espace.historique', texte: 'espace.historique.texte' },
        { route: 'vues-profil', icone: '\ue0ba', titre: 'espace.vuesProfil', texte: 'espace.vuesProfil.texte' },
      ],
    },
    {
      titre: 'espace.groupe.argent',
      entrees: [
        { route: 'abonnement', icone: '\ue176', titre: 'espace.abonnement', texte: 'espace.abonnement.texte' },
        { route: 'offres', icone: '\ue17f', titre: 'espace.offres', texte: 'espace.offres.texte' },
        { route: 'recus', icone: '\ue3d3', titre: 'espace.recus', texte: 'espace.recus.texte' },
        { route: 'factures', icone: '\ue0cc', titre: 'espace.factures', texte: 'espace.factures.texte' },
        { route: 'rapport-mois', icone: '\ue2a5', titre: 'espace.rapportMois', texte: 'espace.rapportMois.texte' },
        { route: 'fiches', icone: '\ue0cc', titre: 'espace.fiches', texte: 'espace.fiches.texte' },
        { route: 'finances', icone: '\ue2a5', titre: 'espace.finances', texte: 'espace.finances.texte' },
      ],
    },
    {
      titre: 'espace.groupe.aide',
      entrees: [
        { route: 'assistant', icone: '\ue1bb', titre: 'espace.assistant', texte: 'espace.assistant.texte' },
        { route: 'mineur', icone: '\ue647', titre: 'espace.mineur', texte: 'espace.mineur.texte' },
        { route: 'accords', icone: '\ue320', titre: 'espace.accords', texte: 'espace.accords.texte' },
        { route: 'assistance', icone: '\ue5bd', titre: 'espace.assistance', texte: 'espace.assistance.texte' },
        { route: 'incidents', icone: '\ue193', titre: 'espace.incidents', texte: 'espace.incidents.texte' },
        { route: 'etat-service', icone: '\ue2a5', titre: 'espace.etat', texte: 'espace.etat.texte' },
      ],
    },
  ]

  // Mon espace ne montre que ce qui concerne la personne connectée (voir shared/acces.ts)
  get groupesEspace() {
    const c = this.cs.compte
    if (c !== this.compteFiltre) {
      this.compteFiltre = c
      this.groupesFiltres = this.tousLesGroupes
        .map((g) => ({ ...g, entrees: g.entrees.filter((e) => peutVoir(c, e.route)) }))
        .filter((g) => g.entrees.length)
    }
    return this.groupesFiltres
  }
  private compteFiltre: unknown = undefined
  private groupesFiltres: { titre: string; entrees: { route: string; icone: string; titre: string; texte: string }[] }[] = []

  // Étiquette du profil affichée sous le nom (Étudiant, Professionnel TI, Entreprise…)
  get libelleProfil(): string {
    const p = profilsDe(this.cs.compte)
    const ordre = ['proprietaire', 'admin', 'equipe', 'entreprise', 'professionnel', 'etudiant']
    return ordre.filter((x) => p.has(x as any)).map((x) => this.l.t('profil.type.' + x)).join(' · ')
  }

  versionApp = VERSION_APP
  nouveautesNonVues = nouveautesNonVues

  constructor(private zone: NgZone, public l: LangueService, public cs: CompteService, public es: EspaceService, public eco: EconomieService, public hl: HorsLigneService, page: Page) {
    page.actionBarHidden = true
    // Le compteur de notifications se met à jour à chaque retour sur Mon profil
    page.on('navigatedTo', () => {
      if (this.cs.connecte) this.es.compterNonLues()
      this.chargerStatutMineur()
    })
  }

  async choisirEconomie(args: any): Promise<void> {
    pulser(args.object)
    const modes: ModeEconomie[] = ['auto', 'oui', 'non']
    const choix = await Dialogs.action({
      title: this.l.t('eco.titre'),
      message: this.l.t('eco.explication'),
      cancelButtonText: this.l.t('examen.annuler'),
      actions: modes.map((m) => (m === this.eco.mode ? '✓ ' : '') + this.l.t('eco.mode.' + m)),
    })
    const m = modes.find((x) => choix === this.l.t('eco.mode.' + x) || choix === '✓ ' + this.l.t('eco.mode.' + x))
    if (m) this.zone.run(() => this.eco.choisir(m))
  }

  ngOnInit(): void {
    this.nom = ApplicationSettings.getString('profil.nom', '')
    this.specialite = ApplicationSettings.getString('profil.specialite', '')
    this.experience = ApplicationSettings.getString('profil.experience', '')
    if (ApplicationSettings.hasKey('profil.latitude')) {
      this.latitude = ApplicationSettings.getNumber('profil.latitude')
      this.longitude = ApplicationSettings.getNumber('profil.longitude')
    }
    if (this.cs.connecte) this.cs.chargerCompte().catch(() => {})
    this.chargerStatutMineur()
    // Interrupteurs du serveur (migration 0018) : anti-robots et connexion avec LinkedIn
    Promise.all([this.cs.reglage('captcha_actif'), this.cs.reglage('linkedin_actif')]).then(([c, li]) =>
      this.zone.run(() => {
        this.captchaActif = c
        this.linkedinActif = li
      }),
    )
  }

  // ---- Vérification anti-robots (Turnstile) dans une vue web de la page /robot du site ----
  captchaActif = false
  linkedinActif = false
  robotUrl: string | null = null
  private jetonRobot = ''
  private apresRobot: (() => void) | null = null

  private demanderRobot(suite: () => void): void {
    this.apresRobot = suite
    this.robotUrl = `${URL_SITE}/robot?t=${Date.now()}`
  }

  surChargementRobot(args: any): void {
    const url: string = args?.url || ''
    const i = url.indexOf('/robot-ok#')
    if (i < 0) return
    const jeton = decodeURIComponent(url.slice(i + '/robot-ok#'.length))
    this.zone.run(() => {
      this.robotUrl = null
      this.jetonRobot = jeton
      const suite = this.apresRobot
      this.apresRobot = null
      suite?.()
    })
  }

  private prendreJeton(): string {
    const j = this.jetonRobot
    this.jetonRobot = '' // un jeton ne sert qu'une fois
    return j
  }

  async avecLinkedIn(args: any): Promise<void> {
    pulser(args.object)
    try {
      const retour = await connexionLinkedIn()
      if (!retour) return
      const ok = await this.cs.sessionDepuisRedirection(retour)
      if (ok) await this.demanderCode()
      this.afficher(ok ? 'compte.bienvenue' : 'compte.linkedin.erreur', ok)
    } catch {
      this.afficher('compte.linkedin.erreur')
    }
  }

  // Jauge proportionnelle : « 60*, 40* » remplit 60 % de la largeur
  get colonnesJauge(): string {
    const c = Math.min(100, Math.max(1, this.cs.compte?.completion || 0))
    return `${c}*, ${Math.max(0.001, 100 - c)}*`
  }

  basculerMode(args: any): void {
    pulser(args.object)
    this.modeInscription = !this.modeInscription
    this.message = ''
  }

  private afficher(cle: string, ok = false): void {
    this.zone.run(() => {
      this.message = this.l.t(cle)
      this.messageOk = ok
    })
  }

  // Bandeau « date de naissance / accord parental » (seulement si une action est attendue)
  chargerStatutMineur(): void {
    if (!this.cs.connecte) return
    this.cs.rpc('my_minor_status').then((r) => this.zone.run(() => (this.statutMineur = r))).catch(() => {})
    this.cs.rpc('legal_status').then((r) => this.zone.run(() => (this.accordsManquants = (r?.manquants || []).length))).catch(() => {})
  }

  get bandeauMineur(): string {
    const e = this.statutMineur?.etat
    if (e === 'inconnu') return 'age.bandeau.inconnu'
    if (e === 'mineur_en_attente' || e === 'mineur_refuse') return 'age.bandeau.tuteur'
    return ''
  }

  // Âge saisi à l'inscription : informe tout de suite qu'un accord parental sera demandé
  get noteAge(): string {
    const iso = dateNaissanceIso(this.dateNaissance)
    return iso && ageDe(iso) >= AGE_MINIMUM && ageDe(iso) < AGE_MAJORITE ? 'age.inscription.mineur' : ''
  }

  async valider(args: any): Promise<void> {
    pulser(args.object)
    if (!courrielValide(this.courriel)) return this.afficher('compte.erreur.courriel')
    if (this.modeInscription && this.typeCompte === 'entreprise' && this.entrepriseNom.trim().length < 2) return this.afficher('entreprise.nom.requis')
    if (this.modeInscription && (!this.prenom.trim() || !this.nomFamille.trim())) return this.afficher('compte.erreur.nomRequis')
    if (this.modeInscription && this.motDePasse.length < 10) return this.afficher('compte.motDePasse.regle')
    let naissance = ''
    if (this.modeInscription && this.typeCompte !== 'entreprise') {
      naissance = dateNaissanceIso(this.dateNaissance) || ''
      if (!naissance) return this.afficher('age.erreur.format')
      if (ageDe(naissance) < AGE_MINIMUM) return this.afficher('age.erreur.tropJeune')
    }
    if (!this.motDePasse) return this.afficher('compte.erreur.identifiants')
    if (this.modeInscription && !this.accordInscription) return this.afficher('accord.inscription.requis')
    if (this.captchaActif && !this.jetonRobot) return this.demanderRobot(() => this.valider(args))
    const jeton = this.prendreJeton()
    this.cs.enCours = true
    try {
      if (this.modeInscription) {
        await this.cs.inscrire(this.courriel, this.motDePasse, this.prenom, this.nomFamille, this.l.base, this.typeCompte, jeton, naissance,
          this.typeCompte === 'entreprise' ? { nom: this.entrepriseNom, ville: this.entrepriseVille, rccm: this.entrepriseRccm, fonction: this.entrepriseFonction } : undefined)
        this.zone.run(() => {
          this.modeInscription = false
          this.courrielAConfirmer = this.courriel.trim().toLowerCase()
        })
        this.afficher('compte.verifierCourriel', true)
      } else {
        await this.cs.connecter(this.courriel, this.motDePasse, jeton)
        await this.demanderCode()
        this.zone.run(() => (this.courrielAConfirmer = ''))
        this.afficher('compte.bienvenue', true)
      }
    } catch (e) {
      const cle = e instanceof ErreurCompte ? e.cle : 'compte.erreur.inconnue'
      if (cle === 'compte.erreur.nonConfirme') this.zone.run(() => (this.courrielAConfirmer = this.courriel.trim().toLowerCase()))
      this.afficher(cle)
    } finally {
      this.zone.run(() => {
        this.motDePasse = ''
        this.cs.enCours = false
      })
    }
  }

  // Compte protégé par une application d'authentification : code demandé après le mot de passe.
  // Sans code, la session reste au premier niveau (le serveur limite alors les fonctions sensibles).
  private async demanderCode(): Promise<void> {
    const facteur = await this.cs.facteurVerifie().catch(() => null)
    if (!facteur) return
    for (let essai = 0; essai < 3; essai++) {
      const r = await Dialogs.prompt({
        title: this.l.t('mfa.titre'),
        message: this.l.t(essai ? 'mfa.code.erreur' : 'mfa.code'),
        okButtonText: this.l.t('mfa.valider'),
        cancelButtonText: this.l.t('examen.annuler'),
        inputType: 'number',
      })
      if (!r.result || !/^\d{6}$/.test((r.text || '').trim())) return
      try {
        await this.cs.verifierCode(facteur, r.text)
        return
      } catch {
        // code faux ou expiré : nouvel essai
      }
    }
  }

  // Vérification du compte : renvoi du courriel de confirmation (même réponse que l'adresse existe ou non)
  async renvoyerConfirmation(): Promise<void> {
    if (!this.courrielAConfirmer) return
    if (this.captchaActif && !this.jetonRobot) return this.demanderRobot(() => this.renvoyerConfirmation())
    try {
      await this.cs.renvoyerConfirmation(this.courrielAConfirmer, this.prendreJeton())
      this.afficher('compte.renvoye', true)
    } catch (e) {
      const tropTot = e instanceof ErreurCompte && e.cle === 'compte.erreur.tropDeDemandes'
      this.afficher(tropTot ? e.cle : 'compte.renvoye', !tropTot)
    }
  }

  async oublie(): Promise<void> {
    if (!courrielValide(this.courriel)) return this.afficher('compte.erreur.courriel')
    if (this.captchaActif && !this.jetonRobot) return this.demanderRobot(() => this.oublie())
    try {
      await this.cs.motDePasseOublie(this.courriel, this.prendreJeton())
    } catch {
      // Même réponse que l'adresse existe ou non : on ne révèle pas quels comptes existent
    }
    this.afficher('compte.lienEnvoye', true)
  }

  async deconnecter(args: any): Promise<void> {
    pulser(args.object)
    await this.cs.deconnecter()
    this.afficher('compte.deconnecte', true)
  }

  // Texte de la position, recalculé dans la langue choisie
  get position(): string {
    if (this.erreurPosition) return this.l.t('profil.erreurPosition')
    if (this.latitude === null) return this.l.t('profil.nonDetectee')
    return `Latitude ${this.latitude.toFixed(4)}, longitude ${this.longitude.toFixed(4)}`
  }

  changerLangue(args: any): void {
    pulser(args.object)
    this.l.basculer()
  }

  // Le simulateur iOS déclare une caméra mais plante à l'ouverture : on le détecte avant
  private estSimulateur(): boolean {
    try {
      const info = (globalThis as any).NSProcessInfo
      return !!info && !!info.processInfo.environment.objectForKey('SIMULATOR_DEVICE_NAME')
    } catch (erreur) {
      return false
    }
  }

  private alerteCamera(): void {
    Dialogs.alert({ title: this.l.t('camera.titre'), message: this.l.t('camera.absente'), okButtonText: 'OK' })
  }

  async prendrePhoto(args: any): Promise<void> {
    pulser(args.object)
    if (this.estSimulateur() || !isAvailable()) {
      this.alerteCamera()
      return
    }
    try {
      await requestPermissions()
      const image = await takePicture({ width: 300, height: 300, keepAspectRatio: true, saveToGallery: false })
      this.zone.run(() => (this.photo = image))
    } catch (erreur) {
      this.alerteCamera()
    }
  }

  async choisirPhoto(args: any): Promise<void> {
    pulser(args.object)
    try {
      const galerie = create({ mode: 'single', mediaType: ImagePickerMediaType.Image })
      // Pas d'appel à authorize() : sur iOS 27 il bloque l'application.
      // Le sélecteur demande lui-même l'accès aux photos.
      const selection: any[] = await galerie.present()
      if (selection && selection.length > 0) {
        const choix = selection[0]
        const image = choix.asset ? choix.asset : choix
        this.zone.run(() => (this.photo = image))
      }
    } catch (erreur) {
      // Sélection annulée par l'utilisateur : rien à faire
    }
  }

  async detecterPosition(args: any): Promise<void> {
    pulser(args.object)
    try {
      await geolocation.enableLocationRequest(false)
      const lieu = await geolocation.getCurrentLocation({
        desiredAccuracy: CoreTypes.Accuracy.high,
        maximumAge: 5000,
        timeout: 20000,
      })
      this.zone.run(() => {
        this.erreurPosition = false
        this.latitude = lieu.latitude
        this.longitude = lieu.longitude
      })
    } catch (erreur) {
      this.zone.run(() => (this.erreurPosition = true))
    }
  }

  voirCarte(args: any): void {
    pulser(args.object)
    if (this.latitude !== null) ouvrirCarteCoordonnees(this.latitude, this.longitude, this.l.t('profil.maPosition'))
  }

  enregistrer(args: any): void {
    pulser(args.object)
    ApplicationSettings.setString('profil.nom', this.nom)
    ApplicationSettings.setString('profil.specialite', this.specialite)
    ApplicationSettings.setString('profil.experience', this.experience)
    if (this.latitude !== null) {
      ApplicationSettings.setNumber('profil.latitude', this.latitude)
      ApplicationSettings.setNumber('profil.longitude', this.longitude)
    }
    if (!this.cs.connecte) {
      Dialogs.alert({ title: this.l.t('profil.dialogue'), message: this.l.t('profil.enregistre'), okButtonText: 'OK' })
      return
    }
    // Connecté : le dossier part aussi sur le serveur
    const [premier, ...reste] = this.nom.trim().split(/\s+/)
    const dossier = {
      prenom: premier || '',
      nom: reste.join(' '),
      ville: '',
      telephone: '',
      specialite: categorieDe({ specialite: { fr: this.specialite, en: this.specialite } }),
      experience: parseInt(this.experience, 10),
    }
    // Sans réseau (ou coupure pendant l'envoi) : le dossier attend dans la file hors ligne.
    // L'envoi est une mise à jour : le rejouer plus tard ne crée pas de doublon.
    const enFile = () => {
      this.hl.mettreEnFile('dossier', 'dossier', dossier)
      Dialogs.alert({ title: this.l.t('profil.dialogue'), message: this.l.t('hl.dossierEnFile'), okButtonText: 'OK' })
    }
    if (!this.hl.enLigne) return enFile()
    this.cs
      .synchroniserDossier(dossier)
      .then(() => Dialogs.alert({ title: this.l.t('profil.dialogue'), message: this.l.t('compte.synchronise'), okButtonText: 'OK' }))
      .catch((e) =>
        erreurTemporaire(e) && e.cle !== 'compte.erreur.session'
          ? enFile()
          : Dialogs.alert({ title: this.l.t('profil.dialogue'), message: this.l.t(e instanceof ErreurCompte ? e.cle : 'compte.erreur.inconnue'), okButtonText: 'OK' }),
      )
  }
}
