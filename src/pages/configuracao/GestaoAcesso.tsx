import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Users, Shield, UserCheck, UserX, Crown, AlertTriangle, Star } from "lucide-react";

interface UserWithRoles {
  user_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  roles: string[];
}

interface UserStats {
  total_users: number;
  admin_count: number;
  manager_count: number;
  user_count: number;
  master_count: number;
}

interface UserAccess {
  user_id: string;
  hasAccess: boolean;
}

export default function GestaoAcesso() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({ total_users: 0, admin_count: 0, manager_count: 0, user_count: 0, master_count: 0 });
  const [userAccess, setUserAccess] = useState<UserAccess[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [canEditPermissions, setCanEditPermissions] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      checkAdminStatus();
      fetchData();
    }
  }, [user]);

  const checkAdminStatus = async () => {
    if (!user) return;

    try {
      const { data: adminData } = await supabase.rpc('current_user_has_role', { _role: 'admin' });
      const { data: masterData } = await supabase.rpc('current_user_has_role', { _role: 'master' });
      
      const hasAdminAccess = adminData || masterData || false;
      const canEdit = masterData || adminData || false;
      
      setIsAdmin(hasAdminAccess);
      setCanEditPermissions(canEdit);
    } catch (error) {
      console.error('Erro ao verificar status de admin:', error);
      setIsAdmin(false);
      setCanEditPermissions(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Buscar usuários
      const { data: usersData, error: usersError } = await supabase
        .rpc('get_all_users_with_roles');

      if (usersError) throw usersError;

      // Buscar estatísticas
      const { data: statsData, error: statsError } = await supabase
        .rpc('get_user_stats');

      if (statsError) throw statsError;

      // Buscar permissões de acesso
      const { data: permissionsData, error: permissionsError } = await supabase
        .from('user_permissions')
        .select('user_id, permission')
        .eq('permission', 'maiores_valores_acesso');

      if (permissionsError) {
        console.error('Erro ao buscar permissões:', permissionsError);
      }

      setUsers(usersData || []);
      
      if (statsData && statsData.length > 0) {
        setUserStats({
          total_users: Number(statsData[0].total_users),
          admin_count: Number(statsData[0].admin_count),
          manager_count: Number(statsData[0].manager_count),
          user_count: Number(statsData[0].user_count),
          master_count: Number(statsData[0].master_count || 0)
        });
      }

      // Mapear permissões de acesso
      const accessMap = (usersData || []).map((user: UserWithRoles) => ({
        user_id: user.user_id,
        hasAccess: (permissionsData || []).some(p => p.user_id === user.user_id)
      }));
      
      setUserAccess(accessMap);

    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      toast({
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar os usuários e permissões",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleUserPermission = async (userId: string, currentAccess: boolean) => {
    if (!canEditPermissions) return;

    try {
      if (currentAccess) {
        // Remover permissão
        const { error } = await supabase
          .from('user_permissions')
          .delete()
          .eq('user_id', userId)
          .eq('permission', 'maiores_valores_acesso');

        if (error) throw error;

        toast({
          title: "Permissão removida",
          description: "Acesso aos Maiores Valores removido"
        });
      } else {
        // Adicionar permissão
        const { error } = await supabase
          .from('user_permissions')
          .insert({
            user_id: userId,
            permission: 'maiores_valores_acesso',
            granted_by: user?.id
          });

        if (error) throw error;

        toast({
          title: "Permissão concedida",
          description: "Acesso aos Maiores Valores concedido"
        });
      }

      // Atualizar estado local
      setUserAccess(prev => 
        prev.map(access => 
          access.user_id === userId 
            ? { ...access, hasAccess: !currentAccess }
            : access
        )
      );

    } catch (error) {
      console.error('Erro ao alterar permissão:', error);
      toast({
        title: "Erro ao alterar permissão",
        description: "Não foi possível alterar a permissão",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-r from-red-500 to-red-600 rounded-xl">
            <AlertTriangle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Acesso Negado</h1>
            <p className="text-muted-foreground">Você não tem permissão para acessar esta página</p>
          </div>
        </div>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Esta página é restrita a administradores do sistema. Entre em contato com um administrador para obter acesso.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg">
          <Users className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestão de Acesso</h1>
          <p className="text-muted-foreground">Controle de acesso aos dados de maiores valores</p>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{userStats.total_users}</p>
                <p className="text-xs text-muted-foreground">Total de Usuários</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Star className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{userStats.master_count}</p>
                <p className="text-xs text-muted-foreground">Super Administradores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Crown className="h-8 w-8 text-red-500" />
              <div>
                <p className="text-2xl font-bold">{userStats.admin_count}</p>
                <p className="text-xs text-muted-foreground">Administradores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">{userStats.manager_count}</p>
                <p className="text-xs text-muted-foreground">Gerentes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de usuários */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle>Controle de Acesso aos Maiores Valores</CardTitle>
          <CardDescription>
            Gerencie quem pode visualizar os dados de maiores valores - única restrição do sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Acesso aos Maiores Valores</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((userData) => {
                  const access = userAccess.find(a => a.user_id === userData.user_id);
                  const hasAccess = access?.hasAccess || false;
                  
                  return (
                    <TableRow key={userData.user_id} className={userData.user_id === user?.id ? "bg-muted/50" : ""}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={userData.avatar_url || ''} />
                            <AvatarFallback>
                              {userData.full_name?.charAt(0) || userData.email?.charAt(0) || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">
                              {userData.full_name || 'Nome não informado'}
                              {userData.user_id === user?.id && (
                                <Badge variant="outline" className="ml-2 text-xs">
                                  Você
                                </Badge>
                              )}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-muted-foreground">
                          {userData.email || 'E-mail não disponível'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={hasAccess ? "default" : "outline"}
                          className={hasAccess ? "bg-green-100 text-green-800 border-green-200" : ""}
                        >
                          {hasAccess ? "Permitido" : "Bloqueado"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {canEditPermissions && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleUserPermission(userData.user_id, hasAccess)}
                              className={`h-7 px-2 ${hasAccess ? 'text-red-500 hover:text-red-700 hover:bg-red-50' : 'text-green-500 hover:text-green-700 hover:bg-green-50'}`}
                            >
                              {hasAccess ? (
                                <>
                                  <UserX className="h-3 w-3 mr-1" />
                                  Bloquear
                                </>
                              ) : (
                                <>
                                  <UserCheck className="h-3 w-3 mr-1" />
                                  Permitir
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}