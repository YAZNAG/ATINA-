import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('atina_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data.success) {
        localStorage.setItem('atina_token', data.data.token);
        localStorage.setItem('atina_user', JSON.stringify(data.data.user));
        setUser(data.data.user);
        return { ok: true };
      }
      return { ok: false, message: data.message };
    } catch (e) {
      return { ok: false, message: e.response?.data?.message || 'Erreur de connexion' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('atina_token');
    localStorage.removeItem('atina_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
