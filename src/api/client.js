import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = 'http://YOUR_LOCAL_IP:5000/api'; 

const client = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// Attach Tokens to Requests
client.interceptors.request.use(async (config) => {
  const accessToken = await SecureStore.getItemAsync('access_token_cookie');
  const csrfToken = await SecureStore.getItemAsync('csrf_access_token');
  
  const cookies = [];
  if (accessToken) cookies.push(`access_token_cookie=${accessToken}`);
  if (csrfToken) cookies.push(`csrf_access_token=${csrfToken}`);
  
  if (cookies.length > 0) {
    config.headers.Cookie = cookies.join('; ');
  }
  if (csrfToken) {
    config.headers['X-CSRF-TOKEN'] = csrfToken;
  }
  return config;
});

// Save Tokens from Responses
client.interceptors.response.use(
  async (response) => {
    const setCookie = response.headers['set-cookie'];
    if (setCookie) {
      const headers = Array.isArray(setCookie) ? setCookie : [setCookie];
      headers.forEach(header => {
        if (header.includes('access_token_cookie=')) {
          const val = header.split('access_token_cookie=')[1].split(';')[0];
          SecureStore.setItemAsync('access_token_cookie', val);
        }
        if (header.includes('csrf_access_token=')) {
          const val = header.split('csrf_access_token=')[1].split(';')[0];
          SecureStore.setItemAsync('csrf_access_token', val);
        }
      });
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export default client;
