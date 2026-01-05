import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';

export type Language = 'english' | 'japanese' | 'chinese' | 'korean';
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type Goal = 'job-interview' | 'travel' | 'casual-chat' | 'ordering-food';
export type AppRole = 'admin' | 'editor' | 'user';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  targetLanguage: Language | null;
  level: Level | null;
  goal: Goal | null;
  xp: number;
  streak: number;
  minutesStudied: number;
  lessonsCompleted: number;
  onboardingCompleted: boolean;
  roles: AppRole[];
}

interface UserContextType {
  user: UserProfile | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
  completeOnboarding: (language: Language, level: Level, goal: Goal) => void;
  hasRole: (role: AppRole) => boolean;
  isAdminOrEditor: () => boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserRoles = async (userId: string): Promise<AppRole[]> => {
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);
    
    if (error || !data) return [];
    return data.map(r => r.role as AppRole);
  };

  const createUserProfile = (authUser: User, roles: AppRole[]): UserProfile => {
    return {
      id: authUser.id,
      email: authUser.email || '',
      name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
      targetLanguage: null,
      level: null,
      goal: null,
      xp: 0,
      streak: 0,
      minutesStudied: 0,
      lessonsCompleted: 0,
      onboardingCompleted: false,
      roles,
    };
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        
        if (session?.user) {
          // Defer role fetching to avoid deadlock
          setTimeout(async () => {
            const roles = await fetchUserRoles(session.user.id);
            setUser(createUserProfile(session.user, roles));
            setIsLoading(false);
          }, 0);
        } else {
          setUser(null);
          setIsLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchUserRoles(session.user.id).then(roles => {
          setUser(createUserProfile(session.user, roles));
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    setIsLoading(true);
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: { full_name: name }
      }
    });
    
    if (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (user) {
      setUser({ ...user, ...updates });
    }
  };

  const completeOnboarding = (language: Language, level: Level, goal: Goal) => {
    if (user) {
      setUser({
        ...user,
        targetLanguage: language,
        level,
        goal,
        onboardingCompleted: true,
      });
    }
  };

  const hasRole = (role: AppRole): boolean => {
    return user?.roles?.includes(role) || false;
  };

  const isAdminOrEditor = (): boolean => {
    return hasRole('admin') || hasRole('editor');
  };

  return (
    <UserContext.Provider
      value={{
        user,
        session,
        isAuthenticated: !!session,
        isLoading,
        login,
        signup,
        logout,
        updateProfile,
        completeOnboarding,
        hasRole,
        isAdminOrEditor,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
