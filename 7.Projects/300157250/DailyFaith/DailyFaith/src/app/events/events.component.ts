import {
  Component,
  OnInit,
  NO_ERRORS_SCHEMA,
  ChangeDetectorRef
} from '@angular/core';

import {
  NativeScriptCommonModule,
  RouterExtensions
} from '@nativescript/angular';

import { alert } from '@nativescript/core';

import { NavigationComponent } from '../navigation/navigation.component';

import {
  ChurchEvent,
  EventService
} from '../services/event.service';

import {
  FirestoreEvent,
  EventFirestoreService
} from '../services/event-firestore.service';

import {
  FirestoreChurch,
  ChurchFirestoreService
} from '../services/church-firestore.service';

import { AuthService } from '../services/auth.service';
import { ChurchService } from '../services/church.service';
import { ChurchImageService } from '../services/church-image.service';

type MemberEvent = ChurchEvent | FirestoreEvent;

interface ParticipationState {
  registered: boolean;
  count: number;
}

@Component({
  selector: 'ns-events',
  standalone: true,
  imports: [
    NativeScriptCommonModule,
    NavigationComponent
  ],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css']
})
export class EventsComponent implements OnInit {

  activeFilter: 'all' | 'registered' = 'all';

  onlineChurches: FirestoreChurch[] = [];

  onlineEvents: FirestoreEvent[] = [];

  loading = false;

  errorMessage = '';

  participationStates =
    new Map<string, ParticipationState>();

  participationLoading = new Set<string>();

  participationErrors = new Set<string>();

  constructor(
    private eventService: EventService,

    private eventFirestoreService: EventFirestoreService,

    private authService: AuthService,

    private churchService: ChurchService,

    private churchFirestoreService: ChurchFirestoreService,

    private imageService: ChurchImageService,

    private router: RouterExtensions,

    private cdr: ChangeDetectorRef
  ) {}

  // ==========================================
  // INITIALISATION
  // ==========================================

  async ngOnInit(): Promise<void> {

    await this.loadEvents();

  }

  // ==========================================
  // VERIFICATION DE LA SESSION
  // ==========================================

  private isCurrentSession(uid: string): boolean {

    const user = this.authService.getCurrentUser();

    return this.authService.isLoggedIn()

      && user?.uid === uid

      && user?.role === 'member';

  }

  get busy(): boolean {

    return this.loading

      || this.participationLoading.size > 0;

  }

  // ==========================================
  // IDENTIFICATION DES EVENEMENTS
  // ==========================================

  isOnlineEvent(
    event: MemberEvent
  ): event is FirestoreEvent {

    return typeof event.id === 'string';

  }

  getEventKey(event: MemberEvent): string {

    return this.isOnlineEvent(event)

      ? `firebase:${event.churchId}:${event.id}`

      : `local:${event.id}`;

  }

  // ==========================================
  // REINITIALISATION
  // ==========================================

  private clearOnlineData(): void {

    this.onlineChurches = [];

    this.onlineEvents = [];

    this.participationStates.clear();

    this.participationLoading.clear();

    this.participationErrors.clear();

  }

  // ==========================================
  // CHARGEMENT FIREBASE
  // ==========================================

  async loadEvents(): Promise<void> {

    if (this.busy) {

      return;

    }

    const user = this.authService.getCurrentUser();

    if (!user || !this.isCurrentSession(user.uid)) {

      this.clearOnlineData();

      this.cdr.markForCheck();

      return;

    }

    this.loading = true;

    this.errorMessage = '';

    this.clearOnlineData();

    this.cdr.markForCheck();

    try {

      // Récupérer les églises suivies

      const churches =
        await this.churchFirestoreService.getFollowedChurches();

      if (!this.isCurrentSession(user.uid)) {

        return;

      }

      this.onlineChurches = churches;

      console.log(

        'DAILY FAITH : Églises suivies Firebase événements =',

        churches.length

      );

      // Récupérer les événements de chaque église

      const results = await Promise.allSettled(

        churches.map(church =>

          this.eventFirestoreService.getChurchEvents(

            church.id

          )

        )

      );

      if (!this.isCurrentSession(user.uid)) {

        return;

      }

      const events: FirestoreEvent[] = [];

      let partialError = false;

      for (const result of results) {

        if (result.status === 'fulfilled') {

          events.push(...result.value);

        } else {

          partialError = true;

          console.error(

            'DAILY FAITH : Erreur événements église.',

            result.reason

          );

        }

      }

      this.onlineEvents = events.sort(

        (a, b) =>

          this.getSortTime(b) - this.getSortTime(a)

      );

      // Charger les participations

      await Promise.all(

        this.onlineEvents.map(event =>

          this.loadParticipation(event, user.uid)

        )

      );

      if (!this.isCurrentSession(user.uid)) {

        return;

      }

      if (partialError) {

        this.errorMessage =
          'Certains événements Firebase sont indisponibles. Veuillez actualiser.';

      }

      if (this.participationErrors.size > 0) {

        this.errorMessage =
          'Certaines données Firebase sont indisponibles. Veuillez actualiser.';

      }

      console.log(

        'DAILY FAITH : Événements membre Firebase =',

        this.onlineEvents.length

      );

      console.log(

        'DAILY FAITH : Événements membre locaux =',

        this.localEvents.length

      );

    } catch (error) {

      console.error(

        'DAILY FAITH : Erreur chargement événements membre.',

        error

      );

      if (this.isCurrentSession(user.uid)) {

        this.errorMessage =
          'Impossible de charger les événements Firebase.';

      }

    } finally {

      if (!this.isCurrentSession(user.uid)) {

        this.clearOnlineData();

      }

      this.loading = false;

      this.cdr.markForCheck();

    }

  }

