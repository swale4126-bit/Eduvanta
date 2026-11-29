import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { env } from '../src/config/env.js';
import { calculateSm2 } from '../src/modules/workspace/sm2.js';

describe('Student Learning Workspace — Flashcards (SM-2), Notes & Study Planner', () => {
  const app = createApp();
  let testUserId: string;
  let testToken: string;

  beforeAll(async () => {
    // Upsert a test student account
    const user = await prisma.user.upsert({
      where: { email: 'workspace_unit_test@eduvanta.local' },
      update: {},
      create: {
        email: 'workspace_unit_test@eduvanta.local',
        fullName: 'Workspace Tester',
        passwordHash: 'hashed_password_placeholder',
      },
    });
    testUserId = user.id;
    testToken = jwt.sign({ userId: testUserId, role: 'STUDENT' }, env.JWT_ACCESS_SECRET);
  });

  afterAll(async () => {
    // Clean up created test entities
    await prisma.studyGoal.deleteMany({ where: { userId: testUserId } });
    await prisma.userNote.deleteMany({ where: { userId: testUserId } });
    await prisma.flashcard.deleteMany({ where: { userId: testUserId } });
    await prisma.user.deleteMany({ where: { id: testUserId } });
  });

  // ==========================================
  // 1. SM-2 SPACED REPETITION MATHEMATICAL UNIT TESTS
  // ==========================================

  describe('SM-2 Algorithm Pure Mathematical Calculations', () => {
    it('Rating 1 (Again/Blackout) resets repetitions to 0 and interval to 1 day', () => {
      const currentState = { repetition: 3, interval: 14, easeFactor: 2.5 };
      const result = calculateSm2(currentState, 1);

      expect(result.repetition).toBe(0);
      expect(result.interval).toBe(1);
      expect(result.easeFactor).toBeLessThan(2.5); // Ease factor penalty
      expect(result.easeFactor).toBeGreaterThanOrEqual(1.3);
    });

    it('Rating 3 (Good) advances consecutive repetitions: 0 -> 1 -> 6 -> interval * EF', () => {
      // First review (Repetition 0 -> 1)
      const r1 = calculateSm2({ repetition: 0, interval: 0, easeFactor: 2.5 }, 3);
      expect(r1.repetition).toBe(1);
      expect(r1.interval).toBe(1);

      // Second review (Repetition 1 -> 2)
      const r2 = calculateSm2({ repetition: 1, interval: 1, easeFactor: 2.5 }, 3);
      expect(r2.repetition).toBe(2);
      expect(r2.interval).toBe(6);

      // Third review (Repetition 2 -> 3)
      const r3 = calculateSm2({ repetition: 2, interval: 6, easeFactor: 2.5 }, 3);
      expect(r3.repetition).toBe(3);
      expect(r3.interval).toBe(Math.round(6 * r3.easeFactor));
    });

    it('Rating 4 (Easy) increases ease factor and awards extended intervals', () => {
      const r1 = calculateSm2({ repetition: 0, interval: 0, easeFactor: 2.5 }, 4);
      expect(r1.repetition).toBe(1);
      expect(r1.interval).toBe(4);
      expect(r1.easeFactor).toBeGreaterThan(2.5);
    });
  });

  // ==========================================
  // 2. FLASHCARD WORKSPACE HTTP API ENDPOINTS
  // ==========================================

  describe('Flashcard CRUD & Review Endpoints', () => {
    let createdCardId: string;

    it('POST /api/v1/workspace/flashcards should create a new flashcard', async () => {
      const res = await request(app)
        .post('/api/v1/workspace/flashcards')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          frontText: "What is Newton's Second Law of Motion?",
          backText: 'F_net = m * a (Force equals mass multiplied by acceleration)',
          category: 'Dynamics',
          subjectName: 'Physics',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.repetition).toBe(0);
      expect(res.body.data.easeFactor).toBe(2.5);
      createdCardId = res.body.data.id;
    });

    it('GET /api/v1/workspace/flashcards should list flashcards for user', async () => {
      const res = await request(app)
        .get('/api/v1/workspace/flashcards')
        .set('Authorization', `Bearer ${testToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('POST /api/v1/workspace/flashcards/:id/review should process SM-2 rating and schedule next review', async () => {
      const res = await request(app)
        .post(`/api/v1/workspace/flashcards/${createdCardId}/review`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({ rating: 3 }); // Good

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.repetition).toBe(1);
      expect(res.body.data.interval).toBe(1);
      expect(res.body.data).toHaveProperty('nextReviewAt');
    });

    it('POST /api/v1/workspace/flashcards/generate-ai should generate curriculum flashcards', async () => {
      const res = await request(app)
        .post('/api/v1/workspace/flashcards/generate-ai')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          topicTitle: 'Photosynthesis & Light Reactions',
          subjectName: 'Biology',
          gradeLevel: 10,
          count: 3,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(3);
    });
  });

  // ==========================================
  // 3. PERSONAL STUDY NOTES HTTP API ENDPOINTS
  // ==========================================

  describe('Personal Study Notes Endpoints', () => {
    let createdNoteId: string;

    it('POST /api/v1/workspace/notes should create a study note', async () => {
      const res = await request(app)
        .post('/api/v1/workspace/notes')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          title: 'Key Titration Formulas',
          content: 'Ma * Va = Mb * Vb at equivalence point for monoprotic acid-base systems.',
          subjectName: 'Chemistry',
          chapterTitle: 'Acid-Base Equilibria',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      createdNoteId = res.body.data.id;
    });

    it('GET /api/v1/workspace/notes should return user notes with search support', async () => {
      const res = await request(app)
        .get('/api/v1/workspace/notes?search=Titration')
        .set('Authorization', `Bearer ${testToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].id).toBe(createdNoteId);
    });

    it('PUT /api/v1/workspace/notes/:id should update a study note', async () => {
      const res = await request(app)
        .put(`/api/v1/workspace/notes/${createdNoteId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          content: 'Updated: Ma * Va * na = Mb * Vb * nb for polyprotic reactions.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.content).toContain('polyprotic');
    });
  });

  // ==========================================
  // 4. DAILY STUDY PLANNER & GOALS ENDPOINTS
  // ==========================================

  describe('Daily Study Planner & Goals Endpoints', () => {
    let createdGoalId: string;

    it('POST /api/v1/workspace/study-goals should create a daily study goal', async () => {
      const res = await request(app)
        .post('/api/v1/workspace/study-goals')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          title: 'Review Grade 12 Vectors & Kinematics',
          targetMinutes: 45,
          subjectName: 'Physics',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.targetMinutes).toBe(45);
      expect(res.body.data.isCompleted).toBe(false);
      createdGoalId = res.body.data.id;
    });

    it('PATCH /api/v1/workspace/study-goals/:id should update minutes and completion', async () => {
      const res = await request(app)
        .patch(`/api/v1/workspace/study-goals/${createdGoalId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          completedMinutes: 45,
          isCompleted: true,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isCompleted).toBe(true);
      expect(res.body.data.completedMinutes).toBe(45);
    });

    it('GET /api/v1/workspace/stats should return comprehensive workspace metrics', async () => {
      const res = await request(app)
        .get('/api/v1/workspace/stats')
        .set('Authorization', `Bearer ${testToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('flashcards');
      expect(res.body.data).toHaveProperty('notes');
      expect(res.body.data).toHaveProperty('dailyStudyPlan');
      expect(res.body.data).toHaveProperty('entranceExamCountdown');
      expect(res.body.data.entranceExamCountdown.daysRemaining).toBeGreaterThan(0);
    });
  });
});
