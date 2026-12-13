import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { CarriereService } from '../../shared/carriere.service'
import { profilsDe } from '../../shared/acces'
import { apparaitre, pulser } from '../../shared/animations'
import { formatDate } from '../../shared/formats'

// Bourses de formation (migration 0033) : une entreprise vérifiée finance des places, les candidats postulent,
// l'entreprise choisit les lauréats, inscrits gratuitement à la prochaine session.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Bourses',
  templateUrl: './bourses.component.html',
})
export class BoursesComponent implements OnInit {
  apparaitre = apparaitre
  ouvertes: any[] = []
  miennes: any[] = []
  formations: { id: string; code: string; titre: string; prix: number }[] = []
  entrepriseVerifiee: { id: string; nom: string } | null = null
  chargement = true
  erreur = ''
  info = ''
  formulaire = false
  f = { training_id: '', titre: '', criteres: '', places: '2', jours: '30' }

  constructor(public l: LangueService, private cs: CompteService, private carriere: CarriereService, private zone: NgZone) {}

  get entreprise(): boolean {
    return profilsDe(this.cs.compte).has('entreprise')
  }

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const estEntreprise = this.entreprise
      const [ouvertes, miennes, entreprises, formations] = await Promise.all([
        this.cs.rpc('open_scholarships'),
        estEntreprise ? this.cs.rpc('my_scholarships') : Promise.resolve([]),
        estEntreprise ? this.carriere.mesEntreprises() : Promise.resolve([]),
        estEntreprise ? this.cs.lire('trainings?select=id,code,title_fr,title_en,price_usd&order=code') : Promise.resolve([]),
      ])
      this.zone.run(() => {
        this.ouvertes = ouvertes || []
        this.miennes = miennes || []
        this.entrepriseVerifiee = (entreprises || []).find((e: any) => e.verifiee) || null
        this.formations = (formations || []).map((t: any) => ({ id: t.id, code: t.code, titre: this.l.base === 'fr' ? t.title_fr : t.title_en, prix: Number(t.price_usd) }))
        if (!this.f.training_id && this.formations.length) this.f.training_id = this.formations[0].id
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  date(d: string): string {
    return formatDate(new Date(d + 'T12:00:00'), this.l.base, 'long')
  }

  get montant(): number {
    const t = this.formations.find((x) => x.id === this.f.training_id)
    return t ? t.prix * (parseInt(this.f.places, 10) || 0) : 0
  }

  async postuler(args: any, b: any): Promise<void> {
    pulser(args.object)
    const r = await Dialogs.prompt({
      title: b.titre,
      message: this.l.t('bourse.motivation'),
      okButtonText: this.l.t('bourse.postuler'),
      cancelButtonText: this.l.t('examen.annuler'),
      defaultText: '',
    })
    if (!r.result) return
    if ((r.text || '').trim().length < 30) {
      this.erreur = this.l.t('bourse.motivation.courte')
      return
    }
    await this.agir(() => this.cs.rpc('apply_scholarship', { p_scholarship: b.id, p_motivation: r.text.trim() }), 'bourse.envoyee')
  }

  async publier(): Promise<void> {
    const f = this.f
    const places = parseInt(f.places, 10)
    const jours = parseInt(f.jours, 10)
    if (!this.entrepriseVerifiee || !f.training_id || f.titre.trim().length < 5 || f.criteres.trim().length < 20
        || !(places >= 1 && places <= 50) || !(jours >= 1 && jours <= 90)) {
      this.erreur = this.l.t('bourse.champs')
      return
    }
    const limite = new Date(Date.now() + jours * 86400000).toISOString().slice(0, 10)
    await this.agir(async () => {
      await this.cs.ecrire('POST', 'scholarships', {
        company_id: this.entrepriseVerifiee.id, training_id: f.training_id, titre: f.titre.trim(), criteres: f.criteres.trim(),
        places, date_limite: limite,
      })
      this.zone.run(() => {
        this.formulaire = false
        this.f = { training_id: this.formations[0]?.id || '', titre: '', criteres: '', places: '2', jours: '30' }
      })
    }, 'bourse.publiee')
  }

  async decider(args: any, c: any, laureat: boolean): Promise<void> {
    pulser(args.object)
    const ok = await Dialogs.confirm({
      message: this.l.t(laureat ? 'bourse.laureat.confirmer' : 'bourse.refus.confirmer').replace('{nom}', c.nom),
      okButtonText: this.l.t(laureat ? 'bourse.laureat' : 'bourse.refuser'),
      cancelButtonText: this.l.t('examen.annuler'),
    })
    if (ok) await this.agir(() => this.cs.rpc('decide_scholarship', { p_application: c.id, p_laureat: laureat }), laureat ? 'bourse.laureat.fait' : '')
  }

  async fermer(args: any, b: any): Promise<void> {
    pulser(args.object)
    await this.agir(() => this.cs.ecrire('PATCH', `scholarships?id=eq.${b.id}`, { statut: 'fermee' }), '')
  }

  private async agir(action: () => Promise<unknown>, message: string): Promise<void> {
    this.erreur = ''
    try {
      await action()
      this.zone.run(() => (this.info = message ? this.l.t(message) : ''))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }
}
