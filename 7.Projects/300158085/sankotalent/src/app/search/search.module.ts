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
import { DocumentsComponent } from './espace/documents.component'
import { MonTravailComponent } from './espace/mon-travail.component'
import { FinancesComponent } from './espace/finances.component'
import { AbonnementComponent } from './espace/abonnement.component'
import { EtatServiceComponent } from './espace/etat-service.component'
import { NouveautesComponent } from './espace/nouveautes.component'
import { ProfilProComponent } from './espace/profil-pro.component'
import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule } from '@nativescript/angular'

import { SearchRoutingModule } from './search-routing.module'
import { SearchComponent } from './search.component'
import { ExamensComponent } from './examens/examens.component'
import { ExamenComponent } from './examen/examen.component'
import { ResultatComponent } from './resultat/resultat.component'
import { ResultatExamenComponent } from './resultat/resultat-examen.component'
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
import { AssistantModule } from '../assistant/assistant.module'

@NgModule({
  imports: [NativeScriptCommonModule, SearchRoutingModule, AssistantModule],
  declarations: [
    SearchComponent,
    ExamensComponent,
    ExamenComponent,
    ResultatComponent,
    ResultatExamenComponent,
    NotificationsComponent,
    WhatsAppComponent,
    EquipeComponent,
    DemandesServiceComponent,
    DemandeServiceComponent,
    NouvelleDemandeComponent,
    HistoriqueComponent,
    VuesProfilComponent,
    BadgesComponent,
    AssistanceComponent,
    TicketComponent,
    PortailComponent,
    SessionPortailComponent,
    FichesComponent,
    RecusComponent,
    FacturesComponent,
    RapportMoisComponent,
    RapportInterventionComponent,
    RapportsInterventionComponent,
    FactureComponent,
    AdminBadgesComponent,
    RecuComponent,
    IncidentsComponent,
    IncidentComponent,
    AbonnementComponent,
    EtatServiceComponent,
    NouveautesComponent,
    ProfilProComponent,
    MonTravailComponent,
    FinancesComponent,
    DocumentsComponent,
    OpportunitesComponent,
    OffresEntrepriseComponent,
    DemandesEntrepriseComponent,
    ContratComponent,
    MessagesComponent,
    BoursesComponent,
    CopieComponent,
    ObservatoireComponent,
    AccordsComponent,
    MonStageComponent,
    ProgressionComponent,
    SimulationComponent,
    LaboratoiresComponent,
    LaboComponent,
    MineurComponent,
  ],
  schemas: [NO_ERRORS_SCHEMA],
})
export class SearchModule {}
