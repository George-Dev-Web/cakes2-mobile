import React, { createContext, useState, useEffect } from 'react';
import client from '../api/client';
import * as SecureStore from 'expo-secure-store';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkUser = async () => {
    try {
      const { data } = await client.get('/auth/me');
      setUser(data);
    } catch (e) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    await client.post('/auth/login', { email, password });
    await checkUser();
  };

  const logout = async () => {
    try {
      await client.post('/auth/logout');
    } finally {
      await SecureStore.deleteItemAsync('access_token_cookie');
      await SecureStore.deleteItemAsync('csrf_access_token');
      setUser(null);
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
