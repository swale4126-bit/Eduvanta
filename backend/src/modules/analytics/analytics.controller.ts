// Analytics Controller — National Exam Readiness & Diagnostic Engine API

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { analyticsService } from './analytics.service.js';

function extractUserId(req: Request): string | null {
  if (req.user?.id) return req.user.id;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as { userId: string };
      return decoded.userId;
    } catch {
      return null;
    }
  }
  return null;
}

export class AnalyticsController {
  /**
   * GET /api/v1/analytics/overview
   * Returns National Entrance Examination Readiness Index & Subject Breakdown
   */
  async getReadinessOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = extractUserId(req) || 'guest-learner';
      const overview = await analyticsService.getReadinessOverview(userId);

      res.status(200).json({
        success: true,
        message: 'National Entrance Exam Readiness overview retrieved successfully',
        data: overview,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/analytics/diagnostic-gaps
   * §7 Core: Returns topic breakdown distinguishing Confirmed Weaknesses from Prerequisite Gaps
   */
  async getDiagnosticGaps(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = extractUserId(req) || 'guest-learner';
      const diagnostics = await analyticsService.getDiagnosticGaps(userId);

      res.status(200).json({
        success: true,
        message: 'Diagnostic gaps analysis retrieved successfully',
        data: diagnostics,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/analytics/recommendations
   * Returns prioritized remediation actions targeting prerequisite gaps and confirmed weaknesses
   */
  async getRemediations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = extractUserId(req) || 'guest-learner';
      const recommendations = await analyticsService.getRemediationRecommendations(userId);

      res.status(200).json({
        success: true,
        message: 'Actionable remediation recommendations retrieved successfully',
        data: recommendations,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const analyticsController = new AnalyticsController();
