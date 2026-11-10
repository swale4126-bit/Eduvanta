// Centralized Axios API Client for Eduvanta

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import Constants from 'expo-constants';
import { getToken } from '../storage/tokenStorage';

/**
 * Dynamically resolves the API base URL.
 * Automatically resolves the computer's LAN IP when running via Expo Go on a physical phone.
 */
export const resolveApiBaseUrl = (): string => {
  // 1. When running in Expo Go on a physical phone, hostUri provides the computer's exact active IP
  const hostUri = Constants.expoConfig?.hostUri;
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
  if (envUrl && !envUrl.includes('localhost') && !envUrl.includes('10.42.0.24')) {
    return envUrl;
  }

  return 'http://192.168.137.104:5000/api/v1';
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

// Response Interceptor: Standardize error format
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: unknown }>) => {
    let message = 'Unable to connect to the Eduvanta server. Please check your network connection.';

    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error.code === 'ECONNABORTED') {
      message = 'Request timed out. Please try again.';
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
