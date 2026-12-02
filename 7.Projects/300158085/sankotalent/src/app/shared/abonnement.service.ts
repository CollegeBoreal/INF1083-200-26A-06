import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'

export interface Formule {
  code: 'basic' | 'pro' | 'premium'
  nomFr: string
  nomEn: string
  mensuel: number
  annuel: number
  equipements: number | null
  delaiH: number
  visites: number
  interventions: number | null
  remiseFormations: number
  supervision: 'aucune' | 'alertes' | 'alertes_rapport'
}

export interface MonAbonnement {
  id: string
  numero: string
  plan: string
  planSuivant: string | null
  cycle: 'mensuel' | 'annuel'
  statut: 'essai' | 'en_attente_paiement' | 'actif' | 'en_retard' | 'suspendu' | 'resilie'
  essaiFin: string | null
  periodeFin: string | null
  resiliation: boolean
  credits: number
  aPayer: { periode: string; montant: number; echeance: string } | null
  usage: { interventions: number; visites: number } | null
}

// Abonnements Basic / Pro / Premium (migration 0009). Les montants viennent toujours du serveur.
@Injectable({ providedIn: 'root' })
export class AbonnementService {
  constructor(private cs: CompteService) {}

  async formules(): Promise<Formule[]> {
    const l = await this.cs.lire('plans?select=*&actif=eq.true&order=ordre')
    return (l || []).map((p: any) => ({
      code: p.code,
      nomFr: p.nom_fr,
      nomEn: p.nom_en,
      mensuel: Number(p.prix_mensuel),
      annuel: Number(p.prix_annuel),
      equipements: p.equipements_max,
      delaiH: p.delai_reponse_h,
      visites: Number(p.visites_par_mois),
      interventions: p.interventions_incluses,
      remiseFormations: p.remise_formations,
      supervision: p.supervision,
    }))
  }

  async monAbonnement(): Promise<MonAbonnement | null> {
    const a = await this.cs.rpc('my_subscription')
    if (!a) return null
    return {
      id: a.abonnement,
      numero: a.numero,
      plan: a.plan,
      planSuivant: a.plan_suivant,
      cycle: a.cycle,
      statut: a.statut,
      essaiFin: a.essai_fin,
      periodeFin: a.periode_fin,
      resiliation: !!a.resiliation,
      credits: Number(a.credits || 0),
      aPayer: a.a_payer ? { periode: a.a_payer.periode, montant: Number(a.a_payer.montant), echeance: a.a_payer.echeance } : null,
      usage: a.usage || null,
    }
  }

  souscrire(plan: string, cycle: 'mensuel' | 'annuel'): Promise<any> {
    return this.cs.rpc('subscribe', { p_plan: plan, p_cycle: cycle })
  }

  changer(plan: string): Promise<{ effet: 'immediat' | 'prochain_cycle'; montant?: number; date?: string }> {
    return this.cs.rpc('change_plan', { p_plan: plan })
  }

  resilier(): Promise<void> {
    return this.cs.rpc('cancel_subscription').then(() => undefined)
  }

  apercu(periode: string, codePromo = ''): Promise<{ prix: number; remise_pct: number; remise: number; final: number }> {
    return this.cs.rpc('price_preview', { p_enrollment: null, p_period: periode, p_code: codePromo.trim() || null })
  }

  // Paiement simulé d'une période ; le reçu normalisé est émis par le serveur
  async payer(periode: string, moyen: string, codePromo = ''): Promise<void> {
    const id = await this.cs.rpc('create_payment_v2', {
      p_enrollment: null,
      p_period: periode,
      p_method: moyen,
      p_idempotency: `abo-${periode}`,
      p_code: codePromo.trim() || null,
    })
    await this.cs.rpc('pay_with_simulated_provider', { p_payment: id })
  }
}
