import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { apparaitre } from '../../shared/animations'
import { formatDate } from '../../shared/formats'

// Un événement de mon dossier, tel que le renvoie my_case_history() (migration 0045).
// Jamais l'identité de la personne qui a agi : seulement « moi », « sankotalent » ou « entreprise ».
export interface EvenementDossier {
  occurred_at: string
  source: 'candidature' | 'offre'
  reference: string
  objet_fr: string | null
  objet_en: string | null
  from_status: string | null
  to_status: string
  acteur: 'moi' | 'sankotalent' | 'entreprise'
  commentaire: string | null
}

// Historique des actions sur mon dossier (exigences, section 44.1)
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Historique',
  templateUrl: './historique.component.html',
})
export class HistoriqueComponent implements OnInit {
  apparaitre = apparaitre
  liste: EvenementDossier[] = []
  chargement = true
  erreur = ''

  constructor(
    public l: LangueService,
    private cs: CompteService,
    private zone: NgZone,
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      const lignes = (await this.cs.rpc('my_case_history')) as EvenementDossier[]
      this.zone.run(() => (this.liste = Array.isArray(lignes) ? lignes : []))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // Statut lisible : statuts des candidatures (histo.statut.*) ou des offres (opp.statut.*)
  statut(code: string | null, e: EvenementDossier): string {
    if (!code) return ''
    const cle = (e.source === 'offre' ? 'opp.statut.' : 'histo.statut.') + code
    const texte = this.l.t(cle)
    return texte === cle ? code : texte
  }

  titre(e: EvenementDossier): string {
    const vers = this.statut(e.to_status, e)
    if (!e.from_status) return this.l.t(e.source === 'offre' ? 'histo.envoyee' : 'histo.creee').replace('{statut}', vers)
    return this.l.t('histo.passage').replace('{de}', this.statut(e.from_status, e)).replace('{vers}', vers)
  }

  objet(e: EvenementDossier): string {
    const nom = (this.l.base === 'en' ? e.objet_en : e.objet_fr) || e.objet_fr || ''
    return this.l.t(e.source === 'offre' ? 'histo.source.offre' : 'histo.source.candidature') + (nom ? ' · ' + nom : '')
  }

  acteur(e: EvenementDossier): string {
    return this.l.t('histo.acteur.' + e.acteur)
  }

  icone(e: EvenementDossier): string {
    if (e.acteur === 'moi') return ''
    return e.source === 'offre' ? '' : ''
  }

  quand(e: EvenementDossier): string {
    return formatDate(new Date(e.occurred_at), this.l.base, 'court')
  }
}
