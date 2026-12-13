import { URL_SUPABASE, CompteService, ErreurCompte } from './compte.service'
import { Injectable, NgZone } from '@angular/core'
import { ApplicationSettings, Http } from '@nativescript/core'
import { Texte } from './langue.service'

import { appliquerSpecialites, categorieParCle } from './categories'
import { lireTalentsServeur } from './talents-serveur'

declare const SANKOTALENT_CLE_PUBLIQUE: string
const URL_SPECIALITES = `${URL_SUPABASE}/rest/v1/specializations?select=key,name_fr,name_en&order=sort_order.asc`
const CACHE_SPECIALITES = 'sankotalent.specialites.v1'

// Liste des talents : fonction talents_visibles du serveur (0075), personnes connectées seulement.
// Le fichier talents.json de GitHub a été retiré (5 déc.) : son ancien cache est effacé.
const ANCIEN_CACHE = ['talents.cache', 'talents.date']
// Dernière liste reçue, gardée pour le hors connexion, liée au compte qui l'a reçue
const CLE_CACHE = 'talents.serveur.v1'
const LIMITE = 100

export interface DataItem {
  id: number
  name: string
  specialite: Texte
  ville: string
  experience: number
  email: string
  description: Texte
  categorie?: string
  // Profils du serveur : uuid pour ouvrir la fiche complète (pro_profile), badges valides
  uuid?: string
  badges?: Texte[]
}

@Injectable({
  providedIn: 'root',
})
export class DataService {
  // Liste intégrée : utilisée au premier lancement et en secours sans connexion
  private readonly listeIntegree = new Array<DataItem>(
    {
      id: 1,
      name: 'Patrick Mbuyi',
      specialite: { fr: 'Administrateur réseau', en: 'Network administrator' },
      ville: 'Kinshasa, Gombe',
      experience: 6,
      email: 'patrick.mbuyi@example.com',
      description: {
        fr: 'Configuration de routeurs et commutateurs Cisco, VLAN, VPN site à site. Certifié CCNA.',
        en: 'Cisco router and switch configuration, VLANs, site-to-site VPN. CCNA certified.',
      },
    },
    {
      id: 2,
      name: 'Grâce Kalala',
      specialite: { fr: 'Analyste en cybersécurité', en: 'Cybersecurity analyst' },
      ville: 'Lubumbashi, Haut-Katanga',
      experience: 4,
      email: 'grace.kalala@example.com',
      description: {
        fr: 'Audit de sécurité, pare-feu, sensibilisation au hameçonnage. Préparation Security+.',
        en: 'Security audits, firewalls, phishing awareness. Preparing for Security+.',
      },
    },
    {
      id: 3,
      name: 'Jonathan Ilunga',
      specialite: { fr: 'Technicien support TI', en: 'IT support technician' },
      ville: 'Mbuji-Mayi, Kasaï-Oriental',
      experience: 3,
      email: 'jonathan.ilunga@example.com',
      description: {
        fr: 'Installation de postes Windows, Active Directory, dépannage matériel et imprimantes.',
        en: 'Windows workstation setup, Active Directory, hardware and printer troubleshooting.',
      },
    },
    {
      id: 4,
      name: 'Sarah Mukendi',
      specialite: { fr: 'Administratrice systèmes Linux', en: 'Linux systems administrator' },
      ville: 'Goma, Nord-Kivu',
      experience: 5,
      email: 'sarah.mukendi@example.com',
      description: {
        fr: 'Serveurs Ubuntu et Rocky Linux, scripts Bash, sauvegardes et supervision.',
        en: 'Ubuntu and Rocky Linux servers, Bash scripting, backups and monitoring.',
      },
    },
    {
      id: 5,
      name: 'David Tshibanda',
      specialite: { fr: 'Développeur mobile', en: 'Mobile developer' },
      ville: 'Kisangani, Tshopo',
      experience: 4,
      email: 'david.tshibanda@example.com',
      description: {
        fr: "Applications Angular et NativeScript, intégration d'API REST.",
        en: 'Angular and NativeScript apps, REST API integration.',
      },
    },
    {
      id: 6,
      name: 'Esther Nzuzi',
      specialite: { fr: 'Administratrice infonuagique', en: 'Cloud administrator' },
      ville: 'Matadi, Kongo-Central',
      experience: 2,
      email: 'esther.nzuzi@example.com',
      description: {
        fr: 'Microsoft Azure, machines virtuelles, gestion des identités. Préparation AZ-104.',
        en: 'Microsoft Azure, virtual machines, identity management. Preparing for AZ-104.',
      },
    }
  )

  private items: Array<DataItem>
  // Compte (courriel) à qui appartient la liste du serveur affichée ; null = liste démonstration
  private proprietaire: string = null
  // Compte pour lequel un chargement automatique a déjà été tenté (pas de boucle si le serveur refuse)
  private tentePour: string = null

