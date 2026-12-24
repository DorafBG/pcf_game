import { Payment } from '../domain/payment';
import { paymentRepository } from '../infrastructure/paymentRepository';

export async function listPayments(params: {
  userId: string;
  role: 'user' | 'admin';
  referenceId?: string;
  page: number;
  pageSize: number;
}): Promise<{ items: Payment[]; page: number; pageSize: number; total: number }> {
  const { items, total } = await paymentRepository.list({
    userId: params.role === 'admin' ? undefined : params.userId,
    referenceId: params.referenceId,
    page: params.page,
    pageSize: params.pageSize,
  });

  return {
    items,
    page: params.page,
    pageSize: params.pageSize,
    total,
  };
}