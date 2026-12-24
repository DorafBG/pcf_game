import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../infrastructure/authMiddleware';
import { createPayment } from '../application/createPayment';
import { getPayment } from '../application/getPayment';
import { listPayments } from '../application/listPayments';

const createPaymentSchema = z.object({
  referenceId: z.string().min(1),
  amountCents: z.number().int().min(0),
  currency: z.string().min(1).optional().default('EUR'),
  simulate: z.enum(['succeed', 'fail']).optional().default('succeed'),
});

const listQuerySchema = z.object({
  referenceId: z.string().min(1).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export const paymentsRouter = Router();

paymentsRouter.use(authMiddleware);

paymentsRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createPaymentSchema.parse(req.body);
    const requestIdHeader = req.headers['x-request-id'];
    const requestId = typeof requestIdHeader === 'string' ? requestIdHeader : undefined;

    const { payment, isExisting } = await createPayment({
      referenceId: body.referenceId,
      userId: req.user!.id,
      amountCents: body.amountCents,
      currency: body.currency,
      simulate: body.simulate,
      requestId,
    });

    if (isExisting) {
      res.status(200).json(payment);
      return;
    }

    res.status(201).location(`/api/v1/payments/${payment.id}`).json(payment);
  } catch (err) {
    next(err);
  }
});

paymentsRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await listPayments({
      userId: req.user!.id,
      role: req.user!.role,
      referenceId: query.referenceId,
      page: query.page,
      pageSize: query.pageSize,
    });

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

paymentsRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await getPayment({
      id: String(req.params.id),
      userId: req.user!.id,
      role: req.user!.role,
    });

    res.status(200).json(payment);
  } catch (err) {
    next(err);
  }
});