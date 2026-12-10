export interface User {
  id: number;
  email: string;
  baseCurrency: string;
  plan: "FREE" | "PRO";
  telegramChatId?: string | null;
}

export interface Subscription {
  id: number;
  name: string;
  price: string;
  currency: string;
  billingCycle: "MONTHLY" | "YEARLY";
  nextBillingDate: string;
  isActive: boolean;
  userId: number;
}

export interface SubscriptionSummary {
  baseCurrency: string;
  activeSub: number;
  monthlyTotal: number;
  yearlyTotal: number;
}
