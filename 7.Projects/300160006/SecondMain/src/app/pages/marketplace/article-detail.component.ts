import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { MarketState } from './marketplace.state';
import { info, share } from '../../shared/ui-helpers';
import { ArticleSummaryComponent } from '../../shared/article-summary.component';
import { MessagingService } from '../../services/messaging.service';
import { StoreService } from '../../services/store.service';
import { Article, Profile } from '../../models/models';
import { NavigationState } from '../../navigation.state';

@Component({
  selector: 'sm-article-detail',
  imports: [NativeScriptCommonModule, ArticleSummaryComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './article-detail.component.html',
})
export class ArticleDetailComponent {
  readonly market = inject(MarketState);
  private readonly store = inject(StoreService);
  private readonly messages = inject(MessagingService);
  private readonly navigation = inject(NavigationState);
  readonly share = share;
  contacting = false;
  seller?: Profile;

  canContact(article: Article) {
    return this.store.canContact(article);
  }

  async showSeller(article: Article) {
    try {
      this.seller = await this.store.seller(article);
    } catch (error) {
      info('Profil du vendeur', error.message);
    }
  }

  async contact(id: number) {
    if (this.contacting) return;
    this.contacting = true;
    try {
      await this.messages.start(id);
      if (this.messages.validSession && this.navigation.screen() === 'Détail' && this.market.currentArticle()?.id === id) {
        this.navigation.open('Conversation');
      }
    } catch (error) {
      info('Messages', error.message);
    } finally {
      this.contacting = false;
    }
  }
}
