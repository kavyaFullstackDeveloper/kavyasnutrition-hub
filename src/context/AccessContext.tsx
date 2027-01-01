'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

export type AccessTier = 'guest' | 'free' | 'client' | 'coach' | 'admin';
export type RequiredLevel = 'public' | 'signed_in' | 'paid' | 'coach' | 'admin';

export interface AccessState {
  user: User | null;
  loading: boolean;
  role: 'user' | 'coach' | 'admin';
  tier: AccessTier;
  fullName: string;
  coachId: string | null;
  assignedCoachId: string | null;
  isActiveClient: boolean;
  // Quick boolean helpers for ANY page/component
  isSignedIn: boolean;
  canAccessPaid: boolean;
  canAccessCoach: boolean;
  canAccessAdmin: boolean;
  canAccess: (level: RequiredLevel) => boolean;
  refreshAccess: () => Promise<void>;
}

const AccessContext = createContext<AccessState>({
  user: null,
  loading: true,
  role: 'user',
  tier: 'guest',
  fullName: '',
  coachId: null,
  assignedCoachId: null,
  isActiveClient: false,
  isSignedIn: false,
  canAccessPaid: false,
  canAccessCoach: false,
  canAccessAdmin: false,
  canAccess: (level) => level === 'public',
  refreshAccess: async () => {},
});

export function AccessProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [state, setState] = useState<Omit<AccessState, 'refreshAccess' | 'canAccess'>>({
    user: null,
    loading: true,
    role: 'user',
    tier: 'guest',
    fullName: '',
    coachId: null,
    assignedCoachId: null,
    isActiveClient: false,
    isSignedIn: false,
    canAccessPaid: false,
    canAccessCoach: false,
    canAccessAdmin: false,
  });

  const loadAccess = useCallback(async () => {
    if (!supabase) {
      setState((prev) => ({ ...prev, loading: false }));
      return;
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setState({
          user: null,
          loading: false,
          role: 'user',
          tier: 'guest',
          fullName: '',
          coachId: null,
          assignedCoachId: null,
          isActiveClient: false,
          isSignedIn: false,
          canAccessPaid: false,
          canAccessCoach: false,
          canAccessAdmin: false,
        });
        return;
      }

      // 1. Fetch profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, role, is_active_client, coach_id')
        .eq('id', user.id)
        .maybeSingle();

      const role: 'user' | 'coach' | 'admin' =
        profile?.role === 'admin'
          ? 'admin'
          : profile?.role === 'coach'
          ? 'coach'
          : 'user';

      // 2. Check approved payment_orders safely (fallback if is_active_client wasn't toggled yet)
      let hasApprovedOrder = false;
      let assignedCoachId: string | null = profile?.coach_id || null;

      try {
        const { data: order, error: orderErr } = await supabase
          .from('payment_orders')
          .select('referral_code, status')
          .eq('user_id', user.id)
          .eq('status', 'approved')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (!orderErr && order) {
          hasApprovedOrder = true;
          if (order.referral_code?.toUpperCase().startsWith('KN-')) {
            assignedCoachId = order.referral_code.toUpperCase();
          }
        }
      } catch {
        // Ignore if table/column differs; profile.is_active_client still works
      }

      const isActiveClient = Boolean(profile?.is_active_client) || hasApprovedOrder;

      // 3. Determine single AccessTier
      let tier: AccessTier = 'free';
      if (role === 'admin') tier = 'admin';
      else if (role === 'coach') tier = 'coach';
      else if (isActiveClient) tier = 'client';

      setState({
        user,
        loading: false,
        role,
        tier,
        fullName: profile?.full_name || user.user_metadata?.full_name || 'User',
        coachId: profile?.coach_id || null,
        assignedCoachId,
        isActiveClient,
        isSignedIn: true,
        canAccessPaid: tier === 'client' || tier === 'coach' || tier === 'admin',
        canAccessCoach: tier === 'coach' || tier === 'admin',
        canAccessAdmin: tier === 'admin',
      });
    } catch {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, [supabase]);

  useEffect(() => {
    loadAccess();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadAccess();
    });

    return () => subscription.unsubscribe();
  }, [supabase, loadAccess]);

  const canAccess = useCallback(
    (level: RequiredLevel) => {
      if (level === 'public') return true;
      if (level === 'signed_in') return state.isSignedIn;
      if (level === 'paid') return state.canAccessPaid;
      if (level === 'coach') return state.canAccessCoach;
      if (level === 'admin') return state.canAccessAdmin;
      return false;
    },
    [state.isSignedIn, state.canAccessPaid, state.canAccessCoach, state.canAccessAdmin]
  );

  return (
    <AccessContext.Provider
      value={{ ...state, canAccess, refreshAccess: loadAccess }}
    >
      {children}
    </AccessContext.Provider>
  );
}

export function useAccess() {
  return useContext(AccessContext);
}
