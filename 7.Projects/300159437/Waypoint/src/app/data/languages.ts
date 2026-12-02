import { Language, LangCode, Level } from '../models/lesson.model';

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
];

export const LEVELS: { code: Level; label: string; emoji: string }[] = [
  { code: 'beginner', label: 'Beginner', emoji: '🌱' },
  { code: 'intermediate', label: 'Intermediate', emoji: '🌿' },
  { code: 'advanced', label: 'Advanced', emoji: '🌳' },
];

export function languageOf(code: LangCode): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
