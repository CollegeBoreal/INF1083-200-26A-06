import { Injectable, NgZone } from '@angular/core'
import { EtatBadge, etatBadge } from './etat-badge'
import { CompteService } from './compte.service'
import type { Texte } from './langue.service'

// « Mon espace » : notifications, badges, assistance 24/7 et portail étudiant.
// Chaque lecture passe par les règles d'accès de la base : on ne voit que ses propres lignes.

export interface Notification {
  id: number
  type: string
  titre: Texte
  corps: Texte
  date: string
  lue: boolean
  // Traduction en langue nationale (migration 0036), quand une phrase relue existe
  titreLocal?: string
  corpsLocal?: string
  langueLocale?: string
  // Chemin dans l'application fourni par le serveur (ex. 'examens/ST-EXA-…'), s'il y en a un
  lien?: string
}

export interface Badge {
  cle: string
  nom: Texte
  famille: string
  date: string
  jeton: string
  numero: string // numéro public ST-BDG-… (export Open Badges 3.0)
  etat: EtatBadge // serveur 0066 : un badge révoqué ou expiré n'a ni code ni export
  expireLe: string | null
  revoqueLe: string | null
  motif: string | null
  obtenuPar: string | null // serveur 0071 : « obtenu par la certification X »
}

export interface Ticket {
  id: string
  publicId: string
  sujet: string
  categorie: string
  gravite: string
  statut: string
  echeance: string
  satisfaction: number | null
  date: string
}

export interface MessageTicket {
  id: number
  moi: boolean
  texte: string
  date: string
}

export interface Note {
  item: string
  score: number
  max: number
  commentaire: string
}

export interface Inscription {
  id: string
  publicId: string
  statut: string
  code: string
  titre: Texte
  debut: string
  fin: string
  mode: string
  ville: string
  sessionId: string
  notes: Note[]
  presences: number
  seances: number
}

export const CATEGORIES_TICKET = ['compte', 'paiement', 'examen', 'formation', 'mission', 'securite', 'avis', 'autre']

@Injectable({ providedIn: 'root' })
export class EspaceService {
  nonLues = 0

  constructor(private cs: CompteService, private zone: NgZone) {}

  // ---- Notifications ----
  async notifications(): Promise<Notification[]> {
    const l = await this.cs.lire('notifications?select=id,kind,title_fr,title_en,body_fr,body_en,title_local,body_local,langue_locale,link,created_at,read_at&order=created_at.desc&limit=50')
    const liste: Notification[] = (l || []).map((n: any) => ({
      id: n.id,
      type: n.kind,
      titre: { fr: n.title_fr, en: n.title_en },
      corps: { fr: n.body_fr || '', en: n.body_en || '' },
      date: n.created_at,
      lue: !!n.read_at,
      titreLocal: n.title_local || undefined,
      corpsLocal: n.body_local || undefined,
      langueLocale: n.langue_locale || undefined,
      lien: n.link || undefined,
    }))
    this.zone.run(() => (this.nonLues = liste.filter((n) => !n.lue).length))
    return liste
  }

  // Langue des notifications : null = langue de l'application
  async langueNotifications(): Promise<string | null> {
    const l = await this.cs.lire(`profiles?select=notification_language&id=eq.${this.cs.monId}`)
    return (l || [])[0]?.notification_language || null
  }

  choisirLangueNotifications(langue: string | null): Promise<unknown> {
    return this.cs.rpc('set_notification_language', { p_langue: langue })
  }

  async compterNonLues(): Promise<void> {
    try {
      const l = await this.cs.lire('notifications?select=id&read_at=is.null&limit=99')
      this.zone.run(() => (this.nonLues = (l || []).length))
    } catch {
      this.zone.run(() => (this.nonLues = 0))
    }
  }

  async toutMarquerLu(): Promise<void> {
    await this.cs.rpc('mark_notifications_read')
    this.zone.run(() => (this.nonLues = 0))
  }

