import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export function useUserType() {
  const { user } = useAuth();
  const [isCayenaUser, setIsCayenaUser] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserType = async () => {
      if (!user) {
        setIsCayenaUser(false);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'cayena_user')
          .single();

        setIsCayenaUser(!error && data !== null);
      } catch (error) {
        console.error('Erro ao verificar tipo de usuário:', error);
        setIsCayenaUser(false);
      } finally {
        setLoading(false);
      }
    };

    checkUserType();
  }, [user]);

  return { isCayenaUser, loading };
}