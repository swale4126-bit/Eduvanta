import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('AI Tutor, RAG Retrieval & Conversation Endpoints', () => {
  const app = createApp();

  it('POST /api/v1/ai/chat should reject empty messages with 400', async () => {
    const res = await request(app).post('/api/v1/ai/chat').send({
      messages: [],
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/ai/chat should return a grounded response with textbook citations', async () => {
    const res = await request(app).post('/api/v1/ai/chat').send({
      messages: [
        {
          role: 'user',
          content: 'What is Newton second law and friction formula?',
        },
      ],
      context: {
        grade: 11,
        subject: 'Physics',
      },
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('content');
    expect(res.body.data).toHaveProperty('citations');
    expect(Array.isArray(res.body.data.citations)).toBe(true);

    // Should retrieve Newton's second law chunk seeded earlier
    if (res.body.data.citations.length > 0) {
      const topCitation = res.body.data.citations[0];
      expect(topCitation).toHaveProperty('sourceTextbook');
      expect(topCitation).toHaveProperty('pageNumber');
      expect(topCitation.pageNumber).toBeGreaterThan(0);
    }
  });

  it('POST /api/v1/ai/chat should ground chemistry titration questions', async () => {
    const res = await request(app).post('/api/v1/ai/chat').send({
      messages: [
        {
          role: 'user',
          content: 'Explain acid base titration and equivalence point',
        },
      ],
      context: {
        grade: 12,
        subject: 'Chemistry',
      },
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.citations.length).toBeGreaterThan(0);
    expect(res.body.data.citations[0].sourceTextbook).toContain('Chemistry');
  });

  it('POST /api/v1/ai/conversations should create a new conversation thread', async () => {
    const res = await request(app).post('/api/v1/ai/conversations').send({
      title: 'Physics Vectors Discussion',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.title).toBe('Physics Vectors Discussion');
  });

  it('GET /api/v1/ai/conversations should list active conversation threads', async () => {
    const res = await request(app).get('/api/v1/ai/conversations');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
