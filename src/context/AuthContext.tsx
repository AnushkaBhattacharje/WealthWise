import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseEnabled } from '../lib/supabase';
import type { UserProfile } from '../types';

export interface SessionSnapshot {
  id: string;
  label: string;
  created_at: string;
  snapshot: UserProfile;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  saveProfileToCloud: (profile: UserProfile) => Promise<void>;
  loadProfileFromCloud: () => Promise<UserProfile | null>;
  sessionHistory: SessionSnapshot[];
  loadSessionHistory: () => Promise<void>;
  restoreSession: (snapshot: SessionSnapshot) => void;
  isSupabaseEnabled: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode; onRestoreProfile: (p: UserProfile) => void }> = ({
  children,
  onRestoreProfile,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionHistory, setSessionHistory] = useState<SessionSnapshot[]>([]);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }

    // Get current session on mount
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth state changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Auto-load profile from cloud when user signs in
  useEffect(() => {
    if (user && supabase) {
      loadProfileFromCloud().then(profile => {
        if (profile) onRestoreProfile(profile);
      });
      loadSessionHistory();
    }
  }, [user]);

  const signInWithGoogle = async () => {
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + window.location.pathname,
        queryParams: { prompt: 'select_account' },
      },
    });
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setSessionHistory([]);
  };

  const saveProfileToCloud = useCallback(async (profile: UserProfile) => {
    if (!supabase || !user) return;

    // Upsert the current profile
    await supabase.from('user_profiles').upsert({ id: user.id, profile });

    // Save a snapshot to history (label = date + savings rate snapshot)
    const label = `${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
    await supabase.from('user_sessions').insert({ user_id: user.id, snapshot: profile, label });

    // Keep only the last 10 — delete older ones
    const { data: all } = await supabase
      .from('user_sessions')
      .select('id, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (all && all.length > 10) {
      const toDelete = all.slice(10).map((r: any) => r.id);
      await supabase.from('user_sessions').delete().in('id', toDelete);
    }

    // Refresh local history
    await loadSessionHistory();
  }, [user]);

  const loadProfileFromCloud = useCallback(async (): Promise<UserProfile | null> => {
    if (!supabase || !user) return null;
    const { data, error } = await supabase
      .from('user_profiles')
      .select('profile')
      .eq('id', user.id)
      .single();
    if (error || !data) return null;
    return data.profile as UserProfile;
  }, [user]);

  const loadSessionHistory = useCallback(async () => {
    if (!supabase || !user) return;
    const { data } = await supabase
      .from('user_sessions')
      .select('id, label, created_at, snapshot')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) setSessionHistory(data as SessionSnapshot[]);
  }, [user]);

  const restoreSession = useCallback((snap: SessionSnapshot) => {
    onRestoreProfile(snap.snapshot);
  }, [onRestoreProfile]);

  return (
    <AuthContext.Provider value={{
      user, session, loading,
      signInWithGoogle, signOut,
      saveProfileToCloud, loadProfileFromCloud,
      sessionHistory, loadSessionHistory, restoreSession,
      isSupabaseEnabled,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
