import { Injectable } from '@angular/core'
import { CompteService, ErreurCompte } from './compte.service'
import type { Texte } from './langue.service'

// Examens de compétences SankoTalent.
// Tout ce qui compte se passe sur le serveur : tirage des questions, chronomètre,
// correction et score. L'application n'a jamais accès aux bonnes réponses.

export interface Examen {
  id: string
  publicId: string
  titre: Texte
  specialite: string
  niveau: string
  duree: number
  nbQuestions: number
  seuil: number
  delaiJours: number
  maxTentatives: number
}

export interface Tentative {
  id: string
  publicId: string
  examenId: string
  statut: 'en_cours' | 'a_corriger' | 'corrigee' | 'annulee'
  pourcentage: number | null
  reussi: boolean | null
  debut: string
  echeance: string
}

export interface OptionQuestion {
  id: string
  libelle: Texte
}

export interface Question {
  id: string
  type: string
  theme: string
  points: number
  enonce: Texte
  options: OptionQuestion[]
  choix: string[]
  texte: string
}

export interface SessionExamen {
  termine: boolean
  publicId: string
  secondes: number
  questions: Question[]
}

export interface ResultatTheme {
  theme: string
  points: number
  max: number
}

export interface Resultat {
  publicId: string
  statut: string
  score: number
  max: number
  pourcentage: number
  reussi: boolean
  seuil: number
  themes: ResultatTheme[]
  // Migration 0030 : spécialité de l'examen et ressources conseillées pour les thèmes à revoir
  specialite?: string
  conseils?: { titre_fr: string; titre_en: string; fournisseur: string; url: string; gratuit: boolean; themes: string[] }[]
}

// Types corrigés automatiquement ; les autres attendent un évaluateur humain
export const TYPES_FERMES = ['choix_unique', 'choix_multiple', 'vrai_faux']

// Incidents qu'une application mobile peut constater elle-même
export type Incident = 'perte_focus' | 'deconnexion' | 'probleme_technique_signale'

export interface EtatExamen {
  etat: 'en_cours' | 'termine' | 'disponible' | 'epuise' | 'ferme'
  tentative?: string
  seconds_left?: number
  prochaine_tentative?: string
}

@Injectable({ providedIn: 'root' })
export class ExamensService {
  constructor(private cs: CompteService) {}

  async examens(): Promise<Examen[]> {
    const lignes = await this.cs.lire(
      'exams?select=id,public_id,title_fr,title_en,specialization,level,duration_minutes,question_count,pass_mark,retake_days,max_attempts&active=eq.true',
    )
    return (lignes || []).map((e: any) => ({
      id: e.id,
      publicId: e.public_id,
      titre: { fr: e.title_fr, en: e.title_en },
      specialite: e.specialization,
      niveau: e.level,
      duree: e.duration_minutes,
      nbQuestions: e.question_count,
      seuil: e.pass_mark,
      delaiJours: e.retake_days,
      maxTentatives: e.max_attempts,
    }))
  }

  // Mes tentatives, de la plus récente à la plus ancienne
  async tentatives(): Promise<Tentative[]> {
    const lignes = await this.cs.lire(
      'exam_attempts?select=id,public_id,exam_id,status,percent,passed,started_at,deadline&order=started_at.desc',
    )
    return (lignes || []).map((t: any) => ({
      id: t.id,
      publicId: t.public_id,
      examenId: t.exam_id,
      statut: t.status,
      pourcentage: t.percent === null ? null : Number(t.percent),
      reussi: t.passed,
      debut: t.started_at,
      echeance: t.deadline,
    }))
  }

  // Démarre une tentative et renvoie son identifiant
  // État de mon examen (serveur, migration 0056, docs/REPRISE_EXAMEN.md du site) : tentative en cours à reprendre,
  // examen terminé, disponible, épuisé ou fermé. Lu avant « Commencer » pour ne jamais rouvrir le dialogue des règles
  // sur une tentative déjà en cours.
  etat(examenId: string): Promise<EtatExamen> {
    return this.cs.rpc('mon_etat_examen', { p_exam: examenId })
  }

  demarrer(examenId: string): Promise<string> {
    return this.cs.rpc('start_attempt', { p_exam: examenId })
  }

