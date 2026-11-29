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

import { alert, confirm } from '@nativescript/core';

import {
  ChurchEvent,
  EventService
} from '../../services/event.service';

import {
  FirestoreEvent,
  EventFirestoreService
} from '../../services/event-firestore.service';

import {
  Church,
  ChurchService
} from '../../services/church.service';

import {
  FirestoreChurch,
  ChurchFirestoreService
} from '../../services/church-firestore.service';

import { AuthService } from '../../services/auth.service';

type ManagedChurch = Church | FirestoreChurch;

type ManagedEvent = ChurchEvent | FirestoreEvent;

@Component({
  selector: 'ns-manage-events',
  standalone: true,
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './manage-events.component.html',
  styleUrls: ['./manage-events.component.css']
})
export class ManageEventsComponent implements OnInit {

  selectedChurchId: number | string | null = null;

  editingId: number | string | null = null;

  editingKey: string | null = null;

  onlineChurches: FirestoreChurch[] = [];

  onlineEvents: FirestoreEvent[] = [];

  participantCounts = new Map<string, number>();

  loading = false;

  saving = false;

  deleting = false;

  errorMessage = '';

  title = '';

  date = '';

  time = '';

  location = '';

  description = '';

  constructor(
    private router: RouterExtensions,

    private eventService: EventService,

    private eventFirestoreService: EventFirestoreService,

    private churchService: ChurchService,

    private churchFirestoreService: ChurchFirestoreService,

    private authService: AuthService,

    private cdr: ChangeDetectorRef
  ) {}

  // ==========================================
  // INITIALISATION
  // ==========================================

  async ngOnInit(): Promise<void> {

    await this.loadEvents();

  }

  // ==========================================
  // SESSION
  // ==========================================

  private isCurrentSession(uid: string): boolean {

    return this.authService.isLoggedIn()

      && this.authService.isAdmin()

      && this.authService.getCurrentUser()?.uid === uid;

  }

  get busy(): boolean {

    return this.loading || this.saving || this.deleting;

  }

  // ==========================================
  // EGLISES LOCALES
  // ==========================================

  get localChurches(): Church[] {

    const user = this.authService.getCurrentUser();

    if (!user || !this.isCurrentSession(user.uid)) {

      return [];

    }

    return this.churchService.getPastorChurches(user.id);

  }

  // ==========================================
  // TOUTES LES EGLISES
  // ==========================================

  get churches(): ManagedChurch[] {

    return [

      ...this.onlineChurches,

      ...this.localChurches

    ];

  }

  isOnlineChurch(
    church: ManagedChurch
  ): church is FirestoreChurch {

    return typeof church.id === 'string';

  }

  isOnlineEvent(
    event: ManagedEvent
  ): event is FirestoreEvent {

    return typeof event.id === 'string';

  }

  getEventKey(event: ManagedEvent): string {

    return this.isOnlineEvent(event)

      ? `firebase:${event.churchId}:${event.id}`

      : `local:${event.id}`;

  }

  // ==========================================
  // CHARGER LES EVENEMENTS FIREBASE
  // ==========================================

