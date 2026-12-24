import { Payment } from '../domain/payment';
import { AppError } from '../domain/errors';
import { paymentRepository } from '../infrastructure/paymentRepository';

export async function getPayment(params: {
  id: string;
  userId: string;
  role: 'user' | 'admin';
}): Promise<Payment> {
  const payment = await paymentRepository.findById(params.id);

  if (!payment) {
    throw new AppError(404, 'Not Found', `Paiement ${params.id} introuvable`);
  }

  if (payment.userId !== params.userId && params.role !== 'admin') {
    throw new AppError(403, 'Forbidden', 'Accès refusé à ce paiement');
  }

  return payment;
}