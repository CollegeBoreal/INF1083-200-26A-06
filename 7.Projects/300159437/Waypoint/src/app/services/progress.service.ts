import { Injectable, computed, inject, signal } from '@angular/core';
import { ApplicationSettings } from '@nativescript/core';
import { LangCode, ProgressState } from '../models/lesson.model';
import { SettingsService } from './settings.service';

const KEY_PREFIX = 'lingoscroll.progress.';

function emptyState(): ProgressState {
  return {
    seen: [],
    mastery: {},
    quizTotal: 0,
    quizCorrect: 0,
    spoken: 0,
    favorites: [],
    streak: 0,
    lastActive: null,
  };
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/**
 * Keeps the learner's progress (words seen, quiz score, streak, favorites).
 * Progress is saved separately for each language being learned.
 */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly settings = inject(SettingsService);
  private readonly _state = signal<ProgressState>(emptyState());
  private lang: LangCode | null = null;

  readonly state = this._state.asReadonly();
  readonly wordsLearned = computed(() => this._state().seen.length);
  readonly streak = computed(() => this._state().streak);
  readonly accuracy = computed(() => {
    const s = this._state();
    return s.quizTotal ? Math.round((100 * s.quizCorrect) / s.quizTotal) : 0;
  });

  /** Loads the progress of the language currently being learned. */
  init(): void {
    const target = this.settings.settings()?.targetLang;
    if (!target) return;
    this.lang = target;
    this._state.set(this.read(target));
    this.touchStreak();
  }

  markSeen(conceptId: string): void {
    if (this._state().seen.includes(conceptId)) return;
    this.update((s) => ({ ...s, seen: [...s.seen, conceptId] }));
  }

  recordQuiz(conceptId: string, correct: boolean): void {
    this.update((s) => {
      const current = s.mastery[conceptId] ?? 0;
      return {
        ...s,
        quizTotal: s.quizTotal + 1,
        quizCorrect: s.quizCorrect + (correct ? 1 : 0),
        mastery: { ...s.mastery, [conceptId]: Math.max(0, current + (correct ? 1 : -1)) },
      };
    });
  }

  recordSpoken(): void {
    this.update((s) => ({ ...s, spoken: s.spoken + 1 }));
  }

  isFavorite(conceptId: string): boolean {
    return this._state().favorites.includes(conceptId);
  }

  toggleFavorite(conceptId: string): void {
    this.update((s) => ({
      ...s,
      favorites: s.favorites.includes(conceptId)
        ? s.favorites.filter((id) => id !== conceptId)
        : [...s.favorites, conceptId],
    }));
  }

  masteryOf(conceptId: string): number {
    return this._state().mastery[conceptId] ?? 0;
  }

  reset(): void {
    const fresh = emptyState();
    fresh.streak = 1;
    fresh.lastActive = dayKey(new Date());
    this._state.set(fresh);
    this.persist();
  }

  /** Daily streak: +1 if the user came back yesterday, back to 1 if they skipped a day. */
  private touchStreak(): void {
    const today = dayKey(new Date());
    const s = this._state();
    if (s.lastActive === today) return;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const streak = s.lastActive === dayKey(yesterday) ? s.streak + 1 : 1;
    this.update((st) => ({ ...st, streak, lastActive: today }));
  }

  private update(fn: (s: ProgressState) => ProgressState): void {
    this._state.update(fn);
    this.persist();
  }

  private persist(): void {
    if (!this.lang) return;
    ApplicationSettings.setString(KEY_PREFIX + this.lang, JSON.stringify(this._state()));
  }

  private read(lang: LangCode): ProgressState {
    try {
      const raw = ApplicationSettings.getString(KEY_PREFIX + lang);
      return raw ? { ...emptyState(), ...JSON.parse(raw) } : emptyState();
    } catch {
      return emptyState();
    }
  }
}
