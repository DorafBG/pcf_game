import Redis from 'ioredis';
import { randomUUID } from 'crypto';
import { env } from '../config/env';
import { Payment } from '../domain/payment';

export const redis = new Redis(env.redisUrl, {
  maxRetriesPerRequest: 3,
});

export async function publishPaymentEvent(
  payment: Payment,
  requestId?: string
): Promise<void> {
  const isSuccess = payment.status === 'SUCCEEDED';
  const type = isSuccess ? 'payment.succeeded' : 'payment.failed';

  const envelope = {
    id: randomUUID(),
    type,
    occurredAt: new Date().toISOString(),
    ...(requestId ? { requestId } : {}),
    payload: {
      paymentId: payment.id,
      referenceId: payment.referenceId,
      userId: payment.userId,
      amountCents: payment.amountCents,
      ...(isSuccess ? {} : { reason: 'Simulated payment failure' }),
    },
  };

  await redis.xadd(
    env.eventsStream,
    '*',
    'type',
    type,
    'event',
    JSON.stringify(envelope)
  );
}