export interface User {
  id: number;
  fullName: string;
  email: string;
  password: string;
  role: 'USER' | 'ADMIN';

  subscriptionType: 'FREE_TRIAL' | 'PREMIUM';

  trialDaysRemaining: number;

  isDarkMode: boolean;

  createdAt: Date;
}