  async session(tentativeId: string): Promise<SessionExamen> {
    const r = await this.cs.rpc('get_attempt_questions', { p_attempt: tentativeId })
    if (!r || r.termine) return { termine: true, publicId: r?.attempt || '', secondes: 0, questions: [] }
    return {
      termine: false,
      publicId: r.attempt,
      secondes: Number(r.seconds_left) || 0,
      questions: (r.questions || []).map((q: any) => ({
        id: q.id,
        type: q.type,
        theme: q.theme,
        points: Number(q.points),
        enonce: { fr: q.statement_fr, en: q.statement_en },
        options: (q.options || []).map((o: any) => ({ id: o.id, libelle: { fr: o.label_fr, en: o.label_en } })),
        choix: q.answer?.selected || [],
        texte: q.answer?.text || '',
      })),
    }
  }

  // Présence toutes les 30 s (migration 0026) : après une coupure, le serveur rend le temps perdu.
  // Renvoie le temps restant selon le serveur, ou null si le réseau ne répond pas.
  async presence(tentativeId: string): Promise<{ enCours: boolean; secondes: number } | null> {
    try {
      const r = await this.cs.rpc('attempt_heartbeat', { p_attempt: tentativeId })
      return { enCours: r?.status === 'en_cours', secondes: Number(r?.seconds_left) || 0 }
    } catch {
      return null
    }
  }

  // Renvoie « ok », ou « temps_ecoule » quand le chronomètre du serveur est dépassé
  sauvegarder(tentativeId: string, q: Question): Promise<string> {
    return this.cs.rpc('save_answer', {
      p_attempt: tentativeId,
      p_question: q.id,
      p_options: TYPES_FERMES.includes(q.type) ? q.choix : [],
      p_text: TYPES_FERMES.includes(q.type) ? null : q.texte || null,
    })
  }

  async soumettre(tentativeId: string): Promise<void> {
    try {
      await this.cs.rpc('submit_attempt', { p_attempt: tentativeId })
    } catch (e) {
      // Le serveur a peut-être déjà remis la copie à la fin du temps : ce n'est pas une erreur
      if (!(e instanceof ErreurCompte && e.detail.startsWith('Tentative déjà soumise'))) throw e
    }
  }

  // Examen d'une de mes tentatives (lecture limitée à mes propres tentatives par le serveur)
  async examenDeTentative(tentativeId: string): Promise<string> {
    const l = await this.cs.lire(`exam_attempts?select=exam_id&id=eq.${encodeURIComponent(tentativeId)}`)
    return l?.[0]?.exam_id || ''
  }

  async resultat(tentativeId: string): Promise<Resultat> {
    const r = await this.cs.rpc('my_attempt_result', { p_attempt: tentativeId })
    return {
      publicId: r?.attempt || '',
      statut: r?.status || '',
      score: Number(r?.score) || 0,
      max: Number(r?.max_score) || 0,
      pourcentage: Number(r?.percent) || 0,
      reussi: !!r?.passed,
      seuil: Number(r?.pass_mark) || 0,
      themes: (r?.themes || []).map((t: any) => ({ theme: t.theme, points: Number(t.points), max: Number(t.max) })),
      specialite: r?.specialite || '',
      conseils: r?.conseils || [],
    }
  }

  // Journal d'incidents : l'application signale, un humain décide (section 9 du cahier des charges)
  signaler(tentativeId: string, type: Incident, dureeSecondes: number): Promise<void> {
    return this.cs
      .rpc('log_exam_event', { p_attempt: tentativeId, p_type: type, p_duration: Math.max(0, Math.round(dureeSecondes)), p_details: { source: 'mobile' } })
      .then(() => undefined)
  }

  // Traduit un refus du serveur en clé de langue ; {date} est remplacée à l'affichage
  messageErreur(e: unknown): { cle: string; date: string } {
    if (!(e instanceof ErreurCompte)) return { cle: 'compte.erreur.inconnue', date: '' }
    const d = e.detail
    if (d.startsWith('Nouvelle tentative possible')) return { cle: 'examen.erreur.delai', date: d.split(' ').pop() || '' }
    if (d.startsWith('Nombre maximal')) return { cle: 'examen.erreur.max', date: '' }
    if (d.startsWith('Une tentative est déjà en cours')) return { cle: 'examen.erreur.enCours', date: '' }
    if (d.startsWith('Banque de questions')) return { cle: 'examen.erreur.banque', date: '' }
    if (d.startsWith('Examen introuvable')) return { cle: 'examen.erreur.ferme', date: '' }
    return { cle: e.cle, date: '' }
  }
}
