import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'

export interface Experience {
  id?: string
  poste: string
  organisation: string
  ville?: string
  debut: string // AAAA-MM-JJ
  fin?: string | null
  description?: string
  verifiee?: boolean
}

export interface Etude {
  id?: string
  etablissement: string
  diplome: string
  domaine?: string
  debut?: number
  fin?: number
  verifiee?: boolean
}

export interface Certification {
  id?: string
  nom: string
  organisme: string
  numero?: string
  obtenue_le?: string
  expire_le?: string
  url_verification?: string
}

export interface ProfilPro {
  id: string
  numero: string
  prenom: string
  nom: string
  ville: string
  titre: string
  aPropos: string
  disponibilite: 'disponible' | 'en_poste' | 'ouvert' | 'indisponible'
  visibilite: 'tous' | 'entreprises' | 'connexions'
  competences: string[]
  moi: boolean
  experiences: Experience[]
  etudes: Etude[]
  certifications: Certification[]
  badges: { cle: string; nom_fr: string; nom_en: string; date: string; code: string }[]
  // Laboratoires pratiques réussis (migration 0022) ; absent tant que la migration n'est pas installée
  laboratoires?: { code: string; titre_fr: string; titre_en: string; specialite: string; niveau: string; score: number; date: string; numero: string }[]
  // Badges de vérification (migration 0028) : identité, diplôme, certification, examen, entretien
  verifications?: { type: string; detail: string; specialite?: string; niveau?: string; date: string; par: string | null }[]
  recommandations: { auteur: string; relation: string; texte: string; date: string }[]
  connexions: number
  note: any
}

// Profil professionnel (migration 0011). Téléphone et courriel ne sont jamais exposés.
@Injectable({ providedIn: 'root' })
export class ProfilProService {
  constructor(private cs: CompteService) {}

  async profil(utilisateur?: string): Promise<ProfilPro> {
    const [p, verifications] = await Promise.all([
      this.cs.rpc('pro_profile', { p_user: utilisateur || null }),
      // Serveur sans la migration 0028 : la liste reste simplement vide
      this.cs.rpc('verification_badges', { p_user: utilisateur || null }).catch(() => []),
    ])
    return {
      verifications: verifications || [],
      id: p.id,
      numero: p.numero,
      prenom: p.prenom || '',
      nom: p.nom || '',
      ville: p.ville || '',
      titre: p.titre || '',
      aPropos: p.a_propos || '',
      disponibilite: p.disponibilite,
      visibilite: p.visibilite,
      competences: p.competences || [],
      moi: !!p.moi,
      experiences: p.experiences || [],
      etudes: p.etudes || [],
      certifications: p.certifications || [],
      badges: p.badges || [],
      recommandations: p.recommandations || [],
      connexions: Number(p.connexions || 0),
      note: p.note,
    }
  }

  // Présentation : upsert sur la clé user_id
  async enregistrerPresentation(d: { titre: string; a_propos: string; disponibilite: string; visibilite: string; competences: string[] }): Promise<void> {
    await this.cs.fusionner('pro_profiles?on_conflict=user_id', { ...d, user_id: this.cs.monId, updated_at: new Date().toISOString() })
  }

  ajouterExperience(e: Experience): Promise<any> {
    return this.cs.ecrire('POST', 'experiences', { poste: e.poste, organisation: e.organisation, ville: e.ville || null, debut: e.debut, fin: e.fin || null, description: e.description || null })
  }

  ajouterEtude(e: Etude): Promise<any> {
    return this.cs.ecrire('POST', 'educations', { etablissement: e.etablissement, diplome: e.diplome, domaine: e.domaine || null, debut: e.debut || null, fin: e.fin || null })
  }

  ajouterCertification(c: Certification): Promise<any> {
    return this.cs.ecrire('POST', 'certifications', {
      nom: c.nom,
      organisme: c.organisme,
      numero: c.numero || null,
      obtenue_le: c.obtenue_le || null,
      expire_le: c.expire_le || null,
      url_verification: c.url_verification || null,
    })
  }

  supprimer(table: 'experiences' | 'educations' | 'certifications', id: string): Promise<any> {
    return this.cs.supprimer(`${table}?id=eq.${id}`)
  }

  demanderConnexion(destinataire: string): Promise<any> {
    return this.cs.ecrire('POST', 'connections', { destinataire_id: destinataire })
  }

  // Texte du CV, partageable ou copiable (le PDF se fait depuis la feuille de partage)
  cv(p: ProfilPro, fr: boolean): string {
    const l: string[] = []
    l.push(`${p.prenom} ${p.nom}`.trim().toUpperCase())
    if (p.titre) l.push(p.titre)
    if (p.ville) l.push(p.ville)
    l.push(`SankoTalent ${p.numero}`)
    if (p.aPropos) l.push('', fr ? 'PROFIL' : 'PROFILE', p.aPropos)
    if (p.competences.length) l.push('', fr ? 'COMPÉTENCES' : 'SKILLS', p.competences.join(' · '))
    if (p.experiences.length) {
      l.push('', fr ? 'EXPÉRIENCE' : 'EXPERIENCE')
      for (const e of p.experiences) {
        const periode = `${e.debut.slice(0, 7)} – ${e.fin ? e.fin.slice(0, 7) : fr ? "aujourd'hui" : 'present'}`
        l.push(`${e.poste}, ${e.organisation}${e.ville ? ' (' + e.ville + ')' : ''} · ${periode}${e.verifiee ? (fr ? ' · vérifiée' : ' · verified') : ''}`)
        if (e.description) l.push(`  ${e.description}`)
      }
    }
    if (p.etudes.length) {
      l.push('', fr ? 'FORMATION' : 'EDUCATION')
      for (const e of p.etudes) l.push(`${e.diplome}${e.domaine ? ', ' + e.domaine : ''} — ${e.etablissement}${e.fin ? ' (' + e.fin + ')' : ''}`)
    }
    if (p.certifications.length || p.badges.length) {
      l.push('', 'CERTIFICATIONS')
      for (const c of p.certifications) l.push(`${c.nom} — ${c.organisme}${c.obtenue_le ? ' (' + c.obtenue_le.slice(0, 7) + ')' : ''}`)
      for (const b of p.badges) l.push(`${fr ? b.nom_fr : b.nom_en} — SankoTalent (${fr ? 'code' : 'code'} ${b.code})`)
    }
    return l.join('\n')
  }
}
