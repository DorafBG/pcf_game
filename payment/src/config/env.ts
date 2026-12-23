export const env = {
  port: Number(process.env.PORT || 3000),
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  eventsStream: process.env.EVENTS_STREAM || 'polyshop:events',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtIssuer: process.env.JWT_ISSUER || 'polyshop-auth',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim()),
  logLevel: process.env.LOG_LEVEL || 'info',
};