import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Health and System Status Endpoints', () => {
  const app = createApp();

  it('GET / should return root application metadata', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('name', 'Eduvanta API');
    expect(res.body).toHaveProperty('status', 'active');
  });

  it('GET /api/v1/health should return operational status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body.data).toHaveProperty('service', 'Eduvanta API Service');
  });
});
