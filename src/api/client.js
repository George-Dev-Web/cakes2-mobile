import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// ⚠️ CHANGE THIS to your computer's local IP address (e.g., 192.168.1.15)
// Do NOT use 'localhost' as it won't work on the physical device/emulator
export const API_URL = 'http://192.168.0.108:5000/api';

const client = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper to extract cookies from headers
const parseCookies = (header) => {
  const cookies = {};
  if (!header) return cookies;
  const elements = Array.isArray(header) ? header : [header];
  
  elements.forEach(element => {
    element.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      if (parts.length >= 2) {
        cookies[parts[0].trim()] = parts[1].trim();
      }
    });
  });
  return cookies;
};

// Request Interceptor: Inject Tokens
client.interceptors.request.use(async (config) => {
  try {
    const accessToken = await SecureStore.getItemAsync('access_token_cookie');
    const csrfToken = await SecureStore.getItemAsync('csrf_access_token');
    
    const cookieList = [];
    if (accessToken) cookieList.push(`access_token_cookie=${accessToken}`);
    if (csrfToken) cookieList.push(`csrf_access_token=${csrfToken}`);
    
    if (cookieList.length > 0) {
      config.headers.Cookie = cookieList.join('; ');
    }
    
    // Flask-WTF/JWT requires the CSRF token in the header for modification requests
    if (csrfToken && ['post', 'put', 'delete', 'patch'].includes(config.method)) {
      config.headers['X-CSRF-TOKEN'] = csrfToken;
    }
  } catch (error) {
    console.error('Error loading tokens', error);
  }
  return config;
}, (error) => Promise.reject(error));

// Response Interceptor: Capture Tokens
client.interceptors.response.use(
  async (response) => {
    const setCookie = response.headers['set-cookie'];
    if (setCookie) {
      const cookies = parseCookies(setCookie);
      
      if (cookies['access_token_cookie']) {
        await SecureStore.setItemAsync('access_token_cookie', cookies['access_token_cookie']);
      }
      if (cookies['csrf_access_token']) {
        await SecureStore.setItemAsync('csrf_access_token', cookies['csrf_access_token']);
      }
    }
    return response;
  },
  async (error) => {
    // Handle Session Expiry
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('access_token_cookie');
      await SecureStore.deleteItemAsync('csrf_access_token');
    }
    return Promise.reject(error);
  }
);

export default client;
