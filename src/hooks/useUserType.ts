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

      // ACESSO UNIVERSAL - todos os usuários autenticados têm acesso total
      setIsCayenaUser(true);
      setLoading(false);
    };

    checkUserType();
  }, [user]);

  return { isCayenaUser, loading };
}