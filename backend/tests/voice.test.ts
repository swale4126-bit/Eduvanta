import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('AI Voice & Audio Transcription Endpoints (Module 17)', () => {
  const app = createApp();
  it('POST /api/v1/ai/transcribe should reject requests without audio data', async () => {
    const res = await request(app)
      .post('/api/v1/ai/transcribe')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/ai/transcribe should process valid base64 audio and return transcript', async () => {
    const dummyBase64 = Buffer.from('simulated-student-audio-recording').toString('base64');
    const res = await request(app)
      .post('/api/v1/ai/transcribe')
      .send({
        audioBase64: dummyBase64,
        mimeType: 'audio/m4a',
        context: {
          grade: 11,
          subject: 'Physics',
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('transcript');
    expect(typeof res.body.data.transcript).toBe('string');
    expect(res.body.data.transcript.length).toBeGreaterThan(0);
    expect(res.body.data).toHaveProperty('confidence');
    expect(res.body.data).toHaveProperty('model');
  });

  it('POST /api/v1/ai/transcribe should work with default mimeType when omitted', async () => {
    const dummyBase64 = Buffer.from('simulated-student-voice').toString('base64');
    const res = await request(app)
      .post('/api/v1/ai/transcribe')
      .send({
        audioBase64: dummyBase64,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.transcript).toBeDefined();
  });
});
