import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../domain/errors';

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res
      .status(err.status)
      .type('application/problem+json')
      .json({
        type: err.type,
        title: err.title,
        status: err.status,
        detail: err.detail,
        instance: req.originalUrl,
      });
    return;
  }

  if (err instanceof ZodError) {
    res
      .status(400)
      .type('application/problem+json')
      .json({
        type: 'about:blank',
        title: 'Bad Request',
        status: 400,
        detail: err.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('; '),
        instance: req.originalUrl,
      });
    return;
  }

  console.error(JSON.stringify({ level: 'error', msg: 'Unhandled error', error: String(err) }));
  res
    .status(500)
    .type('application/problem+json')
    .json({
      type: 'about:blank',
      title: 'Internal Server Error',
      status: 500,
      detail: 'Une erreur interne est survenue',
      instance: req.originalUrl,
    });
}