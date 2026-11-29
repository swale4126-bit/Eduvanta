// Authentication Service — Registration, Login, JWT Tokens, and Session Rotation

import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { RegisterInput, LoginInput } from './auth.validation.js';
import { StreamType } from '@prisma/client';

export interface TokenPayload {
  userId: string;
  role: string;
}

export class AuthService {
  /**
   * Register a new user
   */
  async register(input: RegisterInput, deviceInfo?: string, ipAddress?: string) {
    const email = input.email ? input.email.toLowerCase().trim() : null;
    const phoneNumber = input.phoneNumber ? input.phoneNumber.trim() : null;

    // Check for existing user by email
    if (email) {
      const existingEmail = await prisma.user.findUnique({ where: { email } });
      if (existingEmail) {
        throw { statusCode: 409, message: 'An account with this email address already exists.' };
      }
    }

    // Check for existing user by phone
    if (phoneNumber) {
      const existingPhone = await prisma.user.findUnique({ where: { phoneNumber } });
      if (existingPhone) {
        throw { statusCode: 409, message: 'An account with this phone number already exists.' };
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(input.password, 10);

    // Create user in database
    const user = await prisma.user.create({
      data: {
        fullName: input.fullName.trim(),
        email,
        phoneNumber,
        passwordHash,
        gradeLevel: input.gradeLevel ?? null,
        stream: input.stream ?? StreamType.GENERAL,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        role: true,
        gradeLevel: true,
        stream: true,
        preferredLang: true,
        createdAt: true,
      },
    });

    // Generate tokens and session
    const tokens = await this.createSession(user.id, user.role, deviceInfo, ipAddress);

    return { user, ...tokens };
  }

  /**
   * Authenticate user with email or phone
   */
  async login(input: LoginInput, deviceInfo?: string, ipAddress?: string) {
    const identifier = input.identifier.trim();

    // Find by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier.toLowerCase() },
          { phoneNumber: identifier },
        ],
      },
    });

    if (!user) {
      throw { statusCode: 401, message: 'Invalid credentials. Please check your identifier and password.' };
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw { statusCode: 401, message: 'Invalid credentials. Please check your identifier and password.' };
    }

    // Check account status
    if (user.status !== 'ACTIVE') {
      throw { statusCode: 403, message: `Your account is ${user.status.toLowerCase()}. Please contact support.` };
    }

    // Generate tokens and session
    const tokens = await this.createSession(user.id, user.role, deviceInfo, ipAddress);

    const safeUser = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      gradeLevel: user.gradeLevel,
      stream: user.stream,
      preferredLang: user.preferredLang,
      createdAt: user.createdAt,
    };

    return { user: safeUser, ...tokens };
  }

  /**
   * Rotate refresh token and issue new session
   */
  async refreshTokens(refreshToken: string, deviceInfo?: string, ipAddress?: string) {
    let payload: { userId: string };

    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { userId: string };
    } catch {
      throw { statusCode: 401, message: 'Invalid or expired refresh token.' };
    }

    // Verify session in database
    const session = await prisma.userSession.findUnique({
      where: { refreshToken },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.userSession.delete({ where: { id: session.id } }).catch(() => {});
      }
      throw { statusCode: 401, message: 'Session expired or revoked. Please log in again.' };
    }

    // Rotate: remove old session
    await prisma.userSession.delete({ where: { id: session.id } });

    // Issue new session
    const tokens = await this.createSession(session.user.id, session.user.role, deviceInfo, ipAddress);

    return tokens;
  }

  /**
   * Revoke session on logout
   */
  async logout(refreshToken: string) {
    if (!refreshToken) return;
    await prisma.userSession.deleteMany({
      where: { refreshToken },
    });
  }

  /**
   * Get authenticated user profile
   */
  async getUserProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        role: true,
        gradeLevel: true,
        stream: true,
        preferredLang: true,
        createdAt: true,
        _count: {
          select: {
            notes: true,
            savedQuestions: true,
            flashcards: true,
            progress: true,
          },
        },
      },
    });

    if (!user) {
      throw { statusCode: 404, message: 'User not found.' };
    }

    return user;
  }

  /**
   * Internal helper to create signed JWTs and persistent session
   */
  private async createSession(userId: string, role: string, deviceInfo?: string, ipAddress?: string) {
    const accessToken = jwt.sign(
      { userId, role },
      env.JWT_ACCESS_SECRET,
      { expiresIn: env.JWT_ACCESS_EXPIRES_IN as any, jwtid: crypto.randomUUID() }
    );

    const refreshToken = jwt.sign(
      { userId },
      env.JWT_REFRESH_SECRET,
      { expiresIn: env.JWT_REFRESH_EXPIRES_IN as any, jwtid: crypto.randomUUID() }
    );

    // Session expires in 7 days
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.userSession.create({
      data: {
        userId,
        refreshToken,
        deviceInfo: deviceInfo || null,
        ipAddress: ipAddress || null,
        expiresAt,
      },
    });

    return { accessToken, refreshToken, expiresIn: env.JWT_ACCESS_EXPIRES_IN };
  }
}

export const authService = new AuthService();
