import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { Dialogs, File, path } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CarriereService } from '../../shared/carriere.service'
import { CompteService } from '../../shared/compte.service'
import { dossierTemporaire, ouvrirFichier } from '../../shared/fichiers'
import { apparaitre } from '../../shared/animations'
import { EconomieService } from '../../shared/economie.service'
import { lienFicheTalent } from '../../shared/acces'

// Entreprise : publier des offres (emploi, stage, mission courte) et suivre les candidats
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'OffresEntreprise',
  templateUrl: './offres-entreprise.component.html',
})
export class OffresEntrepriseComponent implements OnInit {
  apparaitre = apparaitre
  entreprises: { id: string; nom: string; verifiee: boolean }[] = []
  offres: any[] = []
  candidats: Record<string, any[]> = {}
  suggestions: Record<string, any[]> = {}
  copiesRecues: any[] = []
  // Mon entreprise : informations légales et ma fonction
  mesInfos: any[] = []
  maFonction: Record<string, string> = {}
  edition: string | null = null
  ed = { nom: '', ville: '', province: '', rccm: '', id_nat: '', fonction: '' }
  ouverte: string | null = null
  chargement = true
  envoi = false
  erreur = ''
  info = ''
  formulaire = false
  types = ['emploi', 'stage', 'mission_courte']
  modes = ['presentiel', 'hybride', 'distance']
  ent = { name: '', rccm: '', id_nat: '', city: 'Kinshasa', province: 'Kinshasa' }
  f = { company_id: '', type: 'emploi', titre: '', description: '', ville: 'Kinshasa', mode_travail: 'presentiel', remuneration: '', salaireMin: '', salaireMax: '', jours: '30' }

  // Fiche complète du talent (profil-pro/:id) ; null si le serveur n'a pas renvoyé l'uuid du profil
  // (tableau mémorisé par identifiant : la détection des changements reçoit toujours le même objet)
  private liens = new Map<string, string[] | null>()
  fiche(x: any): string[] | null {
    const id = String(x?.candidat || '')
    if (!this.liens.has(id)) this.liens.set(id, lienFicheTalent(x?.candidat))
    return this.liens.get(id) ?? null
  }

