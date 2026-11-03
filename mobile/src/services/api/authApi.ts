// Authentication API Client Calls

import { apiClient } from './apiClient';
import { saveTokens, clearTokens, getRefreshToken } from '../storage/tokenStorage';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  role: 'STUDENT' | 'OWNER' | 'ADMIN';
  gradeLevel: number | null;
  stream: 'GENERAL' | 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE' | null;
  preferredLang: string;
  createdAt: string;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface RegisterPayload {
  fullName: string;
  email?: string;
  phoneNumber?: string;
  password: string;
  gradeLevel?: number;
  stream?: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export const authApi = {
  register: async (payload: RegisterPayload): Promise<AuthUser> => {
    const res = await apiClient.post<{ success: boolean; data: AuthResponse }>('/auth/register', payload);
    const { user, accessToken, refreshToken } = res.data.data;
    await saveTokens(accessToken, refreshToken);
    return user;
  },

  login: async (payload: LoginPayload): Promise<AuthUser> => {
    const res = await apiClient.post<{ success: boolean; data: AuthResponse }>('/auth/login', payload);
    const { user, accessToken, refreshToken } = res.data.data;
    await saveTokens(accessToken, refreshToken);
    return user;
  },

  refresh: async (): Promise<boolean> => {
    try {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) return false;

      const res = await apiClient.post<{ success: boolean; data: { accessToken: string; refreshToken: string } }>(
        '/auth/refresh',
        { refreshToken }
      );

      const { accessToken: newAccess, refreshToken: newRefresh } = res.data.data;
      await saveTokens(newAccess, newRefresh);
      return true;
    } catch {
      await clearTokens();
      return false;
    }
  },

  logout: async (): Promise<void> => {
    try {
      const refreshToken = await getRefreshToken();
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken }).catch(() => {});
      }
    } finally {
      await clearTokens();
    }
  },

  getMe: async (): Promise<AuthUser> => {
    const res = await apiClient.get<{ success: boolean; data: AuthUser }>('/auth/me');
    return res.data.data;
  },
};
