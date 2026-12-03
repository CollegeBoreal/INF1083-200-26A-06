import { Injectable } from '@angular/core';
import { ApplicationSettings } from '@nativescript/core';

export type Categorie = 'Logement' | 'Nourriture' | 'Transport' | 'Loisirs' | 'Santé' | 'Autre';
export type TypeOp = 'depense' | 'revenu';

export interface Transaction {
  id: number;
  titre: string;
  montant: number;
  categorie: Categorie;
  type: TypeOp;
  date: string;
}

@Injectable({ providedIn: 'root' })
export class FinanceService {
  readonly categories: Categorie[] = ['Logement', 'Nourriture', 'Transport', 'Loisirs', 'Santé', 'Autre'];

  transactions: Transaction[] = JSON.parse(ApplicationSettings.getString('transactions', '[]'));
  budgets: Record<string, number> = JSON.parse(ApplicationSettings.getString('budgets', '{}'));

  ajouter(t: Omit<Transaction, 'id' | 'date'>) {
    const nouvelle: Transaction = { ...t, id: Date.now(), date: new Date().toLocaleDateString('fr-CA') };
    this.transactions = [nouvelle, ...this.transactions]; // nouvelle référence => ListView se met à jour
    this.sauver();
  }

  supprimer(id: number) {
    this.transactions = this.transactions.filter((t) => t.id !== id);
    this.sauver();
  }

  setBudget(cat: string, valeur: string) {
    const n = parseFloat((valeur || '').replace(',', '.'));
    this.budgets = { ...this.budgets, [cat]: isNaN(n) ? 0 : n };
    ApplicationSettings.setString('budgets', JSON.stringify(this.budgets));
  }

  get revenus(): number {
    return this.somme((t) => t.type === 'revenu');
  }
  get depenses(): number {
    return this.somme((t) => t.type === 'depense');
  }
  get solde(): number {
    return this.revenus - this.depenses;
  }

  depenseCat(cat: string): number {
    return this.somme((t) => t.type === 'depense' && t.categorie === cat);
  }

  pourcentage(cat: string): number {
    const limite = this.budgets[cat] || 0;
    if (limite <= 0) return 0;
    return Math.min(100, Math.round((this.depenseCat(cat) / limite) * 100));
  }

  depasse(cat: string): boolean {
    const limite = this.budgets[cat] || 0;
    return limite > 0 && this.depenseCat(cat) > limite;
  }

  private somme(filtre: (t: Transaction) => boolean): number {
    return this.transactions.filter(filtre).reduce((s, t) => s + t.montant, 0);
  }

  private sauver() {
    ApplicationSettings.setString('transactions', JSON.stringify(this.transactions));
  }
}