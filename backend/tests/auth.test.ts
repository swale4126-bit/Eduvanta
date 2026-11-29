import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Authentication & Security Input Validation Endpoints', () => {
  const app = createApp();

  it('POST /api/v1/auth/register should reject invalid email format with 400', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'not-an-email',
      password: '123',
      fullName: 'Student Test',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/auth/login should reject incorrect password with 401', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      identifier: 'nonexistent@eduvanta.local',
      password: 'WrongPassword123!',
    });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/auth/refresh should reject missing refresh token with 400', async () => {
    const res = await request(app).post('/api/v1/auth/refresh').send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
