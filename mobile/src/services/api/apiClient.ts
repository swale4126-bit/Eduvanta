// Centralized Axios API Client for Eduvanta

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import Constants from 'expo-constants';
import { getToken, getRefreshToken, saveTokens, clearTokens } from '../storage/tokenStorage';

/**
 * Dynamically resolves the API base URL.
 * Automatically resolves the computer's LAN IP when running via Expo Go on a physical phone.
 */
export const resolveApiBaseUrl = (): string => {
  // 1. When running in Expo Go on a physical phone, hostUri/debuggerHost provides the computer's exact active IP
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost;

  if (hostUri) {
    // If running via Expo Tunnel (*.on.expo.app or *.exp.direct)
    if (hostUri.includes('.expo.app') || hostUri.includes('.exp.direct')) {
      const cleanHost = hostUri.replace(/:\d+$/, '');
      return `https://${cleanHost}/api/v1`;
    }

    const devMachineIp = hostUri.split(':')[0];
    if (devMachineIp && devMachineIp !== 'localhost' && devMachineIp !== '127.0.0.1') {
      return `http://${devMachineIp}:5000/api/v1`;
    }
  }

  // 2. Use environment variable if provided
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && !envUrl.includes('localhost')) {
    return envUrl;
  }

  return 'http://10.42.0.24:5000/api/v1';
};

export const resolveServerOrigin = (): string => {
  return resolveApiBaseUrl().replace(/\/api\/v1\/?$/, '');
};

export const resolveMediaUrl = (pathOrUrl?: string | null): string | null => {
  if (!pathOrUrl) return null;
  if (
    pathOrUrl.startsWith('http://') ||
    pathOrUrl.startsWith('https://') ||
    pathOrUrl.startsWith('data:') ||
    pathOrUrl.startsWith('file://')
  ) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${resolveServerOrigin()}${normalized}`;
};

export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request Interceptor: Attach Access Token if available
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await getToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore token read failures in guest mode
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response Interceptor: Auto-refresh expired tokens & standardize user-friendly error messages
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string; error?: unknown }>) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    // Check if error is 401 Unauthorized and request has not been retried yet
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const currentRefreshToken = await getRefreshToken();
        if (currentRefreshToken) {
          const refreshResponse = await axios.post(
            `${resolveApiBaseUrl()}/auth/refresh`,
            { refreshToken: currentRefreshToken },
            { timeout: 7000 }
          );

          if (refreshResponse.data?.success && refreshResponse.data?.data?.accessToken) {
            const { accessToken, refreshToken: newRefreshToken } = refreshResponse.data.data;
            await saveTokens(accessToken, newRefreshToken || currentRefreshToken);

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            }
            return apiClient(originalRequest);
          }
        }
      } catch {
        // Refresh token itself expired — clear stored tokens safely
        await clearTokens();
      }
    }

    let message = "Unable to connect to Eduvanta. Don't worry, your progress is saved on your phone.";

    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error.code === 'ECONNABORTED') {
      message = 'Connection took too long. Please try again.';
    }

    const normalizedError = {
      success: false,
      statusCode: error.response?.status || 0,
      message,
      originalError: error,
    };

    return Promise.reject(normalizedError);
  }
);
