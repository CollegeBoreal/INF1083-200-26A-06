import { Component, DestroyRef, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { Application, Page } from '@nativescript/core';
import { NavigationState, Screen } from './navigation.state';
import { MarketState } from './pages/marketplace/marketplace.state';
import { CommunityState } from './pages/community/community.state';
import { InspirationState } from './pages/inspiration/inspiration.state';
import { ProfileState } from './pages/profile/profile.state';
import { icon, info } from './shared/ui-helpers';
import { HomeComponent } from './pages/home/home.component';
import { HomeState } from './pages/home/home.state';
import { MarketplaceComponent } from './pages/marketplace/marketplace.component';
import { CommunityComponent } from './pages/community/community.component';
import { InspirationComponent } from './pages/inspiration/inspiration.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { FavoritesComponent } from './pages/marketplace/favorites.component';
import { MyListingsComponent } from './pages/marketplace/my-listings.component';
import { ArticleDetailComponent } from './pages/marketplace/article-detail.component';
import { ListingFormComponent } from './pages/marketplace/listing-form.component';
import { MyPostsComponent } from './pages/community/my-posts.component';
import { PostFormComponent } from './pages/community/post-form.component';
import { WardrobeComponent } from './pages/inspiration/wardrobe.component';
import { RoomDecorComponent } from './pages/inspiration/room-decor.component';
import { SavedInspirationComponent } from './pages/inspiration/saved-inspiration.component';
import { ProfileFormComponent } from './pages/profile/profile-form.component';
import { SettingsComponent } from './pages/profile/settings.component';
import { AccountComponent } from './auth/account.component';
import { StoreService } from './services/store.service';
import { MessagingService } from './services/messaging.service';
import { MessagesComponent } from './pages/messages/messages.component';
import { ConversationComponent } from './pages/messages/conversation.component';
import { NotificationsComponent } from './pages/profile/notifications.component';

@Component({
  selector: 'sm-second-main',
  imports: [
    NativeScriptCommonModule,
    HomeComponent,
    MarketplaceComponent,
    CommunityComponent,
    InspirationComponent,
    ProfileComponent,
    FavoritesComponent,
    MyListingsComponent,
    ArticleDetailComponent,
    ListingFormComponent,
    MyPostsComponent,
    PostFormComponent,
    WardrobeComponent,
    RoomDecorComponent,
    SavedInspirationComponent,
    ProfileFormComponent,
    SettingsComponent,
    AccountComponent,
    MessagesComponent,
    ConversationComponent,
    NotificationsComponent,
  ],
  providers: [StoreService, NavigationState, HomeState, MarketState, CommunityState, InspirationState, ProfileState, MessagingService],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './second-main.component.html',
})
export class SecondMainComponent {
  private readonly navigation = inject(NavigationState);
  readonly market = inject(MarketState);
  readonly community = inject(CommunityState);
  readonly messages = inject(MessagingService);
  readonly store = inject(StoreService);
  readonly screen = this.navigation.screen;
  readonly history = this.navigation.history;
  readonly tab = this.navigation.tab;
  readonly icon = icon;
  readonly tabs = [
    { label: 'Accueil', screen: 'Accueil', icon: 'home' },
    { label: 'Marché', screen: 'Marché', icon: 'bag' },
    { label: 'Communauté', screen: 'Communauté', icon: 'people' },
    { label: 'Inspiration', screen: 'Inspiration', icon: 'spark' },
    { label: 'Profil', screen: 'Mon profil', icon: 'person' },
  ] as const;

  constructor() {
    inject(Page).actionBarHidden = true;
    void this.messages.refresh().catch(() => { /* L’ouverture de Messages affiche l’erreur si elle persiste. */ });
    const androidApp = Application.android;
    const lifetime = inject(DestroyRef);
    if (this.store.remoteMode) {
      void this.store.refreshRemote();
      const timer = setInterval(() => {
        if (Application.android?.foregroundActivity && this.messages.validSession) {
          void this.messages.refresh(this.screen() === 'Conversation').catch(() => {});
        }
      }, 8000);
      lifetime.onDestroy(() => clearInterval(timer));
    }
    // Une fois le clavier fermé par Android, Retour dépile les écrans secondaires.
    const listener = (event: { cancel: boolean }) => {
      if (this.history().length || this.tab() !== 'Accueil') {
        event.cancel = true;
        this.back();
      }
    };
    androidApp?.on('activityBackPressed', listener);
    lifetime.onDestroy(() => androidApp?.off('activityBackPressed', listener));
  }

  open(screen: Screen) { this.navigation.open(screen); }
  async openMessages() {
    if (this.screen() === 'Messages') return;
    const screen = this.screen();
    try {
      await this.messages.refresh();
      if (this.messages.validSession && this.screen() === screen) this.open('Messages');
    } catch (error) {
      info('Messages', error.message);
    }
  }
  selectTab(screen: Screen) {
    this.navigation.selectTab(screen);
    void this.store.refreshRemote();
  }
  back() { this.navigation.back(); }
}
