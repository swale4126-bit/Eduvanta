// Authentication Routes — Endpoint Declarations

import { Router } from 'express';
import { authController } from './auth.controller.js';
import { validateRequest } from '../../middleware/validate.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { registerSchema, loginSchema, refreshTokenSchema } from './auth.validation.js';

const router = Router();

// /api/v1/auth/register
router.post(
  '/register',
  validateRequest(registerSchema),
  (req, res, next) => authController.register(req, res, next)
);

// /api/v1/auth/login
router.post(
  '/login',
  validateRequest(loginSchema),
  (req, res, next) => authController.login(req, res, next)
);

// /api/v1/auth/refresh
router.post(
  '/refresh',
  validateRequest(refreshTokenSchema),
  (req, res, next) => authController.refresh(req, res, next)
);

// /api/v1/auth/logout
router.post(
  '/logout',
  (req, res, next) => authController.logout(req, res, next)
);

// /api/v1/auth/me (Protected)
router.get(
  '/me',
  authenticate,
  (req, res, next) => authController.getMe(req, res, next)
);

export const authRoutes = router;
