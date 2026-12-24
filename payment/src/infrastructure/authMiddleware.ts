import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../domain/errors';

export interface AuthUser {
  id: string;
  role: 'user' | 'admin';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError(401, 'Unauthorized', 'Token Bearer manquant ou invalide'));
  }

  const token = header.slice('Bearer '.length);
  try {
    const payload = jwt.verify(token, env.jwtSecret, {
      algorithms: ['HS256'],
      issuer: env.jwtIssuer,
    }) as { sub?: string; role?: string };

    if (!payload.sub) {
      return next(new AppError(401, 'Unauthorized', 'Claim sub manquant dans le token'));
    }

    req.user = {
      id: payload.sub,
      role: payload.role === 'admin' ? 'admin' : 'user',
    };
    next();
  } catch {
    next(new AppError(401, 'Unauthorized', 'Token JWT invalide ou expiré'));
  }
}