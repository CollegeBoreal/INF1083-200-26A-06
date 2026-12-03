// Types shared by the whole app.

/** Languages supported by LingoScroll. */
export type LangCode = 'en' | 'fr' | 'es';

/** Learner level chosen on the welcome screen. */
export type Level = 'beginner' | 'intermediate' | 'advanced';

/** Kinds of cards that can appear in the feed. */
export type CardType = 'word' | 'phrase' | 'quiz' | 'speak';

/** Animation played on the big emoji when a card appears. */
export type AnimationKind = 'pop' | 'bounce' | 'spin' | 'swing';

export interface Language {
  code: LangCode;
  name: string;
  flag: string;
}

/** One thing to learn (a word + an example), translated in every language. */
export interface Concept {
  id: string;
  emoji: string;
  category: string;
  word: Record<LangCode, string>;
  example: Record<LangCode, string>;
}

/** A card generated for the feed. */
export interface FeedCard {
  uid: number;
  type: CardType;
  concept: Concept;
  target: LangCode;
  native: LangCode;
  theme: string;
  animation: AnimationKind;
  /** Quiz only: possible answers (in the native language). */
  options?: string[];
  /** Quiz only: index of the right answer in `options`. */
  correctIndex?: number;
}

export interface UserSettings {
  nativeLang: LangCode;
  targetLang: LangCode;
  level: Level;
}

export interface ProgressState {
  seen: string[];
  mastery: Record<string, number>;
  quizTotal: number;
  quizCorrect: number;
  spoken: number;
  favorites: string[];
  streak: number;
  lastActive: string | null;
}
