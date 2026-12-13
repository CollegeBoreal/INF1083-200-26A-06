import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { apparaitre } from '../../shared/animations'
import { formatDate } from '../../shared/formats'

// Une ligne de my_profile_views() (migration 0046) : une entreprise (ou l'équipe SANKOVEYA) et un jour.
// Jamais l'identité de la personne qui a consulté.
export interface VueProfil {
  type: 'entreprise' | 'equipe'
  entreprise: string | null
  jour: string
  nombre: number
}

export interface VuesProfil {
  conservation_jours: number
  total_30: number
  total_90: number
  entreprises_30: number
  vues: VueProfil[]
}

// Qui a consulté mon profil (exigences, section 44.1)
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'VuesProfil',
  templateUrl: './vues-profil.component.html',
})
export class VuesProfilComponent implements OnInit {
  apparaitre = apparaitre
  liste: VueProfil[] = []
  total30 = 0
  total90 = 0
  entreprises30 = 0
  conservation = 90
  chargement = true
  erreur = ''

  constructor(
    public l: LangueService,
    private cs: CompteService,
    private zone: NgZone,
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      const r = (await this.cs.rpc('my_profile_views')) as VuesProfil | null
      this.zone.run(() => {
        this.liste = r && Array.isArray(r.vues) ? r.vues : []
        this.total30 = Number(r?.total_30) || 0
        this.total90 = Number(r?.total_90) || 0
        this.entreprises30 = Number(r?.entreprises_30) || 0
        this.conservation = Number(r?.conservation_jours) || 90
      })
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // Nom affiché : l'entreprise, ou « Équipe SANKOVEYA » ; jamais une personne
  qui(v: VueProfil): string {
    if (v.type === 'equipe') return this.l.t('vues.equipe')
    return v.entreprise || this.l.t('vues.entreprise')
  }

  icone(v: VueProfil): string {
    return v.type === 'equipe' ? '\ue46e' : '\ue290'
  }

  quand(v: VueProfil): string {
    // Le jour est une date sans heure (Kinshasa) : on l'affiche tel quel, sans décalage de fuseau
    const [a, m, j] = String(v.jour).slice(0, 10).split('-').map(Number)
    return formatDate(new Date(a, (m || 1) - 1, j || 1), this.l.base, 'court')
  }

  detail(v: VueProfil): string {
    const n = Number(v.nombre) || 1
    return this.quand(v) + (n > 1 ? ' · ' + this.l.t('vues.fois').replace('{n}', String(n)) : '')
  }

  resume(): string {
    return this.l.t('vues.resume')
      .replace('{t30}', String(this.total30))
      .replace('{t90}', String(this.total90))
      .replace('{e30}', String(this.entreprises30))
  }

  note(): string {
    return this.l.t('vues.note').replace('{j}', String(this.conservation))
  }
}
