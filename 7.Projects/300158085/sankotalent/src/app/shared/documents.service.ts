import { Injectable } from '@angular/core'
import { path } from '@nativescript/core'
import { CompteService, ErreurCompte } from './compte.service'
import { dossierTemporaire, lireOctets } from './fichiers'

export type TypeDocument = 'cv' | 'diplome' | 'releve_notes' | 'certification' | 'portfolio' | 'video_presentation' | 'autre'

export interface DocumentPrive {
  id: string
  numero: string
  type: TypeDocument
  titre: string
  chemin: string
  mime: string
  taille: number
  duree: number | null
  partage: boolean
  statut: 'soumis' | 'verifie' | 'refuse'
  motif: string | null
  date: string
  lien: string | null
}

const ESPACE = 'documents'
export const TAILLE_MAX = 50 * 1024 * 1024
export const DUREE_MAX = 300

// Documents privés (migration 0015) : le fichier va dans l'espace privé, la fiche dans la table.
@Injectable({ providedIn: 'root' })
export class DocumentsService {
  constructor(private cs: CompteService) {}

  async liste(): Promise<DocumentPrive[]> {
    const l = await this.cs.lire(
      `documents?select=id,public_id,type,titre,chemin,mime,taille_octets,duree_secondes,partage_entreprises,statut,motif_refus,created_at,` +
        `education:educations(diplome,etablissement),certification:certifications(nom,organisme)&owner_id=eq.${this.cs.monId}&order=created_at.desc`,
    )
    return (l || []).map((d: any) => ({
      id: d.id,
      numero: d.public_id,
      type: d.type,
      titre: d.titre,
      chemin: d.chemin,
      mime: d.mime,
      taille: Number(d.taille_octets),
      duree: d.duree_secondes,
      partage: d.partage_entreprises,
      statut: d.statut,
      motif: d.motif_refus,
      date: d.created_at,
      lien: d.education ? `${d.education.diplome} — ${d.education.etablissement}` : d.certification ? `${d.certification.nom} — ${d.certification.organisme}` : null,
    }))
  }

  // Études et certifications du profil, pour rattacher un diplôme ou un certificat
  async rattachements(): Promise<{ etudes: { id: string; libelle: string }[]; certifications: { id: string; libelle: string }[] }> {
    const [e, c] = await Promise.all([
      this.cs.lire(`educations?select=id,diplome,etablissement&user_id=eq.${this.cs.monId}`),
      this.cs.lire(`certifications?select=id,nom,organisme&user_id=eq.${this.cs.monId}`),
    ])
    return {
      etudes: (e || []).map((x: any) => ({ id: x.id, libelle: `${x.diplome} — ${x.etablissement}` })),
      certifications: (c || []).map((x: any) => ({ id: x.id, libelle: `${x.nom} — ${x.organisme}` })),
    }
  }

  async deposer(d: {
    type: TypeDocument
    titre: string
    cheminLocal: string
    mime: string
    taille: number
    duree?: number | null
    partage?: boolean
    educationId?: string | null
    certificationId?: string | null
  }): Promise<void> {
    if (d.taille > TAILLE_MAX) throw new ErreurCompte('documents.erreur.taille')
    if (d.type === 'video_presentation' && (d.duree || 0) > DUREE_MAX) throw new ErreurCompte('documents.erreur.duree')
    const ext = d.mime === 'application/pdf' ? 'pdf' : d.mime === 'image/png' ? 'png' : d.mime.startsWith('image/') ? 'jpg' : d.mime === 'video/quicktime' ? 'mov' : 'mp4'
    const chemin = `${this.cs.monId}/${d.type}-${Date.now()}.${ext}`
    // Le nouveau fichier est d'abord déposé ; l'ancien CV ou l'ancienne vidéo n'est retiré qu'ensuite,
    // pour ne jamais rester sans document si l'envoi échoue
    await this.cs.deposerFichier(ESPACE, chemin, lireOctets(d.cheminLocal), d.mime)
    if (d.type === 'cv' || d.type === 'video_presentation') {
      const anciens = (await this.liste()).filter((x) => x.type === d.type)
      for (const a of anciens) await this.supprimer(a)
    }
    try {
      await this.cs.ecrire('POST', 'documents', {
        type: d.type,
        titre: d.titre.trim().slice(0, 120),
        chemin,
        mime: d.mime,
        taille_octets: d.taille,
        duree_secondes: d.type === 'video_presentation' ? Math.max(1, Math.round(d.duree || 1)) : null,
        partage_entreprises: !!d.partage && ['cv', 'video_presentation', 'portfolio'].includes(d.type),
        education_id: d.educationId || null,
        certification_id: d.certificationId || null,
      })
    } catch (e) {
      // La fiche a été refusée : on ne laisse pas de fichier orphelin
      await this.cs.supprimerFichier(ESPACE, chemin).catch(() => undefined)
      throw e
    }
  }

  async changerPartage(doc: DocumentPrive, partage: boolean): Promise<void> {
    await this.cs.ecrire('PATCH', `documents?id=eq.${doc.id}`, { partage_entreprises: partage })
  }

  async supprimer(doc: DocumentPrive): Promise<void> {
    await this.cs.supprimerFichier(ESPACE, doc.chemin).catch(() => undefined)
    await this.cs.supprimer(`documents?id=eq.${doc.id}`)
  }

  // Télécharge le fichier dans le dossier temporaire et renvoie son chemin local
  async telecharger(doc: DocumentPrive): Promise<string> {
    const nom = doc.chemin.split('/').pop() || 'document'
    return this.cs.telechargerFichier(ESPACE, doc.chemin, path.join(dossierTemporaire().path, nom))
  }
}