  // ---- Badges ----
  async badges(): Promise<Badge[]> {
    // Un badge révoqué quitte badge_awards (table badge_revocations, réservée à l'administration) :
    // seule pro_profile le renvoie encore, avec revoque_le et motif (serveur 0066).
    const [l, fiche] = await Promise.all([
      this.cs.lire('badge_awards?select=badge_key,awarded_at,expires_at,verification_token,public_id,obtenu_par:evidence->>certification,def:badge_definitions(name_fr,name_en,kind)&order=awarded_at.desc'),
      this.cs.rpc('pro_profile', { p_user: null }).catch(() => null),
    ])
    const actifs: Badge[] = (l || []).map((b: any) => ({
      cle: b.badge_key,
      nom: { fr: b.def?.name_fr || b.badge_key, en: b.def?.name_en || b.badge_key },
      famille: b.def?.kind || '',
      date: b.awarded_at,
      jeton: b.verification_token,
      numero: b.public_id || '',
      etat: etatBadge({ expire_le: b.expires_at }),
      expireLe: b.expires_at || null,
      revoqueLe: null,
      motif: null,
      obtenuPar: b.obtenu_par || null,
    }))
    const revoques: Badge[] = (fiche?.badges || [])
      .filter((b: any) => b.revoque_le)
      .map((b: any) => ({
        cle: b.cle,
        nom: { fr: b.nom_fr || b.cle, en: b.nom_en || b.cle },
        famille: '',
        date: b.date,
        jeton: '',
        numero: '',
        etat: 'revoque' as EtatBadge,
        expireLe: b.expire_le || null,
        revoqueLe: b.revoque_le,
        motif: b.motif || null,
        obtenuPar: b.obtenu_par || null,
      }))
    return [...actifs, ...revoques]
  }

  // Vérification publique : la même que celle qu'utiliserait un employeur
  verifierBadge(jeton: string): Promise<any> {
    return this.cs.rpc('verify_badge', { p_token: jeton })
  }

  // ---- Assistance 24/7 ----
  async tickets(): Promise<Ticket[]> {
    const l = await this.cs.lire('support_tickets?select=id,public_id,subject,category,severity,status,first_reply_due,satisfaction,created_at&order=created_at.desc')
    return (l || []).map((t: any) => ({
      id: t.id,
      publicId: t.public_id,
      sujet: t.subject,
      categorie: t.category,
      gravite: t.severity,
      statut: t.status,
      echeance: t.first_reply_due,
      satisfaction: t.satisfaction,
      date: t.created_at,
    }))
  }

  async ticket(id: string): Promise<Ticket> {
    return (await this.tickets()).find((t) => t.id === id) || null
  }

  // Ouvre un ticket ; le serveur fixe le numéro, la gravité minimale et l'échéance de réponse
  async ouvrirTicket(sujet: string, categorie: string, message: string): Promise<string> {
    const r = await this.cs.ecrire('POST', 'support_tickets', { subject: sujet.trim(), category: categorie })
    const id = r?.[0]?.id
    if (!id) throw new Error('ticket')
    await this.cs.ecrire('POST', 'ticket_messages', { ticket_id: id, body: message.trim() })
    return id
  }

  async messages(ticketId: string): Promise<MessageTicket[]> {
    const l = await this.cs.lire(`ticket_messages?select=id,author_id,body,created_at&ticket_id=eq.${ticketId}&order=created_at.asc`)
    return (l || []).map((m: any) => ({ id: m.id, moi: m.author_id === this.cs.monId, texte: m.body, date: m.created_at }))
  }

  repondre(ticketId: string, texte: string): Promise<any> {
    return this.cs.ecrire('POST', 'ticket_messages', { ticket_id: ticketId, body: texte.trim() })
  }

  fermerTicket(ticketId: string, note: number): Promise<any> {
    return this.cs.rpc('close_ticket', { p_ticket: ticketId, p_satisfaction: note })
  }

  // ---- Portail étudiant ----
  async inscriptions(): Promise<Inscription[]> {
    const [ins, notes, presences] = await Promise.all([
      this.cs.lire(
        'enrollments?select=id,public_id,status,session_id,session:training_sessions(starts_on,ends_on,mode,city,training:trainings(code,title_fr,title_en))&order=created_at.desc',
      ),
      this.cs.lire('grades?select=enrollment_id,item,score,max_score,comment&order=graded_at.asc'),
      this.cs.lire(`attendance?select=session_id,present&learner_id=eq.${this.cs.monId}`),
    ])
    return (ins || []).map((e: any) => {
      const p = (presences || []).filter((a: any) => a.session_id === e.session_id)
      return {
        id: e.id,
        publicId: e.public_id,
        statut: e.status,
        sessionId: e.session_id,
        code: e.session?.training?.code || '',
        titre: { fr: e.session?.training?.title_fr || '', en: e.session?.training?.title_en || '' },
        debut: e.session?.starts_on || '',
        fin: e.session?.ends_on || '',
        mode: e.session?.mode || '',
        ville: e.session?.city || '',
        notes: (notes || [])
          .filter((n: any) => n.enrollment_id === e.id)
          .map((n: any) => ({ item: n.item, score: Number(n.score), max: Number(n.max_score), commentaire: n.comment || '' })),
        presences: p.filter((a: any) => a.present).length,
        seances: p.length,
      }
    })
  }

  // Annulation par l'apprenant (autorisée par le serveur ; un remboursement passe par l'assistance)
  annulerInscription(id: string): Promise<any> {
    return this.cs.ecrire('PATCH', `enrollments?id=eq.${id}`, { status: 'annulee' })
  }
}
