import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { Dialogs } from '@nativescript/core';
import { StoreService } from '../../services/store.service';
import { NavigationState } from '../../navigation.state';
import { MarketState } from '../../pages/marketplace/marketplace.state';
import { CommunityState } from '../../pages/community/community.state';
import { InspirationState } from '../../pages/inspiration/inspiration.state';
import { ProfileState } from './profile.state';
import { info } from '../../shared/ui-helpers';

@Component({
  selector: 'sm-settings',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './settings.component.html',
})
export class SettingsComponent {
  readonly navigation = inject(NavigationState);
  readonly market = inject(MarketState);
  readonly community = inject(CommunityState);
  readonly inspiration = inject(InspirationState);
  readonly profile = inject(ProfileState);
  readonly info = info;
  readonly store = inject(StoreService);

  async reset() {
    if (await Dialogs.confirm({ title: 'Réinitialiser les données ?', message: 'Les annonces, favoris, publications, tenues et réglages locaux seront réinitialisés.', okButtonText: 'Réinitialiser', cancelButtonText: 'Annuler' })) {
      this.store.reset();
      this.inspiration.resetSelection();
      this.community.openComments.set(undefined);
      this.community.topic.set('');
      this.market.resetFilters();
      this.navigation.selectTab('Accueil');
    }
  }
}
