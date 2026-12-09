import { Injectable } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'
@Injectable({providedIn: 'root'})
export class FavoritesService {
  private key = 'travel.favorites.v2'
  get names(): string[] {
    try { const value = JSON.parse(ApplicationSettings.getString(this.key, '[]')); return Array.isArray(value) ? value.filter(x => typeof x === 'string') : [] } catch { return [] }
  }
  has(name: string): boolean { return this.names.includes(name) }
  toggle(name: string): void { const list = this.names; ApplicationSettings.setString(this.key, JSON.stringify(list.includes(name) ? list.filter(x => x !== name) : [...list, name])) }
}
