import { Injectable, computed, signal } from '@angular/core';
import { ApplicationSettings } from '@nativescript/core';
import { UserSettings } from '../models/lesson.model';

const KEY = 'lingoscroll.settings';

/** Stores the languages and level chosen on the welcome screen. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly _settings = signal<UserSettings | null>(readSettings());

  readonly settings = this._settings.asReadonly();
  readonly isOnboarded = computed(() => this._settings() !== null);

  save(settings: UserSettings): void {
    ApplicationSettings.setString(KEY, JSON.stringify(settings));
    this._settings.set(settings);
  }
}

function readSettings(): UserSettings | null {
  try {
    const raw = ApplicationSettings.getString(KEY);
    return raw ? (JSON.parse(raw) as UserSettings) : null;
  } catch {
    return null;
  }
}