  // ==========================================
  // TRI DES EVENEMENTS
  // ==========================================

  private getSortTime(event: FirestoreEvent): number {

    const value = event.createdAt;

    if (!value) {

      return 0;

    }

    const date =

      typeof value.toDate === 'function'

        ? value.toDate()

        : typeof value.seconds === 'number'

          ? new Date(value.seconds * 1000)

          : new Date(value);

    const time = date.getTime();

    return Number.isFinite(time) ? time : 0;

  }

  // ==========================================
  // EVENEMENTS LOCAUX
  // ==========================================

  get localEvents(): ChurchEvent[] {

    const user = this.authService.getCurrentUser();

    if (!user || !this.isCurrentSession(user.uid)) {

      return [];

    }

    return this.eventService

      .getFollowedChurchEvents(user.id)

      .sort((a, b) => b.id - a.id);

  }

  // ==========================================
  // TOUS LES EVENEMENTS
  // ==========================================

  get allEvents(): MemberEvent[] {

    const user = this.authService.getCurrentUser();

    if (!user || !this.isCurrentSession(user.uid)) {

      return [];

    }

    return [

      ...this.onlineEvents,

      ...this.localEvents

    ];

  }

  // ==========================================
  // FILTRER LES EVENEMENTS
  // ==========================================

  get events(): MemberEvent[] {

    if (this.activeFilter === 'registered') {

      return this.allEvents.filter(

        event => this.isRegistered(event)

      );

    }

    return this.allEvents;

  }

  selectFilter(
    filter: 'all' | 'registered'
  ): void {

    if (this.busy) {

      return;

    }

    this.activeFilter = filter;

    this.cdr.markForCheck();

  }

  // ==========================================
  // STATISTIQUES
  // ==========================================

  get totalEvents(): number | string {

    if (this.loading || this.errorMessage) {

      return '—';

    }

    return this.allEvents.length;

  }

  get totalRegistered(): number | string {

    if (

      this.loading ||

      this.errorMessage ||

      this.participationErrors.size > 0 ||

      this.participationLoading.size > 0

    ) {

      return '—';

    }

    return this.allEvents.filter(

      event => this.isRegistered(event)

    ).length;

  }

  // ==========================================
  // NOM DE L'EGLISE
  // ==========================================

  getChurchName(event: MemberEvent): string {

    if (this.isOnlineEvent(event)) {

      return this.onlineChurches.find(

        church => church.id === event.churchId

      )?.name || 'Église inconnue';

    }

    if (event.churchId === undefined) {

      return 'Église inconnue';

    }

    return this.churchService

      .getChurchById(event.churchId)?.name

      || 'Église inconnue';

  }

  // ==========================================
  // LOGO DE L'EGLISE
  // ==========================================

  getChurchLogo(event: MemberEvent): string {

    if (this.isOnlineEvent(event)) {

      return this.onlineChurches.find(

        church => church.id === event.churchId

      )?.logo || '';

    }

    if (event.churchId === undefined) {

      return '';

    }

    const church = this.churchService.getChurchById(

      event.churchId

    );

    return church?.logo

      ? this.imageService.getImagePath(church.logo)

      : '';

  }

  // ==========================================
  // PROFIL DE L'EGLISE
  // ==========================================

  viewChurch(event: MemberEvent): void {

    if (this.busy || event.churchId === undefined) {

      return;

    }

    this.router.navigate(

      ['/church-profile', event.churchId],

      {

        queryParams: {

          source: this.isOnlineEvent(event)

            ? 'firebase'

            : 'local'

        }

      }

    );

  }

  // ==========================================
  // RECUPERER LES PARTICIPATIONS FIREBASE
  // ==========================================

  private async fetchParticipation(

    event: FirestoreEvent,

    uid: string

  ): Promise<void> {

    const [registered, count] = await Promise.all([

      this.eventFirestoreService.isRegistered(

        event.churchId,

        event.id

      ),

      this.eventFirestoreService.getParticipantsCount(

        event.churchId,

        event.id

      )

    ]);

    if (!this.isCurrentSession(uid)) {

      return;

    }

    const key = this.getEventKey(event);

    this.participationStates.set(key, {

      registered,

      count

    });

    this.participationErrors.delete(key);

    console.log(

      'DAILY FAITH : Participants Firebase =',

      count,

      event.id

    );

    this.cdr.markForCheck();

  }

