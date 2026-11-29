// Diagnostic Intelligence & National Examination Readiness Test Suite
// Module: Step 7 Diagnostic Engine & Remediation

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { env } from '../src/config/env.js';

describe('Diagnostic Intelligence & National Examination Readiness API', () => {
  const app = createApp();
  let testUserId: string;
  let testToken: string;

  beforeAll(async () => {
    // Upsert a test student account
    const user = await prisma.user.upsert({
      where: { email: 'analytics_test_student@eduvanta.local' },
      update: {},
      create: {
        email: 'analytics_test_student@eduvanta.local',
        fullName: 'Analytics Test Student',
        passwordHash: 'hashed_password_placeholder',
        gradeLevel: 12,
      },
    });
    testUserId = user.id;
    testToken = jwt.sign({ userId: testUserId, role: 'STUDENT' }, env.JWT_ACCESS_SECRET);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: testUserId } });
  });

  describe('GET /api/v1/analytics/overview', () => {
    it('should return national entrance readiness index and subject breakdown for authenticated student', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/overview')
        .set('Authorization', `Bearer ${testToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('readinessScore');
      expect(typeof res.body.data.readinessScore).toBe('number');
      expect(res.body.data).toHaveProperty('readinessLevel');
      expect(res.body.data).toHaveProperty('overallAccuracy');
      expect(res.body.data).toHaveProperty('totalQuestionsPracticed');
      expect(Array.isArray(res.body.data.subjectReadiness)).toBe(true);
      expect(Array.isArray(res.body.data.examYearPerformance)).toBe(true);
      expect(Array.isArray(res.body.data.improvementTrend)).toBe(true);
      expect(Array.isArray(res.body.data.repeatedMistakes)).toBe(true);
    });

    it('should handle unauthenticated guest learner gracefully with baseline readiness overview', async () => {
      const res = await request(app).get('/api/v1/analytics/overview');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('readinessScore');
      expect(res.body.data).toHaveProperty('readinessLevel');
    });
  });

  describe('GET /api/v1/analytics/diagnostic-gaps', () => {
    it('should return diagnostic gap classifications distinguishing weaknesses from prerequisite gaps', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/diagnostic-gaps')
        .set('Authorization', `Bearer ${testToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);

      const firstItem = res.body.data[0];
      expect(firstItem).toHaveProperty('topicTitle');
      expect(firstItem).toHaveProperty('classification');
      expect([
        'PREREQUISITE_KNOWLEDGE_GAP',
        'CONFIRMED_WEAKNESS',
        'DEVELOPING',
        'MASTERED',
      ]).toContain(firstItem.classification);
      expect(firstItem).toHaveProperty('rootCauseAnalysis');
      expect(firstItem).toHaveProperty('actionableAdvice');
      expect(Array.isArray(firstItem.prerequisites)).toBe(true);
    });
  });

  describe('GET /api/v1/analytics/recommendations', () => {
    it('should return prioritized remediation recommendations targeting foundational gaps', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/recommendations')
        .set('Authorization', `Bearer ${testToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);

      if (res.body.data.length > 0) {
        const rec = res.body.data[0];
        expect(rec).toHaveProperty('priority');
        expect(rec).toHaveProperty('title');
        expect(rec).toHaveProperty('description');
        expect(rec).toHaveProperty('estimatedTimeMinutes');
        expect(rec).toHaveProperty('sourceTextbookCitation');
      }
    });
  });
});
