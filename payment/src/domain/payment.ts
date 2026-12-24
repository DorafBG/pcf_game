export type PaymentStatus = 'SUCCEEDED' | 'FAILED';

export interface Payment {
  id: string;
  referenceId: string;
  userId: string;
  amountCents: number;
  currency: string;
  status: PaymentStatus;
  createdAt: Date;
}

export interface CreatePaymentInput {
  referenceId: string;
  userId: string;
  amountCents: number;
  currency?: string;
  simulate?: 'succeed' | 'fail';
  requestId?: string;
}