  private async loadParticipation(

    event: FirestoreEvent,

    uid: string

  ): Promise<void> {

    const key = this.getEventKey(event);

    if (this.participationLoading.has(key)) {

      return;

    }

    this.participationLoading.add(key);

    this.cdr.markForCheck();

    try {

      await this.fetchParticipation(event, uid);

    } catch (error) {

      if (this.isCurrentSession(uid)) {

        this.participationStates.delete(key);

        this.participationErrors.add(key);

      }

      console.error(

        'DAILY FAITH : Erreur participants événement.',

        error

      );

    } finally {

      this.participationLoading.delete(key);

      this.cdr.markForCheck();

    }

  }

  // ==========================================
  // ETAT DES PARTICIPATIONS
  // ==========================================

  isParticipationLoading(event: MemberEvent): boolean {

    return this.participationLoading.has(

      this.getEventKey(event)

    );

  }

  hasParticipationError(event: MemberEvent): boolean {

    return this.participationErrors.has(

      this.getEventKey(event)

    );

  }

  isRegistered(event: MemberEvent): boolean {

    if (this.isOnlineEvent(event)) {

      return this.participationStates.get(

        this.getEventKey(event)

      )?.registered ?? false;

    }

    return this.eventService.isRegistered(event);

  }

  getParticipantsCount(
    event: MemberEvent
  ): number | string {

    if (this.isOnlineEvent(event)) {

      return this.participationStates.get(

        this.getEventKey(event)

      )?.count ?? '—';

    }

    return this.eventService.getParticipantsCount(event);

  }

  // ==========================================
  // AUTORISER LA PARTICIPATION
  // ==========================================

  canParticipate(event: MemberEvent): boolean {

    const user = this.authService.getCurrentUser();

    if (

      !user ||

      !this.isCurrentSession(user.uid) ||

      this.loading ||

      this.isParticipationLoading(event)

    ) {

      return false;

    }

    return this.allEvents.some(

      item =>

        this.getEventKey(item) === this.getEventKey(event)

    );

  }

  // ==========================================
  // PARTICIPER OU ANNULER
  // ==========================================

  async participate(event: MemberEvent): Promise<void> {

    if (!this.canParticipate(event)) {

      return;

    }

    const user = this.authService.getCurrentUser();

    if (!user) {

      return;

    }

    // Participation locale

    if (!this.isOnlineEvent(event)) {

      this.eventService.toggleParticipation(event);

      this.cdr.markForCheck();

      return;

    }

    // Participation Firebase

    const key = this.getEventKey(event);

    this.participationLoading.add(key);

    this.cdr.markForCheck();

    try {

      // En cas d'erreur, récupérer l'état réel
      // avant de modifier la participation.

      if (

        this.participationErrors.has(key) ||

        !this.participationStates.has(key)

      ) {

        await this.fetchParticipation(event, user.uid);

        return;

      }

      const registered =
        await this.eventFirestoreService.toggleParticipation(

          event.churchId,

          event.id

        );

      if (!this.isCurrentSession(user.uid)) {

        return;

      }

      await this.fetchParticipation(event, user.uid);

      if (!this.isCurrentSession(user.uid)) {

        return;

      }

      console.log(

        registered

          ? 'DAILY FAITH : Participation membre confirmée.'

          : 'DAILY FAITH : Participation membre annulée.',

        event.id

      );

    } catch (error) {

      console.error(

        'DAILY FAITH : Erreur participation Firebase.',

        error

      );

      if (this.isCurrentSession(user.uid)) {

        this.participationStates.delete(key);

        this.participationErrors.add(key);

        await alert({

          title: 'Participation indisponible',

          message:
            'Impossible de confirmer votre participation. Veuillez actualiser avant de réessayer.',

          okButtonText: 'OK'

        });

      }

    } finally {

      if (!this.isCurrentSession(user.uid)) {

        this.clearOnlineData();

      }

      this.participationLoading.delete(key);

      this.cdr.markForCheck();

    }

  }

  // ==========================================
  // TEXTE DU BOUTON DE PARTICIPATION
  // ==========================================

  getParticipationButtonText(
    event: MemberEvent
  ): string {

    if (this.isParticipationLoading(event)) {

      return 'Chargement...';

    }

    if (

      this.hasParticipationError(event) ||

      (

        this.isOnlineEvent(event) &&

        !this.participationStates.has(

          this.getEventKey(event)

        )

      )

    ) {

      return 'Actualiser la participation';

    }

    return this.isRegistered(event)

      ? '✓ Participation confirmée'

      : 'Participer';

  }

  // ==========================================
  // DECOUVRIR DES EGLISES
  // ==========================================

  discoverChurches(): void {

    if (this.busy) {

      return;

    }

    this.router.navigate(['/search'], {

      clearHistory: true

    });

  }

}