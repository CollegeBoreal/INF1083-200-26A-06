import { Injectable } from '@angular/core';

export const CURRENCIES = [
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'USD', label: 'Dollar américain ($)' },
  { code: 'CAD', label: 'Dollar canadien (CA$)' },
  { code: 'GBP', label: 'Livre sterling (£)' },
  { code: 'CHF', label: 'Franc suisse (CHF)' },
  { code: 'MAD', label: 'Dirham marocain (MAD)' },
  { code: 'DZD', label: 'Dinar algérien (DZD)' },
  { code: 'TND', label: 'Dinar tunisien (TND)' },
  { code: 'XOF', label: 'Franc CFA (XOF)' },
  { code: 'JPY', label: 'Yen japonais (¥)' },
  { code: 'CNY', label: 'Yuan chinois (CN¥)' },
  { code: 'INR', label: 'Roupie indienne (₹)' },
  { code: 'BRL', label: 'Réal brésilien (R$)' },
  { code: 'AED', label: 'Dirham des Émirats (AED)' },
];

@Injectable({ providedIn: 'root' })
export class FormatService {
  get currency(): string { return localStorage.getItem('currency') || 'EUR'; }
  set currency(c: string) { localStorage.setItem('currency', c); }

  money(value: number): string {
    try {
      return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: this.currency }).format(value || 0);
    } catch {
      return (value || 0).toFixed(2) + ' ' + this.currency;
    }
  }
}
