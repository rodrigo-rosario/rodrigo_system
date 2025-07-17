import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type UserLevel = Database["public"]["Enums"]["user_level"];

export interface UserLevelPermissions {
  level: UserLevel;
  canAccessModule: (module: string) => Promise<boolean>;
  canWriteData: (action: string) => Promise<boolean>;
  canAccessSettings: () => Promise<boolean>;
  canImportData: () => Promise<boolean>;
  canApproveUsers: () => Promise<boolean>;
  canEditOthersData: () => Promise<boolean>;
  getLevelDisplayName: () => string;
  getLevelColor: () => string;
}

export function useUserLevel() {
  const { user } = useAuth();
  const [userLevel, setUserLevel] = useState<UserLevel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadUserLevel();
    } else {
      setUserLevel(null);
      setLoading(false);
    }
  }, [user]);

  const loadUserLevel = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.rpc('get_user_level');
      
      if (error) throw error;
      
      setUserLevel(data as UserLevel);
    } catch (error) {
      console.error('Erro ao carregar nível do usuário:', error);
      setUserLevel('user');
    } finally {
      setLoading(false);
    }
  };

  const canAccessModule = async (module: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data, error } = await supabase.rpc('can_access_module', { _module: module });
      return data || false;
    } catch (error) {
      console.error('Erro ao verificar acesso ao módulo:', error);
      return false;
    }
  };

  const canWriteData = async (action: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data, error } = await supabase.rpc('can_write_data', { _action: action });
      return data || false;
    } catch (error) {
      console.error('Erro ao verificar permissão de escrita:', error);
      return false;
    }
  };

  const canAccessSettings = async (): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data, error } = await supabase.rpc('can_access_settings');
      return data || false;
    } catch (error) {
      console.error('Erro ao verificar acesso às configurações:', error);
      return false;
    }
  };

  const canImportData = async (): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data, error } = await supabase.rpc('can_import_data');
      return data || false;
    } catch (error) {
      console.error('Erro ao verificar permissão de importação:', error);
      return false;
    }
  };

  const canApproveUsers = async (): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data, error } = await supabase.rpc('can_approve_users');
      return data || false;
    } catch (error) {
      console.error('Erro ao verificar permissão de aprovação:', error);
      return false;
    }
  };

  const canEditOthersData = async (): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data, error } = await supabase.rpc('can_edit_others_data');
      return data || false;
    } catch (error) {
      console.error('Erro ao verificar permissão de edição:', error);
      return false;
    }
  };

  const getLevelDisplayName = (): string => {
    switch (userLevel) {
      case 'admin':
        return 'Administrador';
      case 'level_3':
        return 'Nível 3 - Usuário Avançado';
      case 'level_2':
        return 'Nível 2 - Usuário Intermediário';
      case 'level_1':
        return 'Nível 1 - Usuário Básico';
      case 'external':
        return 'Acesso Externo';
      default:
        return 'Usuário';
    }
  };

  const getLevelColor = (): string => {
    switch (userLevel) {
      case 'admin':
        return 'bg-red-500';
      case 'level_3':
        return 'bg-purple-500';
      case 'level_2':
        return 'bg-blue-500';
      case 'level_1':
        return 'bg-green-500';
      case 'external':
        return 'bg-gray-500';
      default:
        return 'bg-gray-400';
    }
  };

  const permissions: UserLevelPermissions = {
    level: userLevel || 'user',
    canAccessModule,
    canWriteData,
    canAccessSettings,
    canImportData,
    canApproveUsers,
    canEditOthersData,
    getLevelDisplayName,
    getLevelColor,
  };

  return {
    userLevel,
    permissions,
    loading,
    refetch: loadUserLevel
  };
}