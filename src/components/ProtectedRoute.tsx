import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';
import { AccessRestricted } from './AccessRestricted';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiresInternalUser?: boolean;
}

export function ProtectedRoute({ children, requiresInternalUser = false }: ProtectedRouteProps) {
  const { user, loading, hasRole } = useAuth();
  const [isInternalUser, setIsInternalUser] = useState<boolean | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(true);

  useEffect(() => {
    const checkUserAccess = async () => {
      if (!user) {
        setIsInternalUser(false);
        setCheckingAccess(false);
        return;
      }

      try {
        // Verificar se é usuário interno (admin, manager, master ou cayena_user)
        const [isAdmin, isManager, isMaster, isCayenaUser] = await Promise.all([
          hasRole('admin'),
          hasRole('manager'),
          hasRole('master'),
          hasRole('cayena_user')
        ]);

        const internal = isAdmin || isManager || isMaster || isCayenaUser;
        setIsInternalUser(internal);
      } catch (error) {
        console.error('Erro ao verificar acesso:', error);
        setIsInternalUser(false);
      } finally {
        setCheckingAccess(false);
      }
    };

    if (!loading) {
      checkUserAccess();
    }
  }, [user, loading, hasRole]);

  if (loading || checkingAccess) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Se requer usuário interno e não é um usuário interno
  if (requiresInternalUser && !isInternalUser) {
    return <AccessRestricted />;
  }

  return <>{children}</>;
}