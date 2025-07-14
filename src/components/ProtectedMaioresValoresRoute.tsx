import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface ProtectedMaioresValoresRouteProps {
  children: React.ReactNode;
}

export default function ProtectedMaioresValoresRoute({ children }: ProtectedMaioresValoresRouteProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    const checkPermissions = async () => {
      if (!user) {
        navigate('/auth', { replace: true });
        return;
      }

      try {
        // Verificar se tem permissão de gestão OU acesso (para usuários Cayena)
        const [gestaoResult, acessoResult] = await Promise.all([
          supabase.rpc('current_user_has_permission', { _permission: 'maiores_valores_gestao' }),
          supabase.rpc('current_user_has_permission', { _permission: 'maiores_valores_acesso' })
        ]);
        
        const canAccess = gestaoResult.data || acessoResult.data;
        setHasPermission(canAccess);
        
        // Se não tiver permissão, redirecionar para home
        if (!canAccess) {
          navigate('/', { replace: true });
        }
      } catch (error) {
        console.error('Erro ao verificar permissões:', error);
        setHasPermission(false);
        navigate('/', { replace: true });
      }
    };

    checkPermissions();
  }, [user, navigate]);

  // Mostrar loading enquanto verifica permissões
  if (hasPermission === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Verificando permissões...</p>
        </div>
      </div>
    );
  }

  // Se não tiver permissão, não renderizar nada (já foi redirecionado)
  if (!hasPermission) {
    return null;
  }

  return <>{children}</>;
}