import express from 'express';
import cors from 'cors';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { env } from './config/env';
import { paymentsRouter } from './http/paymentsRouter';
import { errorHandler } from './http/problemJson';
import { prisma } from './infrastructure/prismaClient';
import { redis } from './infrastructure/eventPublisher';

const app = express();

app.use(cors({ origin: env.corsOrigins }));
app.use(express.json());

// Liveness
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'payment' });
});

// Documentation OpenAPI servie sur /docs
const openApiPath = path.join(__dirname, '..', 'payment.openapi.yaml');
const swaggerDoc = YAML.load(openApiPath);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

// Routes métier
app.use('/api/v1/payments', paymentsRouter);

// 404 global au format problem+json
app.use((req, res) => {
  res
    .status(404)
    .type('application/problem+json')
    .json({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      detail: `Route introuvable : ${req.method} ${req.originalUrl}`,
      instance: req.originalUrl,
    });
});

// Middleware d'erreurs global
app.use(errorHandler);

const server = app.listen(env.port, () => {
  console.log(
    JSON.stringify({ level: 'info', msg: `payment service listening on port ${env.port}` })
  );
});

// Arrêt propre
async function shutdown(signal: string): Promise<void> {
  console.log(JSON.stringify({ level: 'info', msg: `Received ${signal}, shutting down...` }));
  server.close(async () => {
    await prisma.$disconnect();
    await redis.quit();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));