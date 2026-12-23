import { prisma } from './prismaClient';
import { Payment, PaymentStatus } from '../domain/payment';

export const paymentRepository = {
  async findByReferenceAndUser(referenceId: string, userId: string): Promise<Payment | null> {
    return prisma.payment.findUnique({
      where: {
        referenceId_userId: { referenceId, userId },
      },
    });
  },

  async findById(id: string): Promise<Payment | null> {
    return prisma.payment.findUnique({
      where: { id },
    });
  },

  async create(data: {
    referenceId: string;
    userId: string;
    amountCents: number;
    currency: string;
    status: PaymentStatus;
  }): Promise<Payment> {
    return prisma.payment.create({ data });
  },

  async list(params: {
    userId?: string;
    referenceId?: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: Payment[]; total: number }> {
    const where: { userId?: string; referenceId?: string } = {};
    if (params.userId) where.userId = params.userId;
    if (params.referenceId) where.referenceId = params.referenceId;

    const [items, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
      }),
      prisma.payment.count({ where }),
    ]);

    return { items, total };
  },
};