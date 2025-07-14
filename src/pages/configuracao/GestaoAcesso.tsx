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
import { Users, Shield, UserCheck, UserX, AlertTriangle, Building2 } from "lucide-react";
import { CreateUserDialog } from "@/components/CreateUserDialog";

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
  const [isCayenaUser, setIsCayenaUser] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      checkCayenaStatus();
      fetchData();
    }
  }, [user]);

  const checkCayenaStatus = async () => {
    if (!user) return;

    try {
      // Verificar se o usuário tem role cayena_user diretamente
      const { data: roleData, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'cayena_user')
        .single();

      setIsCayenaUser(!error && roleData !== null);
    } catch (error) {
      console.error('Erro ao verificar status Cayena:', error);
      setIsCayenaUser(false);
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
    if (!isCayenaUser) return;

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

  const makeUserCayena = async (userId: string) => {
    if (!isCayenaUser) return;

    try {
      console.log('Adicionando role cayena_user ao usuário:', userId);
      
      // Atualizar a interface IMEDIATAMENTE antes mesmo da chamada ao banco
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.user_id === userId 
            ? { ...user, roles: [...user.roles.filter(role => role !== 'cayena_user'), 'cayena_user'] }
            : user
        )
      );
      
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: 'cayena_user',
          assigned_by: user?.id
        });

      if (error && error.code !== '23505') { // Ignorar erro de duplicata
        console.error('Erro ao inserir role:', error);
        // Reverter a mudança se houve erro
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.user_id === userId 
              ? { ...user, roles: user.roles.filter(role => role !== 'cayena_user') }
              : user
          )
        );
        throw error;
      }

      console.log('Role adicionada com sucesso');

      toast({
        title: "Tipo alterado",
        description: "Usuário agora é um Usuário Cayena"
      });
      
    } catch (error) {
      console.error('Erro ao alterar tipo de usuário:', error);
      toast({
        title: "Erro ao alterar tipo",
        description: "Não foi possível alterar o tipo de usuário",
        variant: "destructive"
      });
    }
  };

  const removeUserCayena = async (userId: string) => {
    if (!isCayenaUser) return;

    try {
      console.log('Removendo role cayena_user do usuário:', userId);
      
      // Atualizar a interface IMEDIATAMENTE antes mesmo da chamada ao banco
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.user_id === userId 
            ? { ...user, roles: user.roles.filter(role => role !== 'cayena_user') }
            : user
        )
      );
      
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', 'cayena_user');

      if (error) {
        console.error('Erro ao deletar role:', error);
        // Reverter a mudança se houve erro
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.user_id === userId 
              ? { ...user, roles: [...user.roles, 'cayena_user'] }
              : user
          )
        );
        throw error;
      }

      console.log('Role removida com sucesso');

      toast({
        title: "Tipo alterado",
        description: "Usuário agora é um Usuário Externo"
      });
      
    } catch (error) {
      console.error('Erro ao alterar tipo de usuário:', error);
      toast({
        title: "Erro ao alterar tipo",
        description: "Não foi possível alterar o tipo de usuário",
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

  if (!isCayenaUser) {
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
            Esta página é restrita a Usuários Cayena. Entre em contato com um Usuário Cayena para obter acesso.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Gestão de Acesso Cayena</h1>
            <p className="text-muted-foreground">Controle de acesso aos dados de maiores valores</p>
          </div>
        </div>
        <CreateUserDialog onUserCreated={fetchData} />
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <Building2 className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{users.filter(u => u.roles.includes('cayena_user')).length}</p>
                <p className="text-xs text-muted-foreground">Usuários Cayena</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{userAccess.filter(u => u.hasAccess).length}</p>
                <p className="text-xs text-muted-foreground">Com Acesso aos Maiores Valores</p>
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
            Apenas Usuários Cayena podem gerenciar estas permissões
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Acesso aos Maiores Valores</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((userData) => {
                  const access = userAccess.find(a => a.user_id === userData.user_id);
                  const hasAccess = access?.hasAccess || false;
                  const isCayenaUser = userData.roles.includes('cayena_user');
                  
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
                          variant={isCayenaUser ? "default" : "outline"}
                          className={isCayenaUser ? "bg-blue-100 text-blue-800 border-blue-200" : ""}
                        >
                          <Building2 className="w-3 h-3 mr-1" />
                          {isCayenaUser ? "Usuário Cayena" : "Usuário Externo"}
                        </Badge>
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
                          {/* Botões para alterar tipo de usuário */}
                          {!isCayenaUser ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => makeUserCayena(userData.user_id)}
                              className="h-7 px-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <Building2 className="h-3 w-3 mr-1" />
                              Tornar Cayena
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeUserCayena(userData.user_id)}
                              className="h-7 px-2 text-orange-500 hover:text-orange-700 hover:bg-orange-50"
                            >
                              <Building2 className="h-3 w-3 mr-1" />
                              Tornar Externo
                            </Button>
                          )}
                          
                          {/* Botão para gerenciar acesso aos Maiores Valores */}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleUserPermission(userData.user_id, hasAccess)}
                            className={`h-7 px-2 ${hasAccess ? 'text-red-500 hover:text-red-700 hover:bg-red-50' : 'text-green-500 hover:text-green-700 hover:bg-green-50'}`}
                          >
                            {hasAccess ? (
                              <>
                                <UserX className="h-3 w-3 mr-1" />
                                Bloquear Maiores Valores
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3 w-3 mr-1" />
                                Permitir Maiores Valores
                              </>
                            )}
                          </Button>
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