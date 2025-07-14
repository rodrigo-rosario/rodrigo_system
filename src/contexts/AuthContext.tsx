import { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // 🔍 Sistema de debugging robusto para produção
  const logAuthDebug = (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    const environment = window.location.hostname === 'localhost' ? 'LOCAL' : 'PROD';
    console.log(`[AUTH-DEBUG-${environment}] ${timestamp}: ${message}`, data);
    
    // Em produção, salvar logs críticos no localStorage para debugging
    if (environment === 'PROD') {
      try {
        const logs = JSON.parse(localStorage.getItem('auth-debug-logs') || '[]');
        logs.push({ timestamp, message, data: JSON.stringify(data) });
        // Manter apenas os últimos 50 logs
        if (logs.length > 50) logs.shift();
        localStorage.setItem('auth-debug-logs', JSON.stringify(logs));
      } catch (error) {
        console.error('Erro ao salvar log de debug:', error);
      }
    }
  };

  useEffect(() => {
    logAuthDebug('🚀 Inicializando AuthProvider');
    
    // Set up auth state listener FIRST (preventing deadlocks)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        logAuthDebug(`📡 Auth event: ${event}`, {
          hasSession: !!session,
          hasUser: !!session?.user,
          userEmail: session?.user?.email,
          sessionId: session?.access_token?.substring(0, 10) + '...',
          environment: window.location.hostname
        });
        
        // Only synchronous state updates here (avoid deadlocks)
        setSession(session);
        setUser(session?.user ?? null);
        
        // Defer all async operations to prevent deadlocks
        if (session?.user) {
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
                  _details: { environment: window.location.hostname }
                });
                logAuthDebug('✅ Log de login registrado');
              } catch (error) {
                logAuthDebug('❌ Erro ao registrar log de login', error);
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
                  _details: { environment: window.location.hostname }
                });
                logAuthDebug('✅ Log de logout registrado');
              } catch (error) {
                logAuthDebug('❌ Erro ao registrar log de logout', error);
              }
            }, 100);
          }
        }
        
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        logAuthDebug('❌ Erro ao buscar sessão existente', error);
      } else {
        logAuthDebug('🔍 Verificação de sessão existente', {
          hasSession: !!session,
          userEmail: session?.user?.email,
          environment: window.location.hostname
        });
      }
      
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        setTimeout(() => {
          fetchUserProfile(session.user.id);
        }, 0);
      }
      setLoading(false);
    });

    return () => {
      logAuthDebug('🧹 Limpando subscription auth');
      subscription.unsubscribe();
    };
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      logAuthDebug('👤 Carregando perfil do usuário', { userId });
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        logAuthDebug('❌ Erro ao carregar perfil', error);
        return;
      }

      logAuthDebug('✅ Perfil carregado com sucesso', data);
      setProfile(data);
    } catch (error) {
      logAuthDebug('💥 Exceção ao carregar perfil', error);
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
      logAuthDebug('🔐 Tentativa de login', { email, environment: window.location.hostname });
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        logAuthDebug('❌ Erro no login', error);
      } else {
        logAuthDebug('✅ Login realizado com sucesso', { 
          userEmail: data.user?.email,
          hasSession: !!data.session,
          environment: window.location.hostname
        });
      }

      return { error };
    } catch (error) {
      logAuthDebug('💥 Exceção no login', error);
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
    getUserRoles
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