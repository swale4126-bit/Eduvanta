import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Official MoE Textbook Endpoints', () => {
  const app = createApp();

  it('GET /api/v1/textbooks should return all 40 registered MoE textbooks', async () => {
    const res = await request(app).get('/api/v1/textbooks');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(40);
  });

  it('GET /api/v1/textbooks?gradeLevel=9 should return 10 Grade 9 textbooks', async () => {
    const res = await request(app).get('/api/v1/textbooks?gradeLevel=9');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.data.length).toBe(10);
    res.body.data.forEach((book: any) => {
      expect(book.gradeLevel).toBe(9);
    });
  });

  it('GET /api/v1/textbooks/:id/viewer should serve embedded HTML reader', async () => {
    const listRes = await request(app).get('/api/v1/textbooks');
    const bookId = listRes.body.data[0].id;

    const viewerRes = await request(app).get(`/api/v1/textbooks/${bookId}/viewer?page=1`);
    expect(viewerRes.status).toBe(200);
    expect(viewerRes.header['content-type']).toContain('text/html');
    expect(viewerRes.text).toContain('Eduvanta Textbook Reader');
  });
});
