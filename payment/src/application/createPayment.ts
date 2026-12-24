import { CreatePaymentInput, Payment } from '../domain/payment';
import { paymentRepository } from '../infrastructure/paymentRepository';
import { publishPaymentEvent } from '../infrastructure/eventPublisher';

export interface CreatePaymentResult {
  payment: Payment;
  isExisting: boolean;
}

export async function createPayment(
  input: CreatePaymentInput
): Promise<CreatePaymentResult> {
  const existing = await paymentRepository.findByReferenceAndUser(
    input.referenceId,
    input.userId
  );

  if (existing) {
    return { payment: existing, isExisting: true };
  }

  const status = input.simulate === 'fail' ? 'FAILED' : 'SUCCEEDED';

  const payment = await paymentRepository.create({
    referenceId: input.referenceId,
    userId: input.userId,
    amountCents: input.amountCents,
    currency: input.currency || 'EUR',
    status,
  });

  await publishPaymentEvent(payment, input.requestId);

  return { payment, isExisting: false };
}