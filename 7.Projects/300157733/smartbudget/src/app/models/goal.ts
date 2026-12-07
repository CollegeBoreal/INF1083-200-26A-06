export interface Goal {
  id: number;

  title: string;

  targetAmount: number;

  currentAmount: number;

  deadline: Date;

  userId: number;
}