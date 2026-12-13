import { Injectable } from '@angular/core'
import { path } from '@nativescript/core'
import { CompteService } from './compte.service'
import { choisirPdf, dossierTemporaire, lireOctets } from './fichiers'

// Portail de l'apprenant (section 52, migration 0053). Toutes les règles sont au serveur :
// inscrit confirmé = lecture et rendu ; formateur de la session ou administration = gestion.
export const ESPACE_FORMATIONS = 'formations'
export const ONGLETS_PORTAIL = ['modules', 'devoirs', 'annonces', 'absences'] as const
export type OngletPortail = (typeof ONGLETS_PORTAIL)[number]
export const TYPES_DEVOIR = ['travail', 'laboratoire', 'examen_blanc'] as const

// État d'un devoir pour l'apprenant : à rendre, en retard (échéance passée, rien rendu), rendu ou corrigé
export function etatDevoir(d: { echeance: string; mon_rendu?: { statut: string } | null }, maintenant: number): 'a_rendre' | 'en_retard' | 'rendu' | 'corrige' {
  if (d?.mon_rendu?.statut === 'corrige') return 'corrige'
  if (d?.mon_rendu) return 'rendu'
  return Date.parse(d.echeance) < maintenant ? 'en_retard' : 'a_rendre'
}

// Lien accepté par le serveur : https seulement, 500 caractères au plus
export function lienValide(lien: string): boolean {
  const l = (lien || '').trim()
  return /^https:\/\/[^\s]+$/.test(l) && l.length <= 500
}

// Chemin d'un fichier dans MON dossier de l'espace « formations » : <uid>/portail/<horodatage>-<nom nettoyé>
export function cheminPortail(uid: string, nom: string, horodatage: number): string {
  const propre = (nom || 'fichier.pdf').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_').slice(-80)
  return `${uid}/portail/${horodatage}-${propre}`
}

// Date locale au format AAAA-MM-JJ (dates des cours envoyées au serveur)
export function dateIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

@Injectable({ providedIn: 'root' })
export class PortailService {
  constructor(private cs: CompteService) {}

  // Sessions où je suis inscrit (confirmé ou terminé) ou formateur
  mesSessions(): Promise<any[]> {
    return this.cs.rpc('mes_sessions_portail').then((l) => l || [])
  }

  portail(session: string): Promise<any> {
    return this.cs.rpc('portail_session', { p_session: session })
  }

  // Choisit un PDF et le dépose dans mon dossier ; renvoie son chemin, ou null si annulé
  async deposerPdf(): Promise<string | null> {
    const f = await choisirPdf()
    if (!f) return null
    const chemin = cheminPortail(this.cs.monId, f.nom, Date.now())
    await this.cs.deposerFichier(ESPACE_FORMATIONS, chemin, lireOctets(f.chemin), f.mime)
    return chemin
  }

  // Télécharge un support, un rendu ou un justificatif (le serveur vérifie le droit de lecture)
  telecharger(chemin: string): Promise<string> {
    const nom = chemin.split('/').pop() || 'fichier'
    return this.cs.telechargerFichier(ESPACE_FORMATIONS, chemin, path.join(dossierTemporaire().path, nom))
  }

  // ---- Apprenant ----
  rendre(devoir: string, texte: string, lien: string, chemin: string | null): Promise<any> {
    if (lien && !lienValide(lien)) return Promise.reject(new Error('lien'))
    return this.cs.rpc('rendre_devoir', { p_assignment: devoir, p_texte: (texte || '').trim() || null, p_lien: (lien || '').trim() || null, p_chemin: chemin })
  }

  justifier(session: string, date: string, motif: string, chemin: string | null): Promise<any> {
    return this.cs.rpc('justifier_absence', { p_session: session, p_date: date, p_motif: motif.trim(), p_chemin: chemin })
  }

  // ---- Formateur ----
  ajouterModule(session: string, titre: string, description: string, lien: string): Promise<any> {
    if (lien && !lienValide(lien)) return Promise.reject(new Error('lien'))
    return this.cs.rpc('ajouter_module', { p_session: session, p_titre: titre.trim(), p_description: description || null, p_lien: (lien || '').trim() || null })
  }

  creerDevoir(session: string, titre: string, consignes: string, type: string, echeance: Date, noteMax: number): Promise<any> {
    return this.cs.rpc('creer_devoir', { p_session: session, p_titre: titre.trim(), p_consignes: consignes || null, p_type: type, p_echeance: echeance.toISOString(), p_note_max: noteMax })
  }

  corriger(rendu: string, note: number, commentaire: string): Promise<any> {
    return this.cs.rpc('corriger_rendu', { p_submission: rendu, p_note: note, p_commentaire: commentaire || null })
  }

  publierAnnonce(session: string, titre: string, corps: string): Promise<any> {
    return this.cs.rpc('publier_annonce', { p_session: session, p_titre: titre.trim(), p_corps: corps.trim() })
  }

  signalerChangement(session: string, date: string, type: 'annule' | 'deplace', motif: string, nouvelleDate: string | null, lieu: string | null): Promise<any> {
    return this.cs.rpc('signaler_changement_cours', { p_session: session, p_date: date, p_type: type, p_motif: motif.trim(), p_nouvelle_date: nouvelleDate, p_nouveau_lieu: lieu })
  }

  decider(justification: string, acceptee: boolean, motif: string): Promise<any> {
    return this.cs.rpc('decider_justification', { p_justification: justification, p_acceptee: acceptee, p_motif: motif || null })
  }
}
