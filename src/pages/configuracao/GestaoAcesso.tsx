import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Users, Shield, UserCheck, UserX, Crown, Settings, AlertTriangle, Key, Star, User, RotateCcw, Trash2 } from "lucide-react";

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

interface UserPermission {
  id: string;
  user_id: string;
  permission: string;
  granted_by: string | null;
  granted_at: string;
}

export default function GestaoAcesso() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({ total_users: 0, admin_count: 0, manager_count: 0, user_count: 0, master_count: 0 });
  const [isAdmin, setIsAdmin] = useState(false);
  const [canEditPermissions, setCanEditPermissions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null);
  const [selectedRole, setSelectedRole] = useState<'admin' | 'manager' | 'user' | 'master'>('user');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [userPermissions, setUserPermissions] = useState<UserPermission[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [resetPasswordDialogOpen, setResetPasswordDialogOpen] = useState(false);
  const [deleteUserDialogOpen, setDeleteUserDialogOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');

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
      const { data: usersData, error: usersError } = await supabase
        .rpc('get_all_users_with_roles');

      if (usersError) throw usersError;

      const { data: statsData, error: statsError } = await supabase
        .rpc('get_user_stats');

      if (statsError) throw statsError;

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

  const assignRole = async () => {
    if (!selectedUser || !canEditPermissions) return;

    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: selectedUser.user_id,
          role: selectedRole,
          assigned_by: user?.id
        });

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Role já atribuída",
            description: "O usuário já possui essa permissão",
            variant: "destructive"
          });
          return;
        }
        throw error;
      }

      toast({
        title: "Permissão atribuída",
        description: `Permissão ${selectedRole} atribuída com sucesso`
      });

      setDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error('Erro ao atribuir role:', error);
      toast({
        title: "Erro ao atribuir permissão",
        description: "Não foi possível atribuir a permissão",
        variant: "destructive"
      });
    }
  };

  const removeRole = async (userId: string, role: 'admin' | 'manager' | 'user' | 'master') => {
    if (!canEditPermissions) return;

    try {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', role);

      if (error) throw error;

      toast({
        title: "Permissão removida",
        description: `Permissão ${role} removida com sucesso`
      });

      fetchData();
    } catch (error) {
      console.error('Erro ao remover role:', error);
      toast({
        title: "Erro ao remover permissão",
        description: "Não foi possível remover a permissão",
        variant: "destructive"
      });
    }
  };

  const fetchUserPermissions = async (userId: string) => {
    setLoadingPermissions(true);
    try {
      const { data, error } = await supabase
        .from('user_permissions')
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;
      setUserPermissions(data || []);
    } catch (error) {
      console.error('Erro ao buscar permissões do usuário:', error);
    } finally {
      setLoadingPermissions(false);
    }
  };

  const toggleUserPermission = async (userId: string, hasPermission: boolean) => {
    if (!canEditPermissions) return;

    try {
      if (hasPermission) {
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

      await fetchUserPermissions(userId);
    } catch (error) {
      console.error('Erro ao alterar permissão:', error);
      toast({
        title: "Erro ao alterar permissão",
        description: "Não foi possível alterar a permissão",
        variant: "destructive"
      });
    }
  };

  const openPermissionsDialog = (userData: UserWithRoles) => {
    setSelectedUser(userData);
    setPermissionsDialogOpen(true);
    fetchUserPermissions(userData.user_id);
  };

  const openResetPasswordDialog = (userData: UserWithRoles) => {
    setSelectedUser(userData);
    setNewPassword('');
    setResetPasswordDialogOpen(true);
  };

  const openDeleteUserDialog = (userData: UserWithRoles) => {
    setSelectedUser(userData);
    setDeleteUserDialogOpen(true);
  };

  const resetUserPassword = async () => {
    if (!selectedUser || !canEditPermissions || !newPassword.trim()) return;

    try {
      const { data, error } = await supabase.rpc('admin_reset_user_password', {
        target_user_id: selectedUser.user_id,
        new_password: newPassword
      });

      if (error) throw error;

      toast({
        title: "Senha resetada",
        description: `Senha do usuário ${selectedUser.full_name || selectedUser.email} foi resetada com sucesso`
      });

      setResetPasswordDialogOpen(false);
      setNewPassword('');
    } catch (error: any) {
      console.error('Erro ao resetar senha:', error);
      toast({
        title: "Erro ao resetar senha",
        description: error.message || "Não foi possível resetar a senha do usuário",
        variant: "destructive"
      });
    }
  };

  const deleteUser = async () => {
    if (!selectedUser || !canEditPermissions) return;

    try {
      const { data, error } = await supabase.rpc('admin_delete_user', {
        target_user_id: selectedUser.user_id
      });

      if (error) throw error;

      toast({
        title: "Usuário excluído",
        description: `Usuário ${selectedUser.full_name || selectedUser.email} foi excluído com sucesso`
      });

      setDeleteUserDialogOpen(false);
      fetchData();
    } catch (error: any) {
      console.error('Erro ao excluir usuário:', error);
      toast({
        title: "Erro ao excluir usuário",
        description: error.message || "Não foi possível excluir o usuário",
        variant: "destructive"
      });
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'master':
        return 'Super Administrador';
      case 'admin':
        return 'Administrador';
      case 'manager':
        return 'Gerente';
      case 'user':
        return 'Usuário';
      default:
        return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'master':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'admin':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'manager':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'user':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'master':
        return <Star className="w-3 h-3" />;
      case 'admin':
        return <Crown className="w-3 h-3" />;
      case 'manager':
        return <Shield className="w-3 h-3" />;
      case 'user':
        return <User className="w-3 h-3" />;
      default:
        return <Users className="w-3 h-3" />;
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
            Gerencie quem pode visualizar os dados de maiores valores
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
                  const hasAccess = userPermissions.some(up => up.user_id === userData.user_id && up.permission === 'maiores_valores_acesso');
                  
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