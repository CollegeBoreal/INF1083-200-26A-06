import { computed, Injectable, signal } from '@angular/core';

export type Screen = 'Accueil' | 'Marché' | 'Communauté' | 'Inspiration' | 'Mon profil' |
  'Détail' | 'Annonce' | 'Favoris' | 'Mes annonces' | 'Publication' | 'Mes publications' |
  'Ma garde-robe' | 'Mon espace déco' | 'Mes inspirations' | 'Modifier mon profil' | 'Paramètres' | 'Mon compte' |
  'Messages' | 'Conversation' | 'Notifications';

@Injectable()
export class NavigationState {
  readonly tab = signal<Screen>('Accueil');
  readonly history = signal<Screen[]>([]);
  readonly screen = computed(() => this.history().at(-1) ?? this.tab());
  private readonly exitHandlers = new Map<Screen, () => void>();
  private readonly backHandlers = new Map<Screen, () => boolean>();

  onExit(screen: Screen, handler: () => void) { this.exitHandlers.set(screen, handler); }
  beforeBack(screen: Screen, handler: () => boolean) { this.backHandlers.set(screen, handler); }

  // Chaque domaine peut libérer ses propres ressources en quittant un brouillon.
  selectTab(screen: Screen) {
    this.exitHandlers.get(this.screen())?.();
    this.history.set([]);
    this.tab.set(screen);
  }

  open(screen: Screen) {
    this.history.update(history => [...history, screen]);
  }

  back() {
    const screen = this.screen();
    if (this.backHandlers.get(screen)?.()) return;
    if (!this.history().length) {
      this.selectTab('Accueil');
      return;
    }
    this.exitHandlers.get(screen)?.();
    this.history.update(history => history.slice(0, -1));
  }
}
