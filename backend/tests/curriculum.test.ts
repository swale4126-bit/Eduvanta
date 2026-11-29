import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Curriculum Endpoints (Grades, Subjects & Prerequisite Graph)', () => {
  const app = createApp();

  it('GET /api/v1/curriculum/grades should return 4 secondary grades (9 to 12)', async () => {
    const res = await request(app).get('/api/v1/curriculum/grades');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(4);

    const levels = res.body.data.map((g: any) => g.level).sort((a: number, b: number) => a - b);
    expect(levels).toEqual([9, 10, 11, 12]);
  });

  it('GET /api/v1/curriculum/subjects should return subjects for default grade (10 subjects for Grade 9)', async () => {
    const res = await request(app).get('/api/v1/curriculum/subjects');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBe(10);
  });

  it('GET /api/v1/curriculum/grades/11/subjects should filter Grade 11 subjects (10 subjects across streams)', async () => {
    const res = await request(app).get('/api/v1/curriculum/grades/11/subjects');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBe(10);
  });

  it('GET /api/v1/curriculum/progression/graph should return concept bridge mappings', async () => {
    const res = await request(app).get('/api/v1/curriculum/progression/graph');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
  });

  it('GET /api/v1/curriculum/practical-activities should return authentic textbook activities inventory', async () => {
    const res = await request(app).get('/api/v1/curriculum/practical-activities');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('total');
    expect(res.body.data.total).toBeGreaterThan(100);
    expect(Array.isArray(res.body.data.items)).toBe(true);
  });

  it('GET /api/v1/curriculum/practical-activities?gradeLevel=9&subject=Physics should filter Grade 9 Physics activities', async () => {
    const res = await request(app).get('/api/v1/curriculum/practical-activities?gradeLevel=9&subject=Physics');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items.length).toBeGreaterThan(0);
    res.body.data.items.forEach((item: any) => {
      expect(item.gradeLevel).toBe(9);
      expect(item.subject).toBe('Physics');
    });
  });
});
