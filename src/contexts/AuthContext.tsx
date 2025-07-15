import { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  updateProfile: (fullName: string, avatarFile?: File) => Promise<{ error: any }>;
  hasRole: (role: 'admin' | 'manager' | 'user' | 'master' | 'cayena_user') => Promise<boolean>;
  getUserRoles: () => Promise<('admin' | 'manager' | 'user' | 'master' | 'cayena_user')[]>;
  hasPermission: (permission: Database["public"]["Enums"]["system_permission"]) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Configurar listener de mudanças de auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Buscar perfil do usuário quando logado
          setTimeout(() => {
            fetchUserProfile(session.user.id);
          }, 0);
          
          // Log de login apenas quando for um login real (não refresh)
          if (event === 'SIGNED_IN') {
            setTimeout(async () => {
              try {
                await supabase.rpc('log_system_action', {
                  _action: 'LOGIN',
                  _description: 'Usuário fez login no sistema',
                  _details: null
                });
              } catch (error) {
                console.error('Erro ao registrar log de login:', error);
              }
            }, 1000);
          }
        } else {
          setProfile(null);
          
          // Log de logout
          if (event === 'SIGNED_OUT') {
            setTimeout(async () => {
              try {
                await supabase.rpc('log_system_action', {
                  _action: 'LOGOUT',
                  _description: 'Usuário fez logout do sistema',
                  _details: null
                });
              } catch (error) {
                console.error('Erro ao registrar log de logout:', error);
              }
            }, 100);
          }
        }
        
        setLoading(false);
      }
    );

    // Verificar sessão existente
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchUserProfile(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Erro ao buscar perfil:', error);
        return;
      }

      setProfile(data);
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName
          }
        }
      });

      return { error };
    } catch (error) {
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      return { error };
    } catch (error) {
      return { error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const updateProfile = async (fullName: string, avatarFile?: File) => {
    if (!user) return { error: 'Usuário não logado' };

    try {
      let avatarUrl = profile?.avatar_url;

      // Upload da foto se fornecida
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${user.id}/avatar.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile, { upsert: true });

        if (uploadError) {
          return { error: uploadError };
        }

        const { data: { publicUrl } } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName);

        avatarUrl = publicUrl;
      }

      // Atualizar perfil
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          avatar_url: avatarUrl
        })
        .eq('user_id', user.id);

      if (error) {
        return { error };
      }

      // Atualizar estado local
      setProfile(prev => prev ? {
        ...prev,
        full_name: fullName,
        avatar_url: avatarUrl
      } : null);

      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const hasRole = async (role: 'admin' | 'manager' | 'user' | 'master' | 'cayena_user'): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data } = await supabase.rpc('has_role', { 
        _user_id: user.id, 
        _role: role 
      });
      return data || false;
    } catch (error) {
      console.error('Erro ao verificar role:', error);
      return false;
    }
  };

  const getUserRoles = async (): Promise<('admin' | 'manager' | 'user' | 'master' | 'cayena_user')[]> => {
    if (!user) return [];
    
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      if (error) {
        console.error('Erro ao buscar roles:', error);
        return [];
      }

      return data.map(item => item.role) || [];
    } catch (error) {
      console.error('Erro ao buscar roles:', error);
      return [];
    }
  };

  const hasPermission = async (permission: Database["public"]["Enums"]["system_permission"]): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data } = await supabase.rpc('user_has_permission', { 
        _user_id: user.id, 
        _permission: permission 
      });
      return data || false;
    } catch (error) {
      console.error('Erro ao verificar permissão:', error);
      return false;
    }
  };

  const value = {
    user,
    session,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    updateProfile,
    hasRole,
    getUserRoles,
    hasPermission
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}