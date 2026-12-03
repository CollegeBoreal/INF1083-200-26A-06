import { ChangeDetectionStrategy, Component, NO_ERRORS_SCHEMA, computed, inject, signal } from '@angular/core';
import { NativeScriptCommonModule, RouterExtensions } from '@nativescript/angular';
import { Page } from '@nativescript/core';
import { LANGUAGES, LEVELS } from '../data/languages';
import { LangCode, Level } from '../models/lesson.model';
import { ContentGeneratorService } from '../services/content-generator.service';
import { SettingsService } from '../services/settings.service';

/** First screen: the user picks the language they speak, the one they want to learn, and their level. */
@Component({
  selector: 'ns-welcome',
  templateUrl: './welcome.component.html',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomeComponent {
  private readonly settingsService = inject(SettingsService);
  private readonly generator = inject(ContentGeneratorService);
  private readonly router = inject(RouterExtensions);

  readonly languages = LANGUAGES;
  readonly levels = LEVELS;

  readonly nativeLang = signal<LangCode>(this.settingsService.settings()?.nativeLang ?? 'fr');
  readonly targetLang = signal<LangCode>(this.settingsService.settings()?.targetLang ?? 'en');
  readonly level = signal<Level>(this.settingsService.settings()?.level ?? 'beginner');

  /** You can't learn the language you already chose as your own. */
  readonly targetChoices = computed(() => this.languages.filter((l) => l.code !== this.nativeLang()));

  constructor() {
    inject(Page).actionBarHidden = true;
  }

  chooseNative(code: LangCode): void {
    this.nativeLang.set(code);
    if (this.targetLang() === code) {
      this.targetLang.set(this.targetChoices()[0].code);
    }
  }

  chooseTarget(code: LangCode): void {
    this.targetLang.set(code);
  }

  chooseLevel(level: Level): void {
    this.level.set(level);
  }

  start(): void {
    this.settingsService.save({
      nativeLang: this.nativeLang(),
      targetLang: this.targetLang(),
      level: this.level(),
    });
    this.generator.restart();
    this.router.navigate(['/feed'], { clearHistory: true });
  }
}
