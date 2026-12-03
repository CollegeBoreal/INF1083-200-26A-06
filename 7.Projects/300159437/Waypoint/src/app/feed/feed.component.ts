import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NO_ERRORS_SCHEMA,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { NativeScriptCommonModule, RouterExtensions } from '@nativescript/angular';
import { CoreTypes, Page, Screen, SwipeDirection, SwipeGestureEventData, View } from '@nativescript/core';
import { languageOf } from '../data/languages';
import { AnimationKind, FeedCard } from '../models/lesson.model';
import { ContentGeneratorService } from '../services/content-generator.service';
import { ProgressService } from '../services/progress.service';
import { SettingsService } from '../services/settings.service';

/** "Ease out back": a small overshoot that makes animations feel bouncy. */
const BOUNCY = CoreTypes.AnimationCurve.cubicBezier(0.34, 1.56, 0.64, 1);

/** Main screen: a vertical, TikTok-like feed of animated learning cards. */
@Component({
  selector: 'ns-feed',
  templateUrl: './feed.component.html',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeedComponent implements OnInit, AfterViewInit {
  private readonly settingsService = inject(SettingsService);
  private readonly generator = inject(ContentGeneratorService);
  private readonly router = inject(RouterExtensions);
  readonly progress = inject(ProgressService);

  @ViewChild('card', { static: true }) cardRef: ElementRef<View>;
  @ViewChild('emoji', { static: true }) emojiRef: ElementRef<View>;
  @ViewChild('content', { static: true }) contentRef: ElementRef<View>;

  /** Cards already generated, so the user can scroll back down. */
  private history: FeedCard[] = [];
  private index = 0;
  private animating = false;

  readonly current = signal<FeedCard>(null);
  readonly position = signal(0);
  readonly quizAnswer = signal<number | null>(null);
  readonly spokenDone = signal(false);

  readonly text = computed(() => {
    const c = this.current();
    if (!c) return null;
    return {
      word: c.concept.word[c.target],
      wordNative: c.concept.word[c.native],
      example: c.concept.example[c.target],
      exampleNative: c.concept.example[c.native],
    };
  });

  readonly topLabel = computed(() => {
    const target = this.settingsService.settings()?.targetLang ?? 'en';
    const lang = languageOf(target);
    return `${lang.flag} ${lang.name}   🔥 ${this.progress.streak()}   📚 ${this.progress.wordsLearned()}`;
  });

  readonly isFavorite = computed(() => {
    const c = this.current();
    return !!c && this.progress.state().favorites.includes(c.concept.id);
  });

  readonly quizFeedback = computed(() => {
    const c = this.current();
    const answer = this.quizAnswer();
    if (!c || answer === null) return '';
    return answer === c.correctIndex
      ? 'Correct! 🎉 Swipe up for more'
      : `Not quite 😅 It means "${c.options[c.correctIndex]}"`;
  });

  constructor() {
    inject(Page).actionBarHidden = true;
  }

  ngOnInit(): void {
    this.progress.init();
    this.history = [this.generate()];
    this.show(0);
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.playCardAnimation(), 100);
  }

  onSwipe(args: SwipeGestureEventData): void {
    if (args.direction === SwipeDirection.up) {
      this.go(1);
    } else if (args.direction === SwipeDirection.down) {
      this.go(-1);
    }
  }

  answer(optionIndex: number): void {
    const c = this.current();
    if (c?.type !== 'quiz' || this.quizAnswer() !== null) return;
    this.quizAnswer.set(optionIndex);
    this.progress.recordQuiz(c.concept.id, optionIndex === c.correctIndex);
  }

  optionClass(optionIndex: number): string {
    const answer = this.quizAnswer();
    const c = this.current();
    if (answer === null || !c) return 'option';
    if (optionIndex === c.correctIndex) return 'option option-correct';
    if (optionIndex === answer) return 'option option-wrong';
    return 'option option-faded';
  }

  markSpoken(): void {
    if (this.spokenDone()) return;
    this.spokenDone.set(true);
    this.progress.recordSpoken();
  }

  toggleFavorite(): void {
    const c = this.current();
    if (c) this.progress.toggleFavorite(c.concept.id);
  }

  replay(): void {
    this.playCardAnimation();
  }

  openProfile(): void {
    this.router.navigate(['/profile']);
  }

  /** Moves to the next (+1) or previous (-1) card with a slide animation. */
  private async go(delta: 1 | -1): Promise<void> {
    if (this.animating || (delta < 0 && this.index === 0)) return;
    this.animating = true;
    const card = this.cardRef.nativeElement;
    const height = Screen.mainScreen.heightDIPs;

    try {
      await card.animate({
        translate: { x: 0, y: -delta * height * 0.6 },
        opacity: 0,
        duration: 200,
        curve: CoreTypes.AnimationCurve.easeIn,
      });

      const nextIndex = this.index + delta;
      if (nextIndex >= this.history.length) {
        this.history.push(this.generate());
      }
      this.show(nextIndex);

      card.translateY = delta * height * 0.6;
      await card.animate({
        translate: { x: 0, y: 0 },
        opacity: 1,
        duration: 260,
        curve: CoreTypes.AnimationCurve.easeOut,
      });
    } catch {
      card.translateY = 0;
      card.opacity = 1;
    } finally {
      this.animating = false;
    }
    this.playCardAnimation();
  }

  private show(index: number): void {
    this.index = index;
    this.position.set(index);
    const card = this.history[index];
    this.current.set(card);
    this.quizAnswer.set(null);
    this.spokenDone.set(false);
    if (card.type === 'word' || card.type === 'phrase') {
      this.progress.markSeen(card.concept.id);
    }
  }

  private generate(): FeedCard {
    const s = this.settingsService.settings();
    return this.generator.next(s.nativeLang, s.targetLang, s.level);
  }

  /** The "video" part: the emoji moves and the text slides in. */
  private playCardAnimation(): void {
    const emoji = this.emojiRef?.nativeElement;
    const content = this.contentRef?.nativeElement;
    const card = this.current();
    if (!emoji || !content || !card) return;

    content.opacity = 0;
    content.translateY = 40;
    content
      .animate({ opacity: 1, translate: { x: 0, y: 0 }, duration: 450, delay: 250, curve: BOUNCY })
      .catch(() => {});

    this.animateEmoji(emoji, card.animation).catch(() => {});
  }

  private async animateEmoji(emoji: View, kind: AnimationKind): Promise<void> {
    emoji.scaleX = 1;
    emoji.scaleY = 1;
    emoji.rotate = 0;
    emoji.translateY = 0;

    switch (kind) {
      case 'pop':
        emoji.scaleX = 0.2;
        emoji.scaleY = 0.2;
        await emoji.animate({ scale: { x: 1, y: 1 }, duration: 600, curve: BOUNCY });
        break;
      case 'bounce':
        emoji.translateY = -120;
        await emoji.animate({ translate: { x: 0, y: 0 }, duration: 350, curve: CoreTypes.AnimationCurve.easeIn });
        await emoji.animate({ translate: { x: 0, y: -40 }, duration: 180, curve: CoreTypes.AnimationCurve.easeOut });
        await emoji.animate({ translate: { x: 0, y: 0 }, duration: 180, curve: CoreTypes.AnimationCurve.easeIn });
        break;
      case 'spin':
        emoji.scaleX = 0.5;
        emoji.scaleY = 0.5;
        await emoji.animate({ rotate: 360, scale: { x: 1, y: 1 }, duration: 700, curve: BOUNCY });
        emoji.rotate = 0;
        break;
      case 'swing':
        await emoji.animate({ rotate: -20, duration: 150 });
        await emoji.animate({ rotate: 20, duration: 200 });
        await emoji.animate({ rotate: -10, duration: 150 });
        await emoji.animate({ rotate: 0, duration: 150 });
        break;
    }
  }
}
