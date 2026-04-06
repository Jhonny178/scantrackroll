import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState } from '@/types';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  activeFilterLocationId: string | 'all';
  setActiveFilterLocationId: (id: string | 'all') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });
  const [activeFilterLocationId, setActiveFilterLocationId] = useState<string | 'all'>('all');

  useEffect(() => {
    const mockUsers: User[] = [
      {
        id: '1', name: 'Admin Sistema', email: 'admin@hospital.com',
        password: 'admin123', role: 'admin', locationId: 'manaus-id', unitId: '1', sectorId: 'limpa-id', createdAt: new Date(),
      },
      {
        id: '2', name: 'Maria Silva', email: 'maria@hospital.com',
        password: 'user123', role: 'user', locationId: 'manaus-id', unitId: '1', sectorId: 'limpa-id', createdAt: new Date(),
      },
      {
        id: '3', name: 'João Santos', email: 'joao@hospital.com',
        password: 'b@123456', role: 'user', locationId: 'manaus-id', unitId: '2', sectorId: 'suja-id', createdAt: new Date(),
      },
      {
        id: '4', name: 'Carlos Supervisor', email: 'supervisor@hospital.com',
        password: 'supervisor123', role: 'supervisor', locationId: 'manaus-id', unitId: '1', sectorId: 'limpa-id', createdAt: new Date(),
      },
      {
        id: '5', name: 'Pedro Motorista', email: 'motorista@hospital.com',
        password: 'br123', role: 'motorista', locationId: 'manaus-id', unitId: '1', sectorId: 'limpa-id', createdAt: new Date(),
      },
      {
        id: '6', name: 'Ana Cliente', email: 'cliente@hospital.com',
        password: 'br123', role: 'cliente', locationId: 'manaus-id', unitId: '1', sectorId: 'limpa-id', createdAt: new Date(),
      },
    ];

    const currentUsers: User[] = JSON.parse(localStorage.getItem('rol_users') || '[]');

    // Merge mock users into current users if they don't exist
    let updatedNeeded = false;
    const updatedUsers = [...currentUsers];

    mockUsers.forEach(mockUser => {
      if (!currentUsers.find(u => u.email === mockUser.email)) {
        updatedUsers.push(mockUser);
        updatedNeeded = true;
      }
    });

    if (updatedNeeded || currentUsers.length === 0) {
      localStorage.setItem('rol_users', JSON.stringify(updatedUsers));
    }

    const savedUser = localStorage.getItem('rol_current_user');
    if (savedUser) {
      setAuthState({ user: JSON.parse(savedUser), isAuthenticated: true });
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    const users: User[] = JSON.parse(localStorage.getItem('rol_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setAuthState({ user, isAuthenticated: true });
      localStorage.setItem('rol_current_user', JSON.stringify(user));
      return true;
    }
    return false;
  };

  const logout = () => {
    setAuthState({ user: null, isAuthenticated: false });
    localStorage.removeItem('rol_current_user');
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout, activeFilterLocationId, setActiveFilterLocationId }}>
      {children}
    </AuthContext.Provider>
  );
};
