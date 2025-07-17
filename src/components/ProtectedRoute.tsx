import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePermissions } from '@/hooks/usePermissions';
import { supabase } from '@/integrations/supabase/client';
import { AccessRestricted } from './AccessRestricted';
import { AccessDenied } from './AccessDenied';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiresApproval?: boolean;
  requiresInternalUser?: boolean;
}

export function ProtectedRoute({ children, requiresApproval = true, requiresInternalUser = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const { canViewMaioresValores, canViewGestaoPessoas, loading: permissionsLoading } = usePermissions();
  const location = useLocation();
  const [isApproved, setIsApproved] = useState<boolean | null>(null);
  const [checkingApproval, setCheckingApproval] = useState(true);

  useEffect(() => {
    const checkUserApproval = async () => {
      if (!user) {
        setIsApproved(false);
        setCheckingApproval(false);
        return;
      }

      try {
        const { data, error } = await supabase.rpc('is_user_approved');
        
        if (error) {
          console.error('Erro ao verificar aprovação:', error);
          setIsApproved(false);
        } else {
          setIsApproved(data);
        }
      } catch (error) {
        console.error('Erro ao verificar aprovação:', error);
        setIsApproved(false);
      } finally {
        setCheckingApproval(false);
      }
    };

    if (!loading) {
      checkUserApproval();
    }
  }, [user, loading]);

  if (loading || checkingApproval || permissionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Se requer aprovação e o usuário não está aprovado
  if (requiresApproval && !isApproved) {
    return <AccessRestricted />;
  }

  // Verificar permissões específicas por módulo
  const currentPath = location.pathname;
  
  if (currentPath.startsWith('/maiores-valores') && !canViewMaioresValores) {
    return <AccessDenied moduleName="Maiores Valores" />;
  }
  
  if (currentPath.startsWith('/gestao-pessoas') && !canViewGestaoPessoas) {
    return <AccessDenied moduleName="Gestão de Pessoas" />;
  }

  // Verificar se é uma rota de configuração
  if (currentPath.startsWith('/configuracao')) {
    // Implementar verificação de permissão para configurações
    // Por enquanto, permitir acesso para usuários aprovados
  }

  return <>{children}</>;
}