  async loadEvents(): Promise<void> {

    if (this.busy) {

      return;

    }

    const user = this.authService.getCurrentUser();

    if (!user || !this.isCurrentSession(user.uid)) {

      this.onlineChurches = [];

      this.onlineEvents = [];

      this.participantCounts.clear();

      return;

    }

    this.loading = true;

    this.errorMessage = '';

    this.onlineChurches = [];

    this.onlineEvents = [];

    this.participantCounts.clear();

    this.resetEdit();

    this.cdr.markForCheck();

    try {

      const churches =
        await this.churchFirestoreService.getPastorChurches();

      if (!this.isCurrentSession(user.uid)) {

        return;

      }

      this.onlineChurches = churches;

      const results = await Promise.allSettled(

        churches.map(church =>

          this.eventFirestoreService.getChurchEvents(church.id)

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
            'DAILY FAITH : Erreur chargement événements.',
            result.reason
          );

        }

      }

      this.onlineEvents = events.sort(

        (a, b) =>

          this.getSortTime(b) - this.getSortTime(a)

      );

      const counts = await Promise.allSettled(

        this.onlineEvents.map(async event => {

          const count =
            await this.eventFirestoreService.getParticipantsCount(

              event.churchId,

              event.id

            );

          return {

            key: this.getEventKey(event),

            count

          };

        })

      );

      if (!this.isCurrentSession(user.uid)) {

        return;

      }

      for (const result of counts) {

        if (result.status === 'fulfilled') {

          this.participantCounts.set(

            result.value.key,

            result.value.count

          );

        } else {

          partialError = true;

          console.error(
            'DAILY FAITH : Erreur participants.',
            result.reason
          );

        }

      }

      if (partialError) {

        this.errorMessage =
          'Certaines données Firebase sont indisponibles. Veuillez actualiser.';

      }

      console.log(

        'DAILY FAITH : Événements Firebase gestion =',

        this.onlineEvents.length

      );

      console.log(

        'DAILY FAITH : Événements locaux gestion =',

        this.localEvents.length

      );

    } catch (error) {

      console.error(

        'DAILY FAITH : Erreur gestion événements.',

        error

      );

      if (this.isCurrentSession(user.uid)) {

        this.errorMessage =
          'Impossible de charger les événements Firebase.';

      }

    } finally {

      if (!this.isCurrentSession(user.uid)) {

        this.onlineChurches = [];

        this.onlineEvents = [];

        this.participantCounts.clear();

        this.selectedChurchId = null;

        this.resetEdit();

      } else if (

        this.selectedChurchId !== null &&

        !this.churches.some(

          church => church.id === this.selectedChurchId

        )

      ) {

        this.selectedChurchId = null;

      }

      this.loading = false;

      this.cdr.markForCheck();

    }

  }

  // ==========================================
  // TRI DES EVENEMENTS FIREBASE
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

    const churchIds = this.localChurches.map(

      church => church.id

    );

    return this.eventService

      .getPastorEvents(user.id)

      .filter(event =>

        event.churchId !== undefined &&

        churchIds.includes(event.churchId)

      )

      .sort((a, b) => b.id - a.id);

  }

  // ==========================================
  // TOUS LES EVENEMENTS
  // ==========================================

  get allEvents(): ManagedEvent[] {

    return [

      ...this.onlineEvents,

      ...this.localEvents

    ];

  }

  get events(): ManagedEvent[] {

    if (this.selectedChurchId === null) {

      return this.allEvents;

    }

    return this.allEvents.filter(

      event => event.churchId === this.selectedChurchId

    );

  }

  // ==========================================
  // STATISTIQUES
  // ==========================================

  get totalChurches(): number | string {

    return this.loading || this.errorMessage

      ? '—'

      : this.churches.length;

  }

  get totalEvents(): number | string {

    return this.loading || this.errorMessage

      ? '—'

      : this.allEvents.length;

  }

  get totalParticipants(): number | string {

    if (this.loading || this.errorMessage) {

      return '—';

    }

    let total = 0;

    for (const event of this.allEvents) {

      const count = this.getParticipantsCount(event);

      if (typeof count !== 'number') {

        return '—';

      }

      total += count;

    }

    return total;

  }

  // ==========================================
  // FILTRER PAR EGLISE
  // ==========================================

  selectChurch(churchId: number | string | null): void {

    if (this.busy) {

      return;

    }

    this.selectedChurchId = churchId;

    this.resetEdit();

    this.cdr.markForCheck();

  }

  // ==========================================
  // NOM DE L'EGLISE
  // ==========================================

  getChurchName(event: ManagedEvent): string {

    return this.churches.find(

      church => church.id === event.churchId

    )?.name || 'Église inconnue';

  }

  // ==========================================
  // NOMBRE DE PARTICIPANTS
  // ==========================================

  getParticipantsCount(event: ManagedEvent): number | string {

    if (this.isOnlineEvent(event)) {

      return this.participantCounts.get(

        this.getEventKey(event)

      ) ?? '—';

    }

    return this.eventService.getParticipantsCount(event);

  }

  // ==========================================
  // MODIFIER UN EVENEMENT
  // ==========================================

  editEvent(event: ManagedEvent): void {

    if (this.busy) {

      return;

    }

    const key = this.getEventKey(event);

    if (!this.allEvents.some(

      item => this.getEventKey(item) === key

    )) {

      return;

    }

    this.editingId = event.id;

    this.editingKey = key;

    this.title = event.title;

    this.date = event.date;

    this.time = event.time;

    this.location = event.location;

    this.description = event.description;

    this.cdr.markForCheck();

  }

  isEditing(event: ManagedEvent): boolean {

    return this.editingKey === this.getEventKey(event);

  }

  // ==========================================
  // CHAMPS DU FORMULAIRE
  // ==========================================

  onTitleChange(args: any): void {

    this.title = args.object.text || '';

    this.cdr.markForCheck();

  }

  onDateChange(args: any): void {

    this.date = args.object.text || '';

    this.cdr.markForCheck();

  }

  onTimeChange(args: any): void {

    this.time = args.object.text || '';

    this.cdr.markForCheck();

  }

  onLocationChange(args: any): void {

    this.location = args.object.text || '';

    this.cdr.markForCheck();

  }

  onDescriptionChange(args: any): void {

    this.description = args.object.text || '';

    this.cdr.markForCheck();

  }

  // ==========================================
  // VALIDATION
  // ==========================================

  get canSave(): boolean {

    return !this.busy

      && this.authService.isLoggedIn()

      && this.authService.isAdmin()

      && this.editingKey !== null

      && !!this.title.trim()

      && !!this.date.trim()

      && !!this.time.trim()

      && !!this.location.trim()

      && !!this.description.trim()

      && this.title.trim().length <= 200

      && this.date.trim().length <= 50

      && this.time.trim().length <= 30

      && this.location.trim().length <= 300

      && this.description.trim().length <= 10000;

  }

  // ==========================================
  // ENREGISTRER LES MODIFICATIONS
  // ==========================================

  async saveEvent(): Promise<void> {

    if (this.busy) {

      return;

    }

    const user = this.authService.getCurrentUser();

    if (!user || !this.isCurrentSession(user.uid)) {

      return;

    }

    if (!this.canSave) {

      await alert(
        'Veuillez vérifier tous les champs du formulaire.'
      );

      return;

    }

    const event = this.allEvents.find(

      item => this.getEventKey(item) === this.editingKey

    );

    if (!event) {

      await alert('Événement introuvable.');

      return;

    }

    const input = {

      title: this.title.trim(),

      date: this.date.trim(),

      time: this.time.trim(),

      location: this.location.trim(),

      description: this.description.trim()

    };

    this.saving = true;

    this.cdr.markForCheck();

    let saved = false;

    try {

      // Modification Firebase

      if (this.isOnlineEvent(event)) {

        await this.eventFirestoreService.updateEvent(

          event.churchId,

          event.id,

          input

        );

        saved = true;

        if (!this.isCurrentSession(user.uid)) {

          return;

        }

        this.onlineEvents = this.onlineEvents.map(

          item =>

            this.getEventKey(item) === this.getEventKey(event)

              ? { ...item, ...input }

              : item

        );

        console.log(

          'DAILY FAITH : Événement Firebase modifié depuis la gestion.',

          event.id

        );

      } else {

        // Modification locale

        const success = this.eventService.updateEvent(

          event.id,

          input.title,

          input.date,

          input.time,

          input.location,

          input.description

        );

        if (!success) {

          throw new Error(
            'Impossible de modifier cet événement local.'
          );

        }

        saved = true;

      }

      this.resetEdit();

      this.cdr.markForCheck();

      await alert({

        title: 'Événement modifié',

        message: 'Vos modifications ont été enregistrées.',

        okButtonText: 'OK'

      });

    } catch (error) {

      console.error(

        'DAILY FAITH : Erreur modification événement.',

        error

      );

      if (this.isCurrentSession(user.uid)) {

        await alert(

          saved

            ? 'Modification enregistrée. Veuillez actualiser la liste.'

            : 'Impossible de confirmer la modification. Veuillez actualiser avant de réessayer.'

        );

      }

    } finally {

      if (!this.isCurrentSession(user.uid)) {

        this.onlineChurches = [];

        this.onlineEvents = [];

        this.participantCounts.clear();

        this.resetEdit();

      }

      this.saving = false;

      this.cdr.markForCheck();

    }

  }

  // ==========================================
  // ANNULER LES MODIFICATIONS
  // ==========================================

  private resetEdit(): void {

    this.editingId = null;

    this.editingKey = null;

    this.title = '';

    this.date = '';

    this.time = '';

    this.location = '';

    this.description = '';

  }

  cancelEdit(): void {

    if (this.busy) {

      return;

    }

    this.resetEdit();

    this.cdr.markForCheck();

  }

  // ==========================================
  // SUPPRIMER UN EVENEMENT
  // ==========================================

  async deleteEvent(event: ManagedEvent): Promise<void> {

    if (this.busy) {

      return;

    }

    const user = this.authService.getCurrentUser();

    if (!user || !this.isCurrentSession(user.uid)) {

      return;

    }

    const key = this.getEventKey(event);

    if (!this.allEvents.some(

      item => this.getEventKey(item) === key

    )) {

      return;

    }

    this.deleting = true;

    this.cdr.markForCheck();

    let deleted = false;

    try {

      const result = await confirm({

        title: 'Supprimer un événement',

        message: this.isOnlineEvent(event)

          ? `Voulez-vous supprimer "${event.title}" ? L’événement ne sera plus accessible dans l’application.`

          : `Voulez-vous supprimer "${event.title}" ? Les inscriptions locales associées seront également supprimées.`,

        okButtonText: 'Supprimer',

        cancelButtonText: 'Annuler'

      });

      if (!result || !this.isCurrentSession(user.uid)) {

        return;

      }

      // Suppression Firebase

      if (this.isOnlineEvent(event)) {

        await this.eventFirestoreService.deleteEvent(

          event.churchId,

          event.id

        );

        deleted = true;

        if (!this.isCurrentSession(user.uid)) {

          return;

        }

        this.onlineEvents = this.onlineEvents.filter(

          item => this.getEventKey(item) !== key

        );

        this.participantCounts.delete(key);

        console.log(

          'DAILY FAITH : Événement Firebase supprimé depuis la gestion.',

          event.id

        );

      } else {

        // Suppression locale

        const success = this.eventService.deleteEvent(

          event.id

        );

        if (!success) {

          throw new Error(
            'Impossible de supprimer cet événement local.'
          );

        }

        deleted = true;

      }

      if (this.editingKey === key) {

        this.resetEdit();

      }

      this.cdr.markForCheck();

      await alert({

        title: 'Événement supprimé',

        message: 'Votre événement a été supprimé avec succès.',

        okButtonText: 'OK'

      });

    } catch (error) {

      console.error(

        'DAILY FAITH : Erreur suppression événement.',

        error

      );

      if (this.isCurrentSession(user.uid)) {

        await alert(

          deleted

            ? 'Événement supprimé. Veuillez actualiser la liste.'

            : 'Impossible de confirmer la suppression. Veuillez actualiser la liste.'

        );

      }

    } finally {

      if (!this.isCurrentSession(user.uid)) {

        this.onlineChurches = [];

        this.onlineEvents = [];

        this.participantCounts.clear();

        this.resetEdit();

      }

      this.deleting = false;

      this.cdr.markForCheck();

    }

  }

  // ==========================================
  // CREER UN EVENEMENT
  // ==========================================

  createEvent(): void {

    if (this.busy) {

      return;

    }

    this.router.navigate(['/create-event']);

  }

  // ==========================================
  // RETOUR AU TABLEAU DE BORD
  // ==========================================

  goBack(): void {

    if (this.busy) {

      return;

    }

    this.router.navigate(['/admin'], {

      clearHistory: true

    });

  }

}