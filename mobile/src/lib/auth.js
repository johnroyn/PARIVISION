import * as SecureStore from 'expo-secure-store';
import { createContext, useContext, useEffect, useState } from 'react';
import { api, setOnExpired } from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function restore() {
    try {
      if (await SecureStore.getItemAsync('token')) setUser((await api('/user')).user);
    } catch (e) {
      if (e.status !== 401) setError(e.message);
    }
    setLoading(false);
  }

  async function retry() {
    setLoading(true);
    setError('');
    await restore();
  }

  useEffect(() => {
    setOnExpired(() => setUser(null));
    // Hydrate the session from SecureStore and the API once on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    restore();
  }, []);

  // path is '/login' or '/register'; both return { user, token }.
  async function signIn(path, body) {
    const data = await api(path, { method: 'POST', body });
    await SecureStore.setItemAsync('token', data.token);
    setUser(data.user);
  }

  async function logout() {
    try {
      await api('/logout', { method: 'POST' });
    } catch {
      // Still sign out on this phone if the server is unreachable.
    }
    await SecureStore.deleteItemAsync('token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, restore, retry, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
}