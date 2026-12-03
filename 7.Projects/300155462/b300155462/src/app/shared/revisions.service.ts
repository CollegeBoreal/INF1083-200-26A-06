import { computed, Injectable, signal } from '@angular/core';
import { ApplicationSettings } from '@nativescript/core';

export interface Revision { title: string; course: string; done: boolean; }

@Injectable({ providedIn: 'root' })
export class RevisionsService {
  private key = 'campuscarnet.revisions.v1';
  readonly courses = ['Développement d’applications', 'Administration Linux', 'Réseautique'];
  private items = signal(this.read());
  readonly revisions = this.items.asReadonly();
  readonly remaining = computed(() => this.items().filter(item => !item.done).length);

  private read(): Revision[] {
    try {
      const saved: unknown = JSON.parse(ApplicationSettings.getString(this.key, '[]'));
      return Array.isArray(saved) ? saved.filter(item => item && typeof item.title === 'string'
        && typeof item.course === 'string' && typeof item.done === 'boolean') : [];
    } catch { return []; }
  }

  private save(items: Revision[]): void {
    ApplicationSettings.setString(this.key, JSON.stringify(items));
    this.items.set(items);
  }

  add(title: string, course: string): void {
    if (title.trim() && this.courses.includes(course)) {
      this.save([...this.items(), { title: title.trim(), course, done: false }]);
    }
  }

  toggle(index: number): void {
    this.save(this.items().map((item, i) => i === index ? { ...item, done: !item.done } : item));
  }
}