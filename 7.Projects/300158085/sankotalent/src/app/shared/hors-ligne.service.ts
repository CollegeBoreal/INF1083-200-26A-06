import { Injectable, NgZone } from '@angular/core'
import { ApplicationSettings, Connectivity } from '@nativescript/core'
import { Operation, ajouter, echecs, enAttente, fusionner, vider } from './file-synchro'

// Fonctionnement hors ligne (documentation de reprise, section 19) :
// - détection du réseau, partagée par toute l'application ;
// - file de synchronisation gardée sur le téléphone, envoyée au retour du réseau ;
// - brouillons locaux (texte en cours de saisie), effacés après un envoi réussi.
//
// Prévention des doublons : on ne met en file que des écritures rejouables sans risque (ex. mise à jour du
// dossier) ou des écritures dont on sait qu'elles ne sont jamais parties (le téléphone était hors ligne avant
// l'envoi). Une écriture interrompue en plein envoi reste en brouillon : la personne décide de la renvoyer.

const CLE_FILE = 'hors_ligne.file'
const PREFIXE_BROUILLON = 'brouillon.'
// Erreurs de CompteService qui ne disent rien du contenu : on réessaiera plus tard
const ERREURS_TEMPORAIRES = ['compte.erreur.reseau', 'compte.erreur.indisponible', 'compte.erreur.session']

export function erreurTemporaire(e: unknown): boolean {
  return ERREURS_TEMPORAIRES.includes((e as any)?.cle)
}

@Injectable({ providedIn: 'root' })
export class HorsLigneService {
  enLigne = true
  file: Operation[] = []
  envoiEnCours = false
  private gestionnaires = new Map<string, (donnees: any) => Promise<void>>()

  constructor(private zone: NgZone) {
    this.file = this.lireFile()
    this.enLigne = this.reseauDisponible()
    // Un seul surveillant de réseau dans l'application : celui-ci
    Connectivity.startMonitoring((type) => {
      const avant = this.enLigne
      this.zone.run(() => (this.enLigne = type !== Connectivity.connectionType.none))
      if (!avant && this.enLigne) this.synchroniser()
    })
  }

  get attente(): Operation[] {
    return enAttente(this.file)
  }

  get echecs(): Operation[] {
    return echecs(this.file)
  }

  // Chaque service déclare comment envoyer ses opérations (ex. CompteService pour « dossier »)
  gerer(type: string, envoyer: (donnees: any) => Promise<void>): void {
    this.gestionnaires.set(type, envoyer)
  }

  mettreEnFile(type: string, cle: string, donnees: any): void {
    this.enregistrer(ajouter(this.file, type, cle, donnees))
  }

  retirer(id: string): void {
    this.enregistrer(this.file.filter((o) => o.id !== id))
  }

  async synchroniser(): Promise<number> {
    if (this.envoiEnCours || !this.attente.length) return 0
    this.zone.run(() => (this.envoiEnCours = true))
    const depart = this.file
    try {
      const bilan = await vider(
        depart,
        (op) => {
          const envoyer = this.gestionnaires.get(op.type)
          return envoyer ? envoyer(op.donnees) : null
        },
        erreurTemporaire,
      )
      // Des opérations ont pu être ajoutées pendant l'envoi : on les garde, et la plus récente d'une clé gagne
      this.enregistrer(fusionner(depart, bilan.file, this.file))
      return bilan.envoyees
    } finally {
      this.zone.run(() => (this.envoiEnCours = false))
    }
  }

  // ---- Brouillons -------------------------------------------------------------------------------
  lireBrouillon<T>(cle: string): { valeur: T; date: string } | null {
    try {
      return JSON.parse(ApplicationSettings.getString(PREFIXE_BROUILLON + cle, '')) || null
    } catch {
      return null
    }
  }

  garderBrouillon(cle: string, valeur: unknown): void {
    ApplicationSettings.setString(PREFIXE_BROUILLON + cle, JSON.stringify({ valeur, date: new Date().toISOString() }))
  }

  effacerBrouillon(cle: string): void {
    ApplicationSettings.remove(PREFIXE_BROUILLON + cle)
  }

  // ---- Interne ----------------------------------------------------------------------------------
  private reseauDisponible(): boolean {
    try {
      return Connectivity.getConnectionType() !== Connectivity.connectionType.none
    } catch {
      return true
    }
  }

  private lireFile(): Operation[] {
    try {
      const f = JSON.parse(ApplicationSettings.getString(CLE_FILE, '[]'))
      return Array.isArray(f) ? f : []
    } catch {
      return []
    }
  }

  private enregistrer(file: Operation[]): void {
    this.zone.run(() => (this.file = file))
    ApplicationSettings.setString(CLE_FILE, JSON.stringify(file))
  }
}
