import axios from 'axios';
import { fileToBase64 } from './utils';

export function getApiBaseUrl() {
  const raw = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  return raw.replace(/\/+$/, '').replace(/\/api$/, '');
}

const TOKEN_STORAGE_KEY = 'wedplan_jwt';

export function setStoredToken(token) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function getStoredToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export const api = axios.create({
  baseURL: `${getApiBaseUrl()}/api`,
  withCredentials: true,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Retry idempotent GET requests once on transient network hiccups
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config;
    const isNetworkErr = !error.response && (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED');
    if (config && isNetworkErr && config.method?.toLowerCase() === 'get' && !config._retried) {
      config._retried = true;
      await new Promise((r) => setTimeout(r, 400));
      return api(config);
    }
    if (isNetworkErr) {
      error.message = 'Unable to reach WedPlan server. Please check your internet connection and try again.';
    }
    return Promise.reject(error);
  }
);

/**
 * Upload an image File securely via the Express backend ImgBB proxy.
 */
export async function uploadImageFile(file) {
  if (!file) throw new Error('Please choose an image file.');
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WebP) are allowed.');
  }
  if (file.size > 7 * 1024 * 1024) {
    throw new Error('Image must be smaller than 7 MB.');
  }

  const base64 = await fileToBase64(file);
  const { data } = await api.post('/upload', {
    image: base64,
    name: file.name.replace(/\.[^.]+$/, ''),
  });
  if (!data?.url) {
    throw new Error('Image upload did not return a URL.');
  }
  return data.url;
}
