import { inject, Injectable, signal } from '@angular/core';
import { Dialogs } from '@nativescript/core';
import { Profile } from '../../models/models';
import { NavigationState, Screen } from '../../navigation.state';
import { StoreService } from '../../services/store.service';
import { PhotosService } from '../../services/photos.service';

@Injectable()
export class ProfileState {
  private readonly store = inject(StoreService);
  private readonly photos = inject(PhotosService);
  private readonly navigation = inject(NavigationState);
  readonly data = this.store.state;
  // Le résultat asynchrone des dialogues doit rafraîchir les formulaires.
  private readonly draftVersion = signal(0);
  private refreshDraft() { this.draftVersion.update(version => version + 1); }

  readonly profileLinks: { label: string; screen: Screen; icon: string }[] = [
    { label: 'Mes annonces', screen: 'Mes annonces', icon: 'bag' },
    { label: 'Mes favoris', screen: 'Favoris', icon: 'spark' },
    { label: 'Ma garde-robe', screen: 'Ma garde-robe', icon: 'shirt' },
    { label: 'Mes inspirations', screen: 'Mes inspirations', icon: 'lamp' },
    { label: 'Mes publications', screen: 'Mes publications', icon: 'book' },
  ];

  private draftProfileValue: Profile = { ...this.data().profile };
  get draftProfile() { this.draftVersion(); return this.draftProfileValue; }
  set draftProfile(value: Profile) { this.draftProfileValue = value; this.refreshDraft(); }

  editProfile() {
    this.draftProfile = { ...this.data().profile };
    this.navigation.open('Modifier mon profil');
  }

  async profilePhoto() {
    const draft = this.draftProfile;
    const image = await this.photos.pick();
    if (image) {
      if (draft === this.draftProfile && this.navigation.screen() === 'Modifier mon profil') {
        this.store.releasePhotos([draft.photo]);
        draft.photo = image;
      } else this.store.releasePhotos([image]);
    }
    this.refreshDraft();
  }

  async saveProfile() {
    const name = this.draftProfile.name.trim();
    const city = this.draftProfile.city.trim();
    if (!name || !city) {
      void Dialogs.alert('Renseignez votre nom et votre localisation.');
      return;
    }
    const draft = this.draftProfile;
    if (await this.store.savePersonal({ profile: { ...draft, name, city, bio: draft.bio.trim() } }) &&
        this.navigation.screen() === 'Modifier mon profil' && draft === this.draftProfile) this.navigation.back();
  }

  constructor() {
    this.navigation.onExit("Modifier mon profil", () => this.store.releasePhotos([this.draftProfile.photo]));
  }
}
