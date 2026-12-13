import { Injectable } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'
import { CLE_DEMANDES_VUES, CompteService, ErreurCompte } from './compte.service'
import { lireOctets } from './fichiers'
import { Cote, DemandeService, PHOTOS_MAX } from './demandes-service'

// Demande de service d'un particulier (migration 0058, serveur de test).
// Le serveur vérifie chaque étape (qui, quel statut, limites) ; l'app ne fait que présenter.
@Injectable({ providedIn: 'root' })
export class ServicesParticulierService {
  constructor(private cs: CompteService) {}

  // Date de la copie montrée sans réseau, ou null quand les données viennent du serveur
  copieDu: string | null = null

  // Dernière liste lue gardée par compte et par côté ; sans réseau seulement, cette copie est rendue
  async liste(cote: Cote): Promise<DemandeService[]> {
    const cle = `${this.cs.monId}:${cote}`
    const copies = this.copies()
    try {
      const l = (await this.cs.rpc('my_client_requests', { p_cote: cote })) || []
      copies[cle] = { date: new Date().toISOString(), liste: l }
      ApplicationSettings.setString(CLE_DEMANDES_VUES, JSON.stringify(copies))
      this.copieDu = null
      return l
    } catch (e) {
      const copie = e instanceof ErreurCompte && e.cle === 'compte.erreur.reseau' ? copies[cle] : null
      if (!copie) throw e
      this.copieDu = copie.date
      return copie.liste
    }
  }

  private copies(): Record<string, { date: string; liste: DemandeService[] }> {
    try {
      return JSON.parse(ApplicationSettings.getString(CLE_DEMANDES_VUES, '{}')) || {}
    } catch {
      return {}
    }
  }

  // Une demande et le côté de la personne connectée (lien d'une notification)
  async une(id: string): Promise<{ d: DemandeService; cote: Cote } | null> {
    const [client, pro] = await Promise.all([this.liste('client'), this.liste('professionnel')])
    const c = client.find((x) => x.id === id)
    if (c) return { d: c, cote: 'client' }
    const p = pro.find((x) => x.id === id)
    return p ? { d: p, cote: 'professionnel' } : null
  }

  // Crée la demande, puis dépose les photos (JPEG déjà réduits) dans l'espace privé « demandes ».
  // Une photo refusée n'annule pas la demande : le nombre de photos envoyées est renvoyé.
  async creer(talent: string, d: Record<string, unknown>, photos: string[]): Promise<{ id: string; numero: string; photos: number }> {
    const r = await this.cs.rpc('create_client_request', { p_talent: talent, p_specialite: null, ...d })
    let envoyees = 0
    for (const [i, chemin] of photos.slice(0, PHOTOS_MAX).entries()) {
      const p = `${r.id}/photo-${Date.now()}-${i}.jpg`
      try {
        await this.cs.deposerFichier('demandes', p, lireOctets(chemin), 'image/jpeg')
        await this.cs.rpc('add_client_request_photo', { p_request: r.id, p_path: p })
        envoyees++
      } catch {
        // photo suivante
      }
    }
    return { id: r.id, numero: r.numero, photos: envoyees }
  }

  repondre(id: string, r: Record<string, unknown>): Promise<string> {
    return this.cs.rpc('respond_client_request', { p_request: id, ...r })
  }

  reserver(id: string, rdv: Date): Promise<any> {
    return this.cs.rpc('confirm_client_request', { p_request: id, p_rdv: rdv.toISOString() })
  }

  terminer(id: string): Promise<any> {
    return this.cs.rpc('complete_client_request', { p_request: id })
  }

  annuler(id: string, raison: string | null): Promise<any> {
    return this.cs.rpc('cancel_client_request', { p_request: id, p_raison: raison })
  }

  async photos(chemins: string[]): Promise<string[]> {
    const urls: string[] = []
    for (const c of chemins) {
      try {
        urls.push(await this.cs.urlSignee('demandes', c))
      } catch {
        // photo inaccessible : ignorée
      }
    }
    return urls
  }

  // PAIEMENT SIMULÉ (règle 18) : rien n'est envoyé ni débité ; seule une marque locale est gardée
  paiementSimule(id: string): boolean {
    return ApplicationSettings.getBoolean('srv.paiementSimule.' + id, false)
  }

  simulerPaiement(id: string): void {
    ApplicationSettings.setBoolean('srv.paiementSimule.' + id, true)
  }
}
