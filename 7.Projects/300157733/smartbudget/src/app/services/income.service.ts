import { Injectable } from '@angular/core';
import { Income } from '../models/income';

@Injectable({
  providedIn: 'root'
})
export class IncomeService {

  private incomes: Income[] = [];

  addIncome(income: Income): void {
    this.incomes.push(income);
  }

  getIncomes(): Income[] {
    return this.incomes;
  }

  getTotalIncome(): number {
    return this.incomes.reduce(
      (total, income) => total + income.amount,
      0
    );
  }
}