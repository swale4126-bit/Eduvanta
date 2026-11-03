# Eduvanta

> An intelligent, accessible, and curriculum-aligned educational mobile platform tailored for Ethiopian learners (Grades 9–12 and university entrance examination candidates).

---

## 🏗 System Architecture & Directory Structure

Eduvanta is structured as a modular workspace containing:

- `mobile/`: React Native mobile application powered by Expo Router, TypeScript, StyleSheet, TanStack Query, and Zustand.
- `backend/`: REST API backend powered by Node.js, Express, TypeScript, and Prisma ORM for PostgreSQL.
- `docs/`: Technical specifications, curriculum mapping, and API documentation.

---

## 🚀 Getting Started

### Prerequisites
- Node.js LTS (v20+ or v22+)
- Git
- PostgreSQL
- Expo Go (on physical Android/iOS device) or Android Studio Emulator

### Project Setup
1. **Backend:**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   npx prisma generate
   npm run dev
   ```

2. **Mobile:**
   ```bash
   cd mobile
   npm install
   cp .env.example .env
   npx expo start
   ```

---

## 🛡 Engineering Principles
- **TypeScript Strict Mode**: Fully typed frontend and backend domains.
- **Dedicated Styles**: Component and screen styling in co-located `.styles.ts` files with `StyleSheet.create()`.
- **Tokenized Theming**: Centralized semantic design tokens in `mobile/src/theme/`.
- **Security-First**: Zero client-side API secrets. Server-side validation with Zod and parameterized Prisma queries.
- **Offline Reliability**: SQLite and Expo SecureStore for seamless local-first resilience.
