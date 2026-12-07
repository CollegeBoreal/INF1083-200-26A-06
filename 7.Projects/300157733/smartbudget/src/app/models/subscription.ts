export interface Subscription {
  id: number;

  userId: number;

  type: 'FREE_TRIAL' | 'PREMIUM';

  monthlyPrice: number;

  startDate: Date;

  endDate: Date;
}