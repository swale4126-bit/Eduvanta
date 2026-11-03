// Centralized Axios API Client for Eduvanta

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getToken } from '../storage/tokenStorage';

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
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
