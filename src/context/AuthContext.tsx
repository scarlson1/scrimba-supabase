import type { QueryData, Session } from '@supabase/supabase-js';
import { useQuery } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { queryClient } from '../queryClient';
import supabase from '../supabaseClient';

interface AuthContextValue {
  session: Session | null | undefined;
  signInUser: (email: string, password: string) => Promise<any>;
  signUpUser: (
    email: string,
    password: string,
    name: string,
    accountType: string
  ) => Promise<any>;
  signOut: () => Promise<{ success: boolean; error?: string }>;
  users: UsersRes | undefined;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const usersQuery = supabase
  .from('user_profiles')
  .select('id, name, account_type');

export type UsersRes = QueryData<typeof usersQuery>;

const fetchUsers = async () => {
  const { data, error } = await usersQuery;
  if (error) throw new Error(error.message);
  return data;
};

function useUsers(enabled: boolean) {
  return useQuery<UsersRes>({
    queryKey: ['users'],
    queryFn: () => fetchUsers(),
    staleTime: 30000,
    enabled,
    placeholderData: [],
  });
}

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const { data: users } = useUsers(Boolean(session));

  useEffect(() => {
    async function fetchInitialSession() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        // console.log(data.session);
        setSession(data.session);
      } catch (err) {
        console.log((err as Error).message);
      }
    }
    fetchInitialSession();

    supabase.auth.onAuthStateChange((_, sess) => {
      setSession(sess);
      console.log('session changed: ', sess);
    });
  }, []);

  const signInUser = useCallback(async (email: string, password: string) => {
    try {
      let { data, error: authErr } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase(),
        password,
      });

      if (authErr) return { success: false, error: authErr.message };

      return { success: true, data };
    } catch (error) {
      console.error('Unexpected error during sign in: ', error);
      return {
        success: false,
        error: 'An unexpected error occurred. Try again.',
      };
    }
  }, []);

  const signUpUser = useCallback(
    async (
      email: string,
      password: string,
      name: string,
      accountType: string
    ) => {
      try {
        let { data, error } = await supabase.auth.signUp({
          email: email.toLowerCase().trim(),
          password: password.trim(),
          options: {
            data: {
              name,
              account_type: accountType,
            },
          },
        });

        if (error) return { success: false, error: error.message };

        return { success: true, data };
      } catch (error) {
        return { success: false, error: 'Unexpected error. Try again' };
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    try {
      let { error } = await supabase.auth.signOut();
      if (error) return { success: false, error: error.message };

      queryClient.clear();
      return { success: true };
    } catch (err) {
      return { success: false, error: 'Unexpected sign out error. Try again' };
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ session, signInUser, signUpUser, signOut, users }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  let authCtx = useContext(AuthContext);
  if (!authCtx) throw new Error('useAuth must be used within AuthProvider');
  return authCtx;
};
