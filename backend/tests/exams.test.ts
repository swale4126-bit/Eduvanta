import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('National Entrance Examination Endpoints', () => {
  const app = createApp();

  it('GET /api/v1/practice/exams should return all 62 authentic entrance exam papers', async () => {
    const res = await request(app).get('/api/v1/practice/exams');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(62);
  });

  it('GET /api/v1/practice/exams?year=2016 should filter 2016 E.C. exams', async () => {
    const res = await request(app).get('/api/v1/practice/exams?year=2016');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(10);
    res.body.data.forEach((exam: any) => {
      expect(exam.year).toBe(2016);
    });
  });

  it('GET /api/v1/practice/filters should return valid curriculum filter metadata', async () => {
    const res = await request(app).get('/api/v1/practice/filters');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('totalMatching');
    expect(res.body.data).toHaveProperty('bySource');
    expect(res.body.data).toHaveProperty('byPracticeLevel');
  });
});
