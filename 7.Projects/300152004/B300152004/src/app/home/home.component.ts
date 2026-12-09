import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { Categorie, FinanceService, Transaction, TypeOp } from '../services/finance.service';

@Component({
  selector: 'Home',
  templateUrl: './home.component.html',
  imports: [NativeScriptCommonModule, NativeScriptFormsModule],
  schemas: [NO_ERRORS_SCHEMA],
})
export class HomeComponent {
  onglet = 0; // 0 = Accueil, 1 = Opérations, 2 = Budgets
  icones: Record<string, string> = {
    Logement: '🏠', Nourriture: '🍔', Transport: '🚗', Loisirs: '🎮', Santé: '💊', Autre: '📦',
  };
  titre = '';
  montant = '';
  categorie: Categorie = 'Nourriture';
  type: TypeOp = 'depense';

  constructor(public svc: FinanceService) {}

  ajouter() {
    const m = parseFloat(this.montant.replace(',', '.'));
    if (!this.titre.trim() || isNaN(m) || m <= 0) {
      return;
    }
    this.svc.ajouter({ titre: this.titre.trim(), montant: m, categorie: this.categorie, type: this.type });
    this.titre = '';
    this.montant = '';
  }

  supprimer(t: Transaction) {
    this.svc.supprimer(t.id);
  }

  onBudget(cat: string, args: any) {
    this.svc.setBudget(cat, args.value);
  }
}
