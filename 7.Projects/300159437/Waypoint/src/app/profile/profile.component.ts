import { ChangeDetectionStrategy, Component, NO_ERRORS_SCHEMA, computed, inject } from '@angular/core';
import { NativeScriptCommonModule, RouterExtensions } from '@nativescript/angular';
import { Dialogs } from '@nativescript/core';
import { findConcept } from '../data/concepts';
import { LEVELS, languageOf } from '../data/languages';
import { ContentGeneratorService } from '../services/content-generator.service';
import { ProgressService } from '../services/progress.service';
import { SettingsService } from '../services/settings.service';

/** Stats, saved words and settings. */
@Component({
  selector: 'ns-profile',
  templateUrl: './profile.component.html',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  private readonly settingsService = inject(SettingsService);
  private readonly generator = inject(ContentGeneratorService);
  private readonly router = inject(RouterExtensions);
  readonly progress = inject(ProgressService);

  readonly learning = computed(() => {
    const s = this.settingsService.settings();
    if (!s) return '';
    const target = languageOf(s.targetLang);
    const native = languageOf(s.nativeLang);
    const level = LEVELS.find((l) => l.code === s.level);
    return `${target.flag} Learning ${target.name} from ${native.name} · ${level?.label ?? ''}`;
  });

  readonly favorites = computed(() => {
    const s = this.settingsService.settings();
    if (!s) return [];
    return this.progress
      .state()
      .favorites.map((id) => findConcept(id))
      .filter((c) => !!c)
      .map((c) => `${c.emoji}  ${c.word[s.targetLang]}  =  ${c.word[s.nativeLang]}`);
  });

  goBack(): void {
    this.router.back();
  }

  changeLanguages(): void {
    this.router.navigate(['/welcome'], { clearHistory: true });
  }

  async resetProgress(): Promise<void> {
    const confirmed = await Dialogs.confirm({
      title: 'Reset progress?',
      message: 'Your words, quiz score and saved words for this language will be erased.',
      okButtonText: 'Reset',
      cancelButtonText: 'Cancel',
    });
    if (confirmed) {
      this.progress.reset();
      this.generator.restart();
    }
  }
}