  constructor(public l: LangueService, private cs: CarriereService, private compte: CompteService, private zone: NgZone, private eco: EconomieService) {}

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const e = await this.cs.mesEntreprises()
      const [o, k, infos, roles] = await Promise.all([
        this.cs.mesOffres(e.map((x) => x.id)),
        this.cs.copiesRecues().catch(() => []),
        e.length ? this.compte.lire(`companies?select=id,public_id,name,city,province,rccm,id_nat,verification&id=in.(${e.map((x) => x.id).join(',')})`).catch(() => []) : Promise.resolve([]),
        this.compte.lire(`company_members?select=company_id,fonction&user_id=eq.${this.compte.monId}`).catch(() => []),
      ])
      this.zone.run(() => {
        this.copiesRecues = k
        this.mesInfos = infos || []
        this.maFonction = Object.fromEntries((roles || []).map((r: any) => [r.company_id, r.fonction || '']))
        this.entreprises = e
        this.offres = o
        if (!this.f.company_id && e.length) this.f.company_id = (e.find((x) => x.verifiee) || e[0]).id
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  async enregistrerEntreprise(): Promise<void> {
    if (this.ent.name.trim().length < 2 || !this.ent.rccm.trim()) {
      this.erreur = this.l.t('offre.entreprise.champs')
      return
    }
    this.envoi = true
    try {
      await this.cs.creerEntreprise(this.ent)
      this.zone.run(() => (this.info = this.l.t('offre.entreprise.envoyee')))
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  entreprise(id: string): { nom: string; verifiee: boolean } | undefined {
    return this.entreprises.find((x) => x.id === id)
  }

  async creer(publier: boolean): Promise<void> {
    const f = this.f
    if (f.titre.trim().length < 5 || f.description.trim().length < 30) {
      this.erreur = this.l.t('offre.erreur.champs')
      return
    }
    const smin = f.type === 'emploi' && f.salaireMin.trim() ? Number(f.salaireMin) : null
    const smax = f.type === 'emploi' && f.salaireMax.trim() ? Number(f.salaireMax) : null
    if ((smin !== null && !(smin >= 20 && smin <= 20000)) || (smax !== null && !(smax >= 20 && smax <= 20000)) || (smin !== null && smax !== null && smin > smax)) {
      this.erreur = this.l.t('offre.salaire.erreur')
      return
    }
    const jours = Math.min(90, Math.max(1, Number(f.jours) || 30))
    const limite = new Date(Date.now() + jours * 86400000).toISOString().slice(0, 10)
    this.envoi = true
    this.erreur = ''
    try {
      const r = await this.cs.creerOffre({
        company_id: f.company_id, type: f.type, titre: f.titre.trim(), description: f.description.trim(), ville: f.ville.trim() || 'Kinshasa',
        mode_travail: f.mode_travail, remuneration: f.remuneration.trim() || null, salaire_min_usd: smin, salaire_max_usd: smax, date_limite: limite,
      })
      if (publier && r?.[0]?.id) await this.cs.changerStatutOffre(r[0].id, 'publiee')
      this.zone.run(() => {
        this.formulaire = false
        this.info = publier ? this.l.t('offre.publiee') : this.l.t('offre.brouillon')
        this.f = { ...this.f, titre: '', description: '', remuneration: '', salaireMin: '', salaireMax: '' }
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
      await this.charger()
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  async statut(o: any, statut: 'publiee' | 'fermee' | 'pourvue'): Promise<void> {
    try {
      await this.cs.changerStatutOffre(o.id, statut)
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  async voirCandidats(o: any): Promise<void> {
    if (this.ouverte === o.id) {
      this.ouverte = null
      return
    }
    try {
      const [c, s] = await Promise.all([
        this.cs.candidats(o.id),
        o.statut === 'publiee' ? this.cs.suggestions(o.id).catch(() => []) : Promise.resolve([]),
      ])
      this.zone.run(() => {
        this.candidats[o.id] = c
        this.suggestions[o.id] = s
        this.ouverte = o.id
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  // Raisons du score en clair : les points acquis, puis ce qui manque
  raisons(c: any, acquises: boolean): string {
    const textes = (c.raisons || [])
      .filter((r: any) => r.ok === acquises)
      .map((r: any) => {
        const cle = 'score.' + r.cle + (r.ok ? '' : '.non')
        const v = r.cle.startsWith('niveau') ? this.l.t('niveau.' + r.valeur) : r.valeur || ''
        return this.l.t(cle).replace('{v}', v)
      })
    if (!textes.length) return ''
    const t = textes.join(', ')
    return acquises ? t.charAt(0).toUpperCase() + t.slice(1) : this.l.t('score.manque') + ' : ' + t
  }

  ouvrirEdition(m: any): void {
    this.edition = m.id
    this.ed = { nom: m.name || '', ville: m.city || '', province: m.province || '', rccm: m.rccm || '', id_nat: m.id_nat || '', fonction: this.maFonction[m.id] || '' }
  }

  // Mettre à jour les informations de l'entreprise (migration 0040) et sa propre fonction
  async enregistrerInfos(m: any): Promise<void> {
    if (this.ed.nom.trim().length < 2) {
      this.erreur = this.l.t('entreprise.nom.requis')
      return
    }
    this.envoi = true
    this.erreur = ''
    try {
      await this.compte.rpc('update_my_company', {
        p_company: m.id, p_nom: this.ed.nom.trim(), p_ville: this.ed.ville.trim() || null, p_province: this.ed.province.trim() || null,
        p_rccm: this.ed.rccm.trim() || null, p_id_nat: this.ed.id_nat.trim() || null,
      })
      if ((this.maFonction[m.id] || '') !== this.ed.fonction.trim()) {
        await this.compte.rpc('update_my_company_role', { p_company: m.id, p_fonction: this.ed.fonction.trim() || null })
      }
      this.zone.run(() => {
        this.edition = null
        this.info = this.l.t('monent.enregistre')
      })
      await this.charger()
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  // Export des candidatures en tableur (migration 0037) : une offre, ou toutes les offres si offre est null.
  // Fichier CSV (point-virgule) ouvert dans l'aperçu du téléphone, d'où on peut l'envoyer ou l'enregistrer.
  async exporter(offre: any | null): Promise<void> {
    this.erreur = ''
    try {
      const csv: string = await this.compte.rpc('export_applicants_csv', { p_opportunity: offre ? offre.id : null })
      const nom = `candidatures-${offre ? offre.public_id : 'toutes'}-${new Date().toISOString().slice(0, 10)}.csv`
      const chemin = path.join(dossierTemporaire().path, nom)
      await File.fromPath(chemin).writeText('\ufeff' + (csv || ''))
      ouvrirFichier(chemin)
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  async document(chemin: string, video = false): Promise<void> {
    if (video && this.eco.actif) {
      const ok = await Dialogs.confirm({ message: this.l.t('eco.video'), okButtonText: this.l.t('eco.video.ouvrir'), cancelButtonText: this.l.t('examen.annuler') })
      if (!ok) return
    }
    try {
      const local = await this.compte.telechargerFichier('documents', chemin, path.join(dossierTemporaire().path, chemin.split('/').pop() || 'document'))
      ouvrirFichier(local)
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  async decider(o: any, c: any): Promise<void> {
    const choix = ['preselectionnee', 'entretien', 'retenue', 'non_retenue']
    const r = await Dialogs.action({
      title: c.nom,
      cancelButtonText: this.l.t('examen.annuler'),
      actions: choix.map((s) => this.l.t('opp.statut.' + s)),
    })
    const statut = choix.find((s) => this.l.t('opp.statut.' + s) === r)
    if (!statut) return
    try {
      await this.cs.decider(c.id, statut)
      const liste = await this.cs.candidats(o.id)
      this.zone.run(() => (this.candidats[o.id] = liste))
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }
}
