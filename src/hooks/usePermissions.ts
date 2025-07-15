import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type SystemPermission = Database["public"]["Enums"]["system_permission"];

export function usePermissions() {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<SystemPermission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadPermissions();
    } else {
      setPermissions([]);
      setLoading(false);
    }
  }, [user]);

  const loadPermissions = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_permissions')
        .select('permission')
        .eq('user_id', user.id);

      if (error) throw error;

      setPermissions(data?.map(p => p.permission) || []);
    } catch (error) {
      console.error('Erro ao carregar permissões:', error);
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (permission: SystemPermission): boolean => {
    return permissions.includes(permission);
  };

  const canViewMaioresValores = hasPermission('maiores_valores_acesso');
  const canViewGestaoPessoas = hasPermission('view_gestao_pessoas');

  return {
    permissions,
    loading,
    hasPermission,
    canViewMaioresValores,
    canViewGestaoPessoas,
    refetch: loadPermissions
  };
}