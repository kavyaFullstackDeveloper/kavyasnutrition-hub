
'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { isSuperAdmin, isNutritionist } from '@/lib/auth/roles';

type AuthContextValue = {
  user: User | null;
  firstName: string;
  fullName: string | null;
  email: string | null;
  avatarUrl: string | null;
  role: string | null;
  isAdmin: boolean;
  isCoach: boolean;
  loading: boolean;
  refreshAuth: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCoach, setIsCoach] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data: { user: activeUser } } = await supabase.auth.getUser();

    if (!activeUser) {
      setUser(null);
      setFullName(null);
      setEmail(null);
      setAvatarUrl(null);
      setRole(null);
      setIsAdmin(false);
      setIsCoach(false);
      setLoading(false);
      return;
    }

    const userEmail = (activeUser.email || '').toLowerCase().trim();
    const metaName =
      activeUser.user_metadata?.full_name ||
      activeUser.user_metadata?.name ||
      userEmail.split('@')[0] ||
      'Member';
    const metaAvatar =
      activeUser.user_metadata?.avatar_url || activeUser.user_metadata?.picture || null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_super_admin, full_name, avatar_url')
      .eq('id', activeUser.id)
      .maybeSingle();

    const dbRole = profile?.role ?? null;
    const adminAllowed = isSuperAdmin(userEmail, dbRole) || profile?.is_super_admin === true;
    const coachAllowed = adminAllowed || isNutritionist(dbRole, userEmail);

    setUser(activeUser);
    setEmail(userEmail);
    setFullName(profile?.full_name || metaName);
    setAvatarUrl(profile?.avatar_url || metaAvatar);
    setRole(adminAllowed ? 'admin' : dbRole || 'client');
    setIsAdmin(adminAllowed);
    setIsCoach(coachAllowed);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadSession();
    const supabase = createClient();
    const { data: sub } = supabase?.auth.onAuthStateChange(() => {
      loadSession();
    }) || { data: undefined };

    const onCustom = () => loadSession();
    window.addEventListener('kh-auth-changed', onCustom);

    return () => {
      sub?.subscription?.unsubscribe();
      window.removeEventListener('kh-auth-changed', onCustom);
    };
  }, [loadSession]);

  const signOut = useCallback(async () => {
    const supabase = createClient();
    await supabase?.auth.signOut();
    localStorage.removeItem('kh_user_name');
    localStorage.removeItem('kh_user_email');
    localStorage.removeItem('kh_user_avatar');
    await loadSession();
    window.dispatchEvent(new Event('kh-auth-changed'));
  }, [loadSession]);

  const firstName = fullName ? fullName.trim().split(' ')[0] : '';

  return (
    <AuthContext.Provider
      value={{
        user,
        firstName,
        fullName,
        email,
        avatarUrl,
        role,
        isAdmin,
        isCoach,
        loading,
        refreshAuth: loadSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
