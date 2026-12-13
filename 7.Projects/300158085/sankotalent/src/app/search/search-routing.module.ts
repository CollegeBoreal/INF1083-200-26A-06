import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'
import { AccesGuard } from '../shared/acces'

import { SearchComponent } from './search.component'
import { ExamensComponent } from './examens/examens.component'
import { ExamenComponent } from './examen/examen.component'
import { ResultatComponent } from './resultat/resultat.component'
import { NotificationsComponent } from './espace/notifications.component'
import { HistoriqueComponent } from './espace/historique.component'
import { VuesProfilComponent } from './espace/vues-profil.component'
import { BadgesComponent } from './espace/badges.component'
import { AssistanceComponent } from './espace/assistance.component'
import { TicketComponent } from './espace/ticket.component'
import { PortailComponent } from './espace/portail.component'
import { SessionPortailComponent } from './espace/session-portail/session-portail.component'
import { FichesComponent } from './espace/fiches.component'
import { RecusComponent } from './espace/recus.component'
import { FacturesComponent } from './espace/factures.component'
import { RapportMoisComponent } from './espace/rapport-mois.component'
import { RapportInterventionComponent } from './espace/rapport-intervention.component'
import { RapportsInterventionComponent } from './espace/rapports-intervention.component'
import { FactureComponent } from './espace/facture.component'
import { AdminBadgesComponent } from './espace/admin-badges.component'
import { RecuComponent } from './espace/recu.component'
import { IncidentsComponent } from './espace/incidents.component'
import { IncidentComponent } from './espace/incident.component'
import { AssistantComponent } from '../assistant/assistant.component'
import { AbonnementComponent } from './espace/abonnement.component'
import { EtatServiceComponent } from './espace/etat-service.component'
import { ProfilProComponent } from './espace/profil-pro.component'
import { OffresComponent } from '../browse/offres/offres.component'
import { MonTravailComponent } from './espace/mon-travail.component'
import { FinancesComponent } from './espace/finances.component'
import { DocumentsComponent } from './espace/documents.component'
import { OpportunitesComponent } from './espace/opportunites.component'
import { OffresEntrepriseComponent } from './espace/offres-entreprise.component'
import { DemandesEntrepriseComponent } from './espace/demandes-entreprise.component'
import { ContratComponent } from './espace/contrat.component'
import { MessagesComponent } from './espace/messages.component'
import { BoursesComponent } from './espace/bourses.component'
import { CopieComponent } from './espace/copie.component'
import { ObservatoireComponent } from './espace/observatoire.component'
import { AccordsComponent } from './espace/accords.component'
import { MonStageComponent } from './espace/mon-stage.component'
import { ProgressionComponent } from './espace/progression.component'
import { SimulationComponent } from './espace/simulation.component'
import { LaboratoiresComponent } from './espace/laboratoires.component'
import { LaboComponent } from './espace/labo.component'
import { MineurComponent } from './espace/mineur.component'
import { WhatsAppComponent } from './espace/whatsapp.component'
import { EquipeComponent } from './espace/equipe.component'
import { DemandesServiceComponent } from './espace/services-particulier/demandes-service.component'
import { DemandeServiceComponent } from './espace/services-particulier/demande-service.component'
import { NouvelleDemandeComponent } from './espace/services-particulier/nouvelle-demande.component'
import { NouveautesComponent } from './espace/nouveautes.component'

