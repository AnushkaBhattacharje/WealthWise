import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type { UserProfile } from '../types';

interface AppContextType {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  hasCompletedOnboarding: boolean;
  resetProfile: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  // callback so AuthContext can trigger a cloud save on every profile change
  onProfileSave?: (profile: UserProfile) => void;
  setOnProfileSave: (fn: (p: UserProfile) => void) => void;
}

export const defaultExpenses = {
  rent: 0,
  groceries: 0,
  utilities: 0,
  transport: 0,
  dining: 0,
  entertainment: 0,
  clothing: 0,
  healthcare: 0,
  education: 0,
  miscellaneous: 0,
};

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfileState] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('wealthwise_profile');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const onProfileSaveRef = useRef<((p: UserProfile) => void) | undefined>(undefined);

  useEffect(() => {
    if (profile) {
      localStorage.setItem('wealthwise_profile', JSON.stringify(profile));
    }
  }, [profile]);

  const setProfile = (newProfile: UserProfile) => {
    setProfileState(newProfile);
    onProfileSaveRef.current?.(newProfile);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfileState(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      onProfileSaveRef.current?.(updated);
      return updated;
    });
  };

  const resetProfile = () => {
    localStorage.removeItem('wealthwise_profile');
    setProfileState(null);
  };

  const setOnProfileSave = (fn: (p: UserProfile) => void) => {
    onProfileSaveRef.current = fn;
  };

  return (
    <AppContext.Provider value={{
      profile,
      setProfile,
      updateProfile,
      hasCompletedOnboarding: !!profile,
      resetProfile,
      activeTab,
      setActiveTab,
      setOnProfileSave,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
