import { Injectable } from '@angular/core'
import { ImageSource } from '@nativescript/core'
import qrcode from 'qrcode-generator'
import { CompteService, URL_SITE } from './compte.service'

// Reçus normalisés : émis automatiquement par le serveur à chaque paiement confirmé,
// sur le modèle de la facture normalisée de la RD Congo (numéro, TVA, code d'authentification, QR).

export interface LigneRecu {
  designation: string
  reference: string
  quantite: number
  prixUnitaire: number
}

export interface Recu {
  id: string
  publicId: string
  date: string
  vendeur: { raison_sociale: string; nif?: string; rccm?: string; id_nat?: string; adresse: string; courriel: string }
  clientNom: string
  clientCourriel: string
  clientVille: string
  lignes: LigneRecu[]
  ht: number
  tauxTva: number
  tva: number
  ttc: number
  devise: string
  moyen: string
  referencePaiement: string
  referencePrestataire: string
  code: string
  jeton: string
  statutFiscal: 'simulation' | 'certifie_dgi'
  defIdentifiant: string
  dgiCode: string
  dgiQr: string
  mention: string
}


// Adresse publique de vérification du site web (projet serveur séparé). Le QR l'ouvre directement
// avec l'appareil photo du téléphone ; le site accepte aussi l'ancien format « SANKOTALENT|… ».
export const URL_VERIFICATION = URL_SITE + '/verifier'

@Injectable({ providedIn: 'root' })
export class RecusService {
  constructor(private cs: CompteService) {}

  async recus(): Promise<Recu[]> {
    const l = await this.cs.lire('receipts?select=*&order=issued_at.desc')
    return (l || []).map((r: any) => this.versRecu(r))
  }

  async recu(id: string): Promise<Recu> {
    const l = await this.cs.lire(`receipts?select=*&id=eq.${id}`)
    return l?.[0] ? this.versRecu(l[0]) : null
  }

  // Reçu d'un paiement précis (écran de confirmation du paiement)
  async recuDuPaiement(referencePaiement: string): Promise<Recu> {
    const l = await this.cs.lire(`receipts?select=*&reference_paiement=eq.${encodeURIComponent(referencePaiement)}`)
    return l?.[0] ? this.versRecu(l[0]) : null
  }

  verifier(jeton: string): Promise<any> {
    return this.cs.rpc('verify_receipt', { p_token: jeton })
  }

  // QR : celui de la DGI quand le reçu est certifié, sinon celui de vérification SankoTalent
  qr(r: Recu): ImageSource {
    const contenu = r.statutFiscal === 'certifie_dgi' && r.dgiQr ? r.dgiQr : `${URL_VERIFICATION}/recu/${r.jeton}`
    const q = qrcode(0, 'M')
    q.addData(contenu)
    q.make()
    return ImageSource.fromBase64Sync(q.createDataURL(8, 2).split(',')[1])
  }

  private versRecu(r: any): Recu {
    return {
      id: r.id,
      publicId: r.public_id,
      date: r.issued_at,
      vendeur: r.vendeur || {},
      clientNom: r.client_nom,
      clientCourriel: r.client_courriel || '',
      clientVille: r.client_ville || '',
      lignes: (r.lignes || []).map((x: any) => ({
        designation: x.designation,
        reference: x.reference || '',
        quantite: Number(x.quantite) || 1,
        prixUnitaire: Number(x.prix_unitaire_ttc) || 0,
      })),
      ht: Number(r.montant_ht),
      tauxTva: Number(r.tva_taux),
      tva: Number(r.montant_tva),
      ttc: Number(r.montant_ttc),
      devise: r.devise,
      moyen: r.moyen_paiement,
      referencePaiement: r.reference_paiement,
      referencePrestataire: r.reference_prestataire || '',
      code: r.code_authentification,
      jeton: r.verification_token,
      statutFiscal: r.statut_fiscal,
      defIdentifiant: r.def_identifiant || '',
      dgiCode: r.dgi_code || '',
      dgiQr: r.dgi_qr || '',
      mention: r.mention,
    }
  }
}
