import { Injectable } from '@angular/core'
import { ImageSource } from '@nativescript/core'
import qrcode from 'qrcode-generator'
import { CompteService } from './compte.service'

// Inscriptions en ligne, paiement simulé et fiches de paie vérifiables.
// Le serveur fixe toujours le montant : l'application n'envoie jamais de prix.

export interface SessionFormation {
  id: string
  debut: string
  fin: string
  mode: string
  ville: string
  places: number
  statut: string
}

export interface OffreFormation {
  trainingId: string
  code: string
  prix: number
  sessions: SessionFormation[]
}

export interface MonInscription {
  id: string
  publicId: string
  statut: string
  sessionId: string
}

export interface Recu {
  paiement: string
  statut: string
  montant: number
  devise: string
  reference: string
  date: string
}

export interface FichePaie {
  id: string
  publicId: string
  type: string
  brut: number
  commission: number
  frais: number
  net: number
  devise: string
  date: string
  jeton: string
}

export const MOYENS_PAIEMENT = ['mobile_money', 'carte', 'virement']

@Injectable({ providedIn: 'root' })
export class PaiementsService {
  constructor(private cs: CompteService) {}

  // Formation du catalogue en ligne, avec ses sessions ouvertes
  async offre(code: string): Promise<OffreFormation> {
    const l = await this.cs.lire(
      `trainings?select=id,code,price_usd,sessions:training_sessions(id,starts_on,ends_on,mode,city,capacity,status)&code=eq.${encodeURIComponent(code)}`,
    )
    const t = l?.[0]
    if (!t) return null
    return {
      trainingId: t.id,
      code: t.code,
      prix: Number(t.price_usd),
      sessions: (t.sessions || [])
        .filter((s: any) => s.status === 'ouverte')
        .map((s: any) => ({ id: s.id, debut: s.starts_on, fin: s.ends_on, mode: s.mode, ville: s.city || '', places: s.capacity, statut: s.status })),
    }
  }

  // Mon inscription active à l'une de ces sessions, s'il y en a une
  async monInscription(sessionIds: string[]): Promise<MonInscription> {
    if (!sessionIds.length) return null
    const l = await this.cs.lire(`enrollments?select=id,public_id,status,session_id&session_id=in.(${sessionIds.join(',')})&status=neq.annulee`)
    const e = l?.[0]
    return e ? { id: e.id, publicId: e.public_id, statut: e.status, sessionId: e.session_id } : null
  }

  async inscrire(sessionId: string, telephone: string, ville: string, niveau: string): Promise<MonInscription> {
    const r = await this.cs.ecrire('POST', 'enrollments', { session_id: sessionId, phone: telephone.trim(), city: ville, declared_level: niveau })
    const e = r?.[0]
    return { id: e.id, publicId: e.public_id, statut: e.status, sessionId: e.session_id }
  }

  confirmerGratuite(inscriptionId: string): Promise<void> {
    return this.cs.rpc('confirm_free_enrollment', { p_enrollment: inscriptionId }).then(() => undefined)
  }

  // Paiement simulé en deux temps, comme avec un vrai prestataire :
  // 1. le serveur crée le paiement (montant fixé par lui, clé anti-double débit)
  // 2. le « prestataire » confirme, ce qui confirme l'inscription
  async payer(inscriptionId: string, moyen: string, codePromo = '', devise: 'USD' | 'CDF' = 'USD'): Promise<Recu> {
    // create_payment_v2 applique la promotion en cours ou le code saisi (migration 0010)
    let paiementId: string
    try {
      paiementId = await this.cs.rpc('create_payment_v2', {
        p_enrollment: inscriptionId,
        p_period: null,
        p_method: moyen,
        p_idempotency: `app-${inscriptionId}`,
        p_code: codePromo.trim() || null,
        p_devise: devise,
      })
    } catch (e: any) {
      // Refus explicite (code expiré…) : on le montre. Sinon la migration 0010 n'est peut-être pas installée.
      if (e?.detail || codePromo.trim() || devise !== 'USD') throw e
      paiementId = await this.cs.rpc('create_payment', {
        p_milestone: null,
        p_enrollment: inscriptionId,
        p_method: moyen,
        p_currency: 'USD',
        p_idempotency: `app-${inscriptionId}`,
      })
    }
    const r = await this.cs.rpc('pay_with_simulated_provider', { p_payment: paiementId })
    return this.versRecu(r)
  }

  // Prix final avant paiement (promotion ou code promo appliqués par le serveur)
  apercu(inscriptionId: string, codePromo = ''): Promise<{ prix: number; remise_pct: number; remise: number; final: number }> {
    return this.cs.rpc('price_preview', { p_enrollment: inscriptionId, p_period: null, p_code: codePromo.trim() || null })
  }

  // Reçu d'une inscription déjà payée
  async recu(inscriptionId: string): Promise<Recu> {
    const l = await this.cs.lire(
      `payments?select=public_id,status,amount,currency,provider_ref,confirmed_at&enrollment_id=eq.${inscriptionId}&status=eq.confirme&limit=1`,
    )
    const p = l?.[0]
    return p
      ? { paiement: p.public_id, statut: p.status, montant: Number(p.amount), devise: p.currency, reference: p.provider_ref || '', date: p.confirmed_at }
      : null
  }

  // ---- Fiches de paie ----
  async fiches(): Promise<FichePaie[]> {
    const l = await this.cs.lire('pay_statements?select=id,public_id,kind,gross,commission,fees,net,currency,issued_at,verification_token&order=issued_at.desc')
    return (l || []).map((f: any) => ({
      id: f.id,
      publicId: f.public_id,
      type: f.kind,
      brut: Number(f.gross),
      commission: Number(f.commission),
      frais: Number(f.fees),
      net: Number(f.net),
      devise: f.currency,
      date: f.issued_at,
      jeton: f.verification_token,
    }))
  }

  verifierFiche(jeton: string): Promise<any> {
    return this.cs.rpc('verify_pay_statement', { p_token: jeton })
  }

  // Code QR de vérification : il ne contient que le numéro et le jeton, jamais les montants
  qr(contenu: string): ImageSource {
    const q = qrcode(0, 'M')
    q.addData(contenu)
    q.make()
    const base64 = q.createDataURL(8, 2).split(',')[1]
    return ImageSource.fromBase64Sync(base64)
  }

  private versRecu(r: any): Recu {
    return {
      paiement: r?.paiement || '',
      statut: r?.statut || '',
      montant: Number(r?.montant) || 0,
      devise: r?.devise || 'USD',
      reference: r?.reference || '',
      date: r?.confirme_le || new Date().toISOString(),
    }
  }
}
