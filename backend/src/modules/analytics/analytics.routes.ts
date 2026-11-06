// Analytics Routes — National Exam Readiness, Diagnostic Gaps & Remediation

import { Router } from 'express';
import { analyticsController } from './analytics.controller.js';

const analyticsRoutes = Router();

// GET /api/v1/analytics/overview — High-level dashboard summary & readiness score
analyticsRoutes.get('/overview', (req, res, next) =>
  analyticsController.getReadinessOverview(req, res, next)
);

// GET /api/v1/analytics/diagnostic-gaps — Confirmed weaknesses vs Prerequisite knowledge gaps
analyticsRoutes.get('/diagnostic-gaps', (req, res, next) =>
  analyticsController.getDiagnosticGaps(req, res, next)
);

// GET /api/v1/analytics/recommendations — Actionable remediation study plan
analyticsRoutes.get('/recommendations', (req, res, next) =>
  analyticsController.getRemediations(req, res, next)
);

export { analyticsRoutes };
