import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

const server = app.listen(env.PORT, '0.0.0.0', () => {
  console.log(`🚀 Eduvanta Server running at:`);
  console.log(`   - Local:    http://localhost:${env.PORT}`);
  console.log(`   - Network:  http://192.168.137.75:${env.PORT}`);
  console.log(`   - Hotspot:  http://192.168.137.1:${env.PORT}`);
  console.log(`📡 Health endpoint: /api/v1/health`);
  console.log(`🌍 Environment: ${env.NODE_ENV}`);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Prevent process from exiting on Windows background stdin EOF
if (process.stdin.isTTY === false) {
  process.stdin.resume();
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
