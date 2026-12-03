import { Injectable, inject } from '@angular/core';
import { CONCEPTS } from '../data/concepts';
import { AnimationKind, CardType, Concept, FeedCard, LangCode, Level } from '../models/lesson.model';
import { ProgressService } from './progress.service';

const THEMES = ['theme-0', 'theme-1', 'theme-2', 'theme-3', 'theme-4', 'theme-5'];
const ANIMATIONS: AnimationKind[] = ['pop', 'bounce', 'spin', 'swing'];

/** Every Nth card is a quiz on something the user saw recently. */
const QUIZ_EVERY = 5;
/** Every Nth card asks the user to say a sentence out loud. */
const SPEAK_EVERY = 7;

/** Share of "phrase" cards (vs "word" cards) for each level. */
const PHRASE_RATIO: Record<Level, number> = {
  beginner: 0.3,
  intermediate: 0.6,
  advanced: 0.8,
};

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates an endless feed of learning cards.
 * - New concepts are shown first, then the ones the user knows least.
 * - Quizzes and "speak it" challenges come back regularly to make the
 *   learner actually remember (not just scroll).
 */
@Injectable({ providedIn: 'root' })
export class ContentGeneratorService {
  private readonly progress = inject(ProgressService);
  private counter = 0;
  private recent: Concept[] = [];

  /** Call when the languages change, to start a fresh feed. */
  restart(): void {
    this.counter = 0;
    this.recent = [];
  }

  next(native: LangCode, target: LangCode, level: Level): FeedCard {
    this.counter++;
    const n = this.counter;

    if (n % QUIZ_EVERY === 0 && this.recent.length >= 3) {
      return this.buildQuiz(native, target);
    }
    if (n % SPEAK_EVERY === 0 && this.recent.length >= 1) {
      return this.build('speak', pick(this.recent), native, target);
    }

    const concept = this.chooseConcept();
    this.remember(concept);
    const type: CardType = Math.random() < PHRASE_RATIO[level] ? 'phrase' : 'word';
    return this.build(type, concept, native, target);
  }

  /** Unseen concepts first; after that, the least mastered ones. */
  private chooseConcept(): Concept {
    const seen = this.progress.state().seen;
    const recentIds = this.recent.slice(-3).map((c) => c.id);
    const candidates = CONCEPTS.filter((c) => !recentIds.includes(c.id));

    const unseen = candidates.filter((c) => !seen.includes(c.id));
    if (unseen.length) return pick(unseen);

    const sorted = [...candidates].sort(
      (a, b) => this.progress.masteryOf(a.id) - this.progress.masteryOf(b.id)
    );
    return pick(sorted.slice(0, Math.max(5, Math.ceil(sorted.length / 3))));
  }

  private buildQuiz(native: LangCode, target: LangCode): FeedCard {
    // Ask about the recent concept the user knows least.
    const pool = [...this.recent].sort(
      (a, b) => this.progress.masteryOf(a.id) - this.progress.masteryOf(b.id)
    );
    const concept = pool[0];
    const answer = concept.word[native];

    const distractors = shuffle(
      CONCEPTS.filter((c) => c.id !== concept.id && c.word[native] !== answer)
    )
      .map((c) => c.word[native])
      .filter((w, i, all) => all.indexOf(w) === i)
      .slice(0, 2);

    const options = shuffle([answer, ...distractors]);
    const card = this.build('quiz', concept, native, target);
    card.options = options;
    card.correctIndex = options.indexOf(answer);
    return card;
  }

  private build(type: CardType, concept: Concept, native: LangCode, target: LangCode): FeedCard {
    return {
      uid: this.counter,
      type,
      concept,
      native,
      target,
      theme: THEMES[this.counter % THEMES.length],
      animation: pick(ANIMATIONS),
    };
  }

  private remember(concept: Concept): void {
    this.recent.push(concept);
    if (this.recent.length > 10) this.recent.shift();
  }
}