  // Date de la dernière actualisation réussie (null = liste démonstration)
  derniereMiseAJour: number = null
  enCours = false
  horsLigne = false

  constructor(private zone: NgZone, private cs: CompteService) {
    try {
      appliquerSpecialites(JSON.parse(ApplicationSettings.getString(CACHE_SPECIALITES, 'null')))
    } catch {
      // Le catalogue intégré reste disponible si le cache est illisible.
    }
    void this.chargerSpecialites()
    ANCIEN_CACHE.forEach((k) => ApplicationSettings.remove(k))
    this.items = this.listeIntegree
    this.lireCache()
  }

  // Liste gardée du même compte : affichée tout de suite, puis actualisée
  private lireCache(): void {
    if (!this.cs.connecte) return
    try {
      const c = JSON.parse(ApplicationSettings.getString(CLE_CACHE, 'null'))
      const talents = c && c.compte === this.cs.email ? lireTalentsServeur(c.lignes, (cle) => categorieParCle(cle)?.nom || null) : null
      if (talents) {
        this.items = talents
        this.proprietaire = c.compte
        this.derniereMiseAJour = c.date
      }
    } catch {
      // Cache illisible : liste démonstration
    }
  }

  // Revient à la liste démonstration (visiteur, ou après une déconnexion) et efface la liste du compte
  private demonstration(): void {
    ApplicationSettings.remove(CLE_CACHE)
    this.items = this.listeIntegree
    this.proprietaire = null
    this.tentePour = null
    this.derniereMiseAJour = null
    this.horsLigne = false
  }

  private async chargerSpecialites(): Promise<void> {
    if (!SANKOTALENT_CLE_PUBLIQUE) return
    try {
      const reponse = await Http.request({
        url: URL_SPECIALITES, method: 'GET',
        headers: { apikey: SANKOTALENT_CLE_PUBLIQUE }, timeout: 10000,
      })
      if (reponse.statusCode !== 200) throw new Error('Réponse HTTP ' + reponse.statusCode)
      const lignes = reponse.content.toJSON()
      if (!this.zone.run(() => appliquerSpecialites(lignes))) throw new Error('Catalogue invalide')
      ApplicationSettings.setString(CACHE_SPECIALITES, JSON.stringify(lignes))
      console.info('[SankoTalent] Catalogue des spécialités chargé depuis Supabase.')
    } catch {
      console.warn('[SankoTalent] Catalogue local des spécialités utilisé.')
    }
  }

  // Visiteur : liste démonstration (décision de Kevin « Liste démonstration »). Personne connectée :
  // liste du serveur ; elle se charge d'elle-même à la connexion ou au changement de compte.
  getItems(): Array<DataItem> {
    const compte = this.cs.connecte ? this.cs.email : null
    if (!compte && this.proprietaire) this.demonstration()
    else if (compte && compte !== this.proprietaire && compte !== this.tentePour && !this.enCours) {
      if (this.proprietaire) this.demonstration()
      this.tentePour = compte
      void this.actualiser()
    }
    return this.items
  }

  getItem(id: number): DataItem {
    return this.items.filter((item) => item.id === id)[0]
  }

  // Lit la liste sur le serveur ; en cas d'échec, la liste actuelle est conservée.
  // « Hors connexion » seulement quand le réseau manque : un refus du serveur (entreprise non vérifiée,
  // accords à signer) n'est pas une coupure.
  async actualiser(): Promise<boolean> {
    if (this.enCours) return false
    if (!this.cs.connecte) {
      this.zone.run(() => this.demonstration())
      return false
    }
    const compte = this.cs.email
    this.zone.run(() => (this.enCours = true))
    let lignes: unknown
    try {
      lignes = await this.cs.rpc('talents_visibles', { p_specialite: null, p_limite: LIMITE })
    } catch (e) {
      this.zone.run(() => {
        this.horsLigne = e instanceof ErreurCompte && e.cle === 'compte.erreur.reseau'
        this.enCours = false
      })
      return false
    }
    const talents = lireTalentsServeur(lignes, (cle) => categorieParCle(cle)?.nom || null)
    // Réponse illisible, ou compte changé pendant le chargement : rien n'est remplacé
    if (!talents || !this.cs.connecte || this.cs.email !== compte) {
      this.zone.run(() => {
        this.horsLigne = false
        this.enCours = false
      })
      return false
    }
    const maintenant = Date.now()
    ApplicationSettings.setString(CLE_CACHE, JSON.stringify({ compte, date: maintenant, lignes }))
    this.zone.run(() => {
      this.items = talents
      this.proprietaire = compte
      this.derniereMiseAJour = maintenant
      this.horsLigne = false
      this.enCours = false
    })
    return true
  }
}
