import { rateLimit } from 'express-rate-limit'

// Slows down password guessing: by default, 10 login attempts per 15 minutes from one IP.
export const loginLimiter = rateLimit({
  windowMs: Number(process.env.LOGIN_RATE_WINDOW_MS) || 15 * 60 * 1000,
  limit: Number(process.env.LOGIN_RATE_LIMIT) || 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Try again later.' },
})

// Public website form. Requests rejected by validation do not count towards the limit.
export const serviceRequestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: Number(process.env.SERVICE_REQUEST_LIMIT) || 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipFailedRequests: true,
  message: { message: 'You have sent several requests already. Please try again later or contact us directly.' },
})
