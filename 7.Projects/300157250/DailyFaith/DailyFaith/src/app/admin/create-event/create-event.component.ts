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

import { EventService } from '../../services/event.service';

import {
  EventFirestoreService
} from '../../services/event-firestore.service';

import {
  NotificationService
} from '../../services/notification.service';

import {
  Church,
  ChurchService
} from '../../services/church.service';

import {
  FirestoreChurch,
  ChurchFirestoreService
} from '../../services/church-firestore.service';

import { AuthService } from '../../services/auth.service';

import {
  ChurchImageService
} from '../../services/church-image.service';

type SelectableChurch = Church | FirestoreChurch;

@Component({
  selector: 'ns-create-event',
  standalone: true,
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './create-event.component.html',
  styleUrls: ['./create-event.component.css']
})
export class CreateEventComponent implements OnInit {

  selectedChurchId: number | string | null = null;

  onlineChurches: FirestoreChurch[] = [];

  loading = false;

  publishing = false;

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

    private imageService: ChurchImageService,

    private notificationService: NotificationService,

    private cdr: ChangeDetectorRef
  ) {}

  // Vérifier le mode de publication

  typeofSelectedChurchIsOnline(): boolean {

    return typeof this.selectedChurchId === 'string';

  }

  // ==========================================
  // INITIALISATION
  // ==========================================

  async ngOnInit(): Promise<void> {

    await this.loadChurches();

  }

  // ==========================================
  // VERIFICATION DE LA SESSION
  // ==========================================

  private isCurrentSession(uid: string): boolean {

    return this.authService.isLoggedIn()

      && this.authService.isAdmin()

      && this.authService.getCurrentUser()?.uid === uid;

  }

  // ==========================================
  // EGLISES LOCALES
  // ==========================================

  get localChurches(): Church[] {

    const user = this.authService.getCurrentUser();

    if (
      !user ||
      !this.authService.isLoggedIn() ||
      !this.authService.isAdmin()
    ) {

      return [];

    }

    return this.churchService.getPastorChurches(user.id);

  }

  // ==========================================
  // TOUTES LES EGLISES
  // ==========================================

  get churches(): SelectableChurch[] {

    return [

      ...this.onlineChurches,

      ...this.localChurches

    ];

  }

  // ==========================================
  // CHARGER LES EGLISES FIREBASE
  // ==========================================

  async loadChurches(): Promise<void> {

    if (this.loading || this.publishing) {
      return;
    }

    const user = this.authService.getCurrentUser();

    if (!user || !this.isCurrentSession(user.uid)) {

      this.onlineChurches = [];

      this.selectedChurchId = null;

      return;

    }

    this.loading = true;

    this.errorMessage = '';

    this.onlineChurches = [];

    this.selectedChurchId = null;

    this.cdr.markForCheck();

    try {

      const churches =
        await this.churchFirestoreService.getPastorChurches();

      if (!this.isCurrentSession(user.uid)) {
        return;
      }

      this.onlineChurches = churches;

      console.log(
        'DAILY FAITH : Églises Firebase création événement =',
        this.onlineChurches.length
      );

      console.log(
        'DAILY FAITH : Églises locales création événement =',
        this.localChurches.length
      );

    } catch (error) {

      console.error(
        'DAILY FAITH : Erreur chargement des églises.',
        error
      );

      if (this.isCurrentSession(user.uid)) {

        this.errorMessage =
          'Impossible de charger les églises en ligne.';

      }

    } finally {

      if (this.isCurrentSession(user.uid)) {

        if (this.churches.length === 1) {

          this.selectedChurchId = this.churches[0].id;

        }

      } else {

        this.onlineChurches = [];

        this.selectedChurchId = null;

      }

      this.loading = false;

      this.cdr.markForCheck();

    }

  }

  // ==========================================
  // IDENTIFIER UNE EGLISE FIREBASE
  // ==========================================

  isOnlineChurch(
    church: SelectableChurch
  ): church is FirestoreChurch {

    return typeof church.id === 'string';

  }

  // ==========================================
  // SELECTIONNER UNE EGLISE
  // ==========================================

  selectChurch(church: SelectableChurch): void {

    if (this.loading || this.publishing) {
      return;
    }

    this.selectedChurchId = church.id;

    this.cdr.markForCheck();

  }

  // ==========================================
  // LOGO DE L'EGLISE
  // ==========================================

  getLogoPath(church: SelectableChurch): string {

    if (this.isOnlineChurch(church)) {

      return church.logo || '';

    }

    return this.imageService.getImagePath(
      church.logo || ''
    );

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
  // VERIFIER LE FORMULAIRE
  // ==========================================

  get canPublish(): boolean {

    return !this.loading

      && !this.publishing

      && this.authService.isLoggedIn()

      && this.authService.isAdmin()

      && this.selectedChurchId !== null

      && !!this.title.trim()

      && !!this.date.trim()

      && !!this.time.trim()

      && !!this.location.trim()

      && !!this.description.trim();

  }

  // ==========================================
  // PUBLIER UN EVENEMENT
  // ==========================================

  async publishEvent(): Promise<void> {

    if (this.publishing || this.loading) {
      return;
    }

    const user = this.authService.getCurrentUser();

    if (!user || !this.isCurrentSession(user.uid)) {

      await alert('Votre session est invalide.');

      return;

    }

    if (this.selectedChurchId === null) {

      await alert('Veuillez sélectionner une église.');

      return;

    }

    if (!this.canPublish) {

      await alert('Veuillez remplir tous les champs.');

      return;

    }

    const church = this.churches.find(
      item => item.id === this.selectedChurchId
    );

    if (!church) {

      await alert('Église introuvable.');

      return;

    }

    const input = {

      title: this.title.trim(),

      date: this.date.trim(),

      time: this.time.trim(),

      location: this.location.trim(),

      description: this.description.trim()

    };

    this.publishing = true;

    this.cdr.markForCheck();

    let saved = false;

    try {

      // ======================================
      // PUBLICATION FIREBASE
      // ======================================

      if (this.isOnlineChurch(church)) {

        const eventId =
          await this.eventFirestoreService.createEvent(
            church.id,
            input
          );

        saved = true;

        if (!this.isCurrentSession(user.uid)) {
          return;
        }

        console.log(
          'DAILY FAITH : Publication événement Firebase réussie.',
          eventId
        );

        await alert({

          title: 'Événement publié',

          message:
            `Votre événement a été publié en ligne pour ${church.name}.`,

          okButtonText: 'OK'

        });

      } else {

        // ====================================
        // PUBLICATION LOCALE
        // ====================================

        const success = this.eventService.addEvent(

          input.title,

          input.date,

          input.time,

          input.location,

          input.description,

          church.id

        );

        if (!success) {

          throw new Error(
            'Impossible de publier cet événement local.'
          );

        }

        saved = true;

        // Notification interne locale

        const notified =
          this.notificationService.addNotification(

            'Nouvel événement',

            `${input.title}\n${input.date} à ${input.time}\n${input.location}`,

            church.id,

            'event'

          );

        await alert({

          title: 'Événement publié',

          message: notified

            ? `Votre événement local a été publié pour ${church.name}. Une notification interne a été créée.`

            : 'Votre événement local a été publié, mais la notification n’a pas pu être créée.',

          okButtonText: 'OK'

        });

      }

      if (this.isCurrentSession(user.uid)) {

        this.router.navigate(['/admin'], {

          clearHistory: true

        });

      }

    } catch (error) {

      console.error(
        'DAILY FAITH : Erreur publication événement.',
        error
      );

      if (this.isCurrentSession(user.uid)) {

        await alert({

          title: saved
            ? 'Événement enregistré'
            : 'Publication impossible',

          message: saved

            ? 'L’événement a été enregistré, mais une opération supplémentaire a échoué.'

            : error instanceof Error

              ? error.message

              : 'Impossible de confirmer la publication. Vérifiez votre connexion et les événements enregistrés avant de réessayer.',

          okButtonText: 'OK'

        });

        if (saved && this.isCurrentSession(user.uid)) {

          this.router.navigate(['/admin'], {
            clearHistory: true
          });

        }

      }

    } finally {

      this.publishing = false;

      this.cdr.markForCheck();

    }

  }

  // ==========================================
  // CREER UNE EGLISE
  // ==========================================

  createChurch(): void {

    if (this.loading || this.publishing) {
      return;
    }

    this.router.navigate(['/create-church']);

  }

  // ==========================================
  // RETOUR AU TABLEAU DE BORD
  // ==========================================

  cancel(): void {

    if (this.loading || this.publishing) {
      return;
    }

    this.router.navigate(['/admin'], {

      clearHistory: true

    });

  }

}