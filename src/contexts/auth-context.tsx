'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

type User = {
  username: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (username: string, pass: string) => boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if running on the client
    if (typeof window !== 'undefined') {
      const loggedInUser = localStorage.getItem('stayledger_user');
      if (loggedInUser) {
        setUser(JSON.parse(loggedInUser));
      }
      setLoading(false);
    }
  }, []);

  const login = (username: string, pass: string) => {
    // Simulated authentication
    if (username === 'admin' && pass === 'admin123') {
      const userData = { username };
      localStorage.setItem('stayledger_user', JSON.stringify(userData));
      setUser(userData);
      router.push('/dashboard');
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('stayledger_user');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