const routes: Routes = [
  { path: 'default', component: SearchComponent },
  { path: 'examens', component: ExamensComponent, canActivate: [AccesGuard], data: { acces: 'examens' } },
  { path: 'examen/:id', component: ExamenComponent, canActivate: [AccesGuard], data: { acces: 'examen' } },
  { path: 'resultat/:id', component: ResultatComponent, canActivate: [AccesGuard], data: { acces: 'resultat' } },
  { path: 'notifications', component: NotificationsComponent, canActivate: [AccesGuard], data: { acces: 'notifications' } },
  { path: 'whatsapp', component: WhatsAppComponent, canActivate: [AccesGuard], data: { acces: 'notifications' } },
  // Demande de service d'un particulier (0058) : tout compte connecté ; le serveur décide du reste
  // Équipe de l'entreprise (0059, 0061) : comptes entreprise et talent ; le serveur décide du reste
  { path: 'equipe', component: EquipeComponent, canActivate: [AccesGuard], data: { acces: 'equipe' } },
  { path: 'demandes-service', component: DemandesServiceComponent, canActivate: [AccesGuard], data: { acces: 'demandes-service' } },
  { path: 'demande-service/:id', component: DemandeServiceComponent, canActivate: [AccesGuard], data: { acces: 'demandes-service' } },
  { path: 'nouvelle-demande/:talent', component: NouvelleDemandeComponent, canActivate: [AccesGuard], data: { acces: 'demandes-service' } },
  { path: 'historique', component: HistoriqueComponent, canActivate: [AccesGuard], data: { acces: 'historique' } },
  { path: 'vues-profil', component: VuesProfilComponent, canActivate: [AccesGuard], data: { acces: 'vuesProfil' } },
  { path: 'badges', component: BadgesComponent, canActivate: [AccesGuard], data: { acces: 'badges' } },
  { path: 'assistance', component: AssistanceComponent, canActivate: [AccesGuard], data: { acces: 'assistance' } },
  { path: 'ticket/:id', component: TicketComponent, canActivate: [AccesGuard], data: { acces: 'ticket' } },
  { path: 'portail', component: PortailComponent, canActivate: [AccesGuard], data: { acces: 'portail' } },
  // Détail d'une session : modules, devoirs, annonces, absences (section 52, migration 0053)
  { path: 'portail/:id', component: SessionPortailComponent, canActivate: [AccesGuard], data: { acces: 'portail' } },
  { path: 'fiches', component: FichesComponent, canActivate: [AccesGuard], data: { acces: 'fiches' } },
  { path: 'recus', component: RecusComponent, canActivate: [AccesGuard], data: { acces: 'recus' } },
  // Vraies factures des missions (0069) : entreprise cliente
  { path: 'factures', component: FacturesComponent, canActivate: [AccesGuard], data: { acces: 'factures' } },
  { path: 'facture/:numero', component: FactureComponent, canActivate: [AccesGuard], data: { acces: 'factures' } },
  // Rapport du mois (0073) : entreprise (ses chiffres) et administration (toute la plateforme)
  { path: 'rapport-mois', component: RapportMoisComponent, canActivate: [AccesGuard], data: { acces: 'rapport-mois' } },
  // Rapport d'intervention (0073) : écrit par le professionnel affecté (depuis Mon travail), lu par l'entreprise
  { path: 'rapport-intervention/:mission/:jalon', component: RapportInterventionComponent, canActivate: [AccesGuard], data: { acces: 'mon-travail' } },
  { path: 'rapports-intervention/:mission', component: RapportsInterventionComponent, canActivate: [AccesGuard], data: { acces: 'demandes' } },
  // Administration des badges (0066, décision « Site et app ») : administrateurs seulement
  { path: 'admin-badges', component: AdminBadgesComponent, canActivate: [AccesGuard], data: { acces: 'admin-badges' } },
  { path: 'recu/:id', component: RecuComponent, canActivate: [AccesGuard], data: { acces: 'recu' } },
  { path: 'incidents', component: IncidentsComponent, canActivate: [AccesGuard], data: { acces: 'incidents' } },
  { path: 'incident/:id', component: IncidentComponent, canActivate: [AccesGuard], data: { acces: 'incident' } },
  { path: 'assistant', component: AssistantComponent, canActivate: [AccesGuard], data: { acces: 'assistant' } },
  { path: 'abonnement', component: AbonnementComponent, canActivate: [AccesGuard], data: { acces: 'abonnement' } },
  { path: 'etat-service', component: EtatServiceComponent, canActivate: [AccesGuard], data: { acces: 'etat-service' } },
  { path: 'profil-pro', component: ProfilProComponent, canActivate: [AccesGuard], data: { acces: 'profil-pro' } },
  { path: 'mon-travail', component: MonTravailComponent, canActivate: [AccesGuard], data: { acces: 'mon-travail' } },
  { path: 'opportunites', component: OpportunitesComponent, canActivate: [AccesGuard], data: { acces: 'opportunites' } },
  { path: 'offres-entreprise', component: OffresEntrepriseComponent, canActivate: [AccesGuard], data: { acces: 'offres-entreprise' } },
  { path: 'demandes', component: DemandesEntrepriseComponent, canActivate: [AccesGuard], data: { acces: 'demandes' } },
  { path: 'contrat/:demande', component: ContratComponent, canActivate: [AccesGuard], data: { acces: 'contrat' } },
  { path: 'messages/:demande', component: MessagesComponent, canActivate: [AccesGuard], data: { acces: 'messages' } },
  { path: 'bourses', component: BoursesComponent, canActivate: [AccesGuard], data: { acces: 'bourses' } },
  { path: 'copie/:id', component: CopieComponent, canActivate: [AccesGuard], data: { acces: 'copie' } },
  { path: 'observatoire', component: ObservatoireComponent, canActivate: [AccesGuard], data: { acces: 'observatoire' } },
  { path: 'accords', component: AccordsComponent, canActivate: [AccesGuard], data: { acces: 'accords' } },
  { path: 'mon-stage', component: MonStageComponent, canActivate: [AccesGuard], data: { acces: 'mon-stage' } },
  { path: 'progression', component: ProgressionComponent, canActivate: [AccesGuard], data: { acces: 'progression' } },
  { path: 'simulation', component: SimulationComponent, canActivate: [AccesGuard], data: { acces: 'simulation' } },
  { path: 'laboratoires', component: LaboratoiresComponent, canActivate: [AccesGuard], data: { acces: 'laboratoires' } },
  { path: 'labo/:id', component: LaboComponent, canActivate: [AccesGuard], data: { acces: 'laboratoires' } },
  { path: 'nouveautes', component: NouveautesComponent, canActivate: [AccesGuard], data: { acces: 'nouveautes' } },
  { path: 'mineur', component: MineurComponent, canActivate: [AccesGuard], data: { acces: 'mineur' } },
  { path: 'documents', component: DocumentsComponent, canActivate: [AccesGuard], data: { acces: 'documents' } },
  { path: 'finances', component: FinancesComponent, canActivate: [AccesGuard], data: { acces: 'finances' } },
  { path: 'offres', component: OffresComponent, canActivate: [AccesGuard], data: { acces: 'offres' } },
  { path: 'profil-pro/:id', component: ProfilProComponent, canActivate: [AccesGuard], data: { acces: 'profil-voir' } },
]

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule],
})
export class SearchRoutingModule {}
