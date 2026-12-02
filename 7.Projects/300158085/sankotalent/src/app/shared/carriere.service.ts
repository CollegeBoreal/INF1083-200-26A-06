import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'

// Opportunités des entreprises et programme de stages (migration 0016)
@Injectable({ providedIn: 'root' })
export class CarriereService {
  constructor(private cs: CompteService) {}

  // ---------- Candidat ----------
  ouvertes(type: string | null = null): Promise<any[]> {
    return this.cs.rpc('open_opportunities', { p_type: type, p_specialite: null }).then((l) => l || [])
  }

  postuler(opportunite: string, message: string): Promise<string> {
    return this.cs.rpc('apply_to_opportunity', { p_opportunity: opportunite, p_message: message.trim() || null })
  }

  mesCandidatures(): Promise<any[]> {
    return this.cs
      .lire(`opportunity_applications?select=id,public_id,statut,created_at,opportunite:opportunities(titre,type,ville)&candidat_id=eq.${this.cs.monId}&order=created_at.desc`)
      .then((l) => l || [])
  }

  retirer(candidature: string): Promise<void> {
    return this.cs.rpc('update_opportunity_application', { p_application: candidature, p_statut: 'retiree', p_note: null })
  }

  // ---------- Entreprise ----------
  async mesEntreprises(): Promise<{ id: string; nom: string; verifiee: boolean }[]> {
    const l = await this.cs.lire(`company_members?select=company:companies(id,name,verification)&user_id=eq.${this.cs.monId}`)
    return (l || []).filter((x: any) => x.company).map((x: any) => ({ id: x.company.id, nom: x.company.name, verifiee: x.company.verification === 'verifiee' }))
  }

  // Enregistrer son entreprise : statut « en attente » jusqu'à la vérification par SANKOVEYA
  creerEntreprise(e: { name: string; rccm: string; id_nat: string; city: string; province: string }): Promise<any> {
    return this.cs.ecrire('POST', 'companies', {
      name: e.name.trim(), rccm: e.rccm.trim() || null, id_nat: e.id_nat.trim() || null, city: e.city.trim() || null, province: e.province.trim() || null,
    })
  }

  async mesOffres(entreprises: string[]): Promise<any[]> {
    if (!entreprises.length) return []
    const l = await this.cs.lire(
      `opportunities?select=id,public_id,type,titre,description,ville,mode_travail,remuneration,date_limite,statut,company_id,specialization,niveau` +
        `&company_id=in.(${entreprises.join(',')})&order=created_at.desc`,
    )
    return l || []
  }

  creerOffre(o: Record<string, unknown>): Promise<any> {
    return this.cs.ecrire('POST', 'opportunities', o)
  }

  changerStatutOffre(id: string, statut: 'publiee' | 'fermee' | 'pourvue'): Promise<any> {
    return this.cs.ecrire('PATCH', `opportunities?id=eq.${id}`, { statut })
  }

  candidats(offre: string): Promise<any[]> {
    return this.cs.rpc('opportunity_applicants', { p_opportunity: offre }).then((l) => l || [])
  }

  // Talents qui n'ont pas postulé, classés par score de correspondance (migration 0027)
  // « Revoir un test » (migration 0034)
  copiesPartageables(): Promise<{ copies: any[]; entreprises: any[] }> {
    return this.cs.rpc('my_shareable_attempts').then((r: any) => r || { copies: [], entreprises: [] })
  }

  partagerCopie(copie: string, entreprise: string, partager: boolean): Promise<unknown> {
    return this.cs.rpc(partager ? 'share_attempt' : 'unshare_attempt', { p_attempt: copie, p_company: entreprise })
  }

  copiesRecues(): Promise<any[]> {
    return this.cs.rpc('shared_attempts_for_company').then((l: any) => l || [])
  }

  suggestions(offre: string): Promise<any[]> {
    return this.cs.rpc('opportunity_suggestions', { p_opportunity: offre }).then((l) => l || [])
  }

  decider(candidature: string, statut: string, note: string | null = null): Promise<void> {
    return this.cs.rpc('update_opportunity_application', { p_application: candidature, p_statut: statut, p_note: note })
  }

  // ---------- Stages ----------
  monStage(): Promise<{ stages: any[]; promotions_ouvertes: any[] }> {
    return this.cs.rpc('my_internship').then((r) => r || { stages: [], promotions_ouvertes: [] })
  }

  postulerStage(promotion: string, motivation: string, specialite: string | null): Promise<string> {
    return this.cs.rpc('apply_internship', { p_cohort: promotion, p_motivation: motivation.trim(), p_specialite: specialite })
  }

  presence(stage: string, jour: string, present: boolean, heures = 8): Promise<void> {
    return this.cs.rpc('record_attendance', { p_internship: stage, p_jour: jour, p_present: present, p_heures: heures })
  }

  rapport(stage: string, semaine: string, realise: string, difficultes: string): Promise<void> {
    return this.cs.rpc('submit_weekly_report', { p_internship: stage, p_semaine: semaine, p_realise: realise.trim(), p_difficultes: difficultes.trim() || null })
  }

  commenter(rapport: string, commentaire: string, progression: number): Promise<void> {
    return this.cs.rpc('review_weekly_report', { p_report: rapport, p_commentaire: commentaire.trim(), p_progression: progression })
  }
}
