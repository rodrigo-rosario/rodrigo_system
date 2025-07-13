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

interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'manager' | 'user' | 'master';
  assigned_by: string | null;
  assigned_at: string;
}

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

type SystemPermission = 'import_data' | 'import_manual_data' | 'hygiene' | 'delete_strategies' | 'delete_templates' | 'update_date' | 'clear_data' | 'maiores_valores_gestao';

interface UserPermission {
  id: string;
  user_id: string;
  permission: SystemPermission;
  granted_by: string | null;
  granted_at: string;
}

const SYSTEM_PERMISSIONS: { key: SystemPermission; label: string; description: string }[] = [
  { key: 'import_data', label: 'Importar Dados', description: 'Permite importar dados para o sistema' },
  { key: 'import_manual_data', label: 'Importar Dados Manuais', description: 'Permite importar dados manualmente' },
  { key: 'hygiene', label: 'Higienização', description: 'Permite acessar funcionalidades de higienização' },
  { key: 'delete_strategies', label: 'Apagar Estratégias', description: 'Permite deletar estratégias salvas' },
  { key: 'delete_templates', label: 'Apagar Templates', description: 'Permite deletar templates salvos' },
  { key: 'update_date', label: 'Atualizar Data', description: 'Permite atualizar datas no sistema' },
  { key: 'clear_data', label: 'Limpar Dados', description: 'Permite limpar dados do sistema' },
  { key: 'maiores_valores_gestao', label: 'Gestão de Maiores Valores', description: 'Permite acessar o módulo de gestão de maiores valores' }
];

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
      const canEdit = masterData || adminData || false; // Super Admin ou Admin podem editar
      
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
      // Buscar todos os usuários com suas roles usando RPC
      const { data: usersData, error: usersError } = await supabase
        .rpc('get_all_users_with_roles');

      if (usersError) throw usersError;

      // Buscar estatísticas de usuários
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
        if (error.code === '23505') { // Unique violation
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
      toast({
        title: "Erro ao carregar permissões",
        description: "Não foi possível carregar as permissões específicas do usuário",
        variant: "destructive"
      });
    } finally {
      setLoadingPermissions(false);
    }
  };

  const toggleUserPermission = async (userId: string, permission: SystemPermission, hasPermission: boolean) => {
    if (!canEditPermissions) return;

    try {
      if (hasPermission) {
        // Remover permissão
        const { error } = await supabase
          .from('user_permissions')
          .delete()
          .eq('user_id', userId)
          .eq('permission', permission);

        if (error) throw error;

        toast({
          title: "Permissão removida",
          description: `Permissão "${SYSTEM_PERMISSIONS.find(p => p.key === permission)?.label}" removida`
        });
      } else {
        // Adicionar permissão
        const { error } = await supabase
          .from('user_permissions')
          .insert({
            user_id: userId,
            permission: permission,
            granted_by: user?.id
          });

        if (error) throw error;

        toast({
          title: "Permissão concedida",
          description: `Permissão "${SYSTEM_PERMISSIONS.find(p => p.key === permission)?.label}" concedida`
        });
      }

      // Atualizar lista de permissões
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
      fetchData(); // Recarregar a lista de usuários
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
        return 'Usuário Padrão';
      case 'user':
        return 'Convidado';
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
          <p className="text-muted-foreground">Gerencie permissões e roles dos usuários</p>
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
                <p className="text-xs text-muted-foreground">Usuários Padrão</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de usuários */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Usuários e Permissões</CardTitle>
              <CardDescription>
                Visualize e gerencie as permissões de todos os usuários
              </CardDescription>
            </div>
            {canEditPermissions && (
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UserCheck className="w-4 h-4 mr-2" />
                    Atribuir Permissão
                  </Button>
                </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Atribuir Permissão</DialogTitle>
                  <DialogDescription>
                    Selecione um usuário e a permissão que deseja atribuir
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Usuário</Label>
                    <Select 
                      value={selectedUser?.user_id || ''} 
                      onValueChange={(value) => {
                        const foundUser = users.find(u => u.user_id === value);
                        setSelectedUser(foundUser || null);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um usuário" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((userData) => (
                          <SelectItem key={userData.user_id} value={userData.user_id}>
                            {userData.full_name || userData.email || 'Usuário sem nome'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Permissão</Label>
                    <Select value={selectedRole} onValueChange={(value: any) => setSelectedRole(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                       <SelectContent>
                         <SelectItem value="user">Convidado</SelectItem>
                         <SelectItem value="manager">Usuário Padrão</SelectItem>
                         <SelectItem value="admin">Administrador</SelectItem>
                         <SelectItem value="master">Super Administrador</SelectItem>
                       </SelectContent>
                    </Select>
                  </div>
                  
                  <Button 
                    onClick={assignRole} 
                    className="w-full"
                    disabled={!selectedUser}
                  >
                    Atribuir Permissão
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Permissões</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((userData) => (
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
                      <div className="flex flex-wrap gap-1">
                        {userData.roles.length > 0 ? (
                          userData.roles.map((role) => (
                            <Badge 
                              key={role} 
                              variant="outline" 
                              className={`flex items-center gap-1 ${getRoleColor(role)}`}
                            >
                               {getRoleIcon(role)}
                               {getRoleDisplayName(role)}
                            </Badge>
                          ))
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">
                            Sem permissões
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                      <TableCell>
                       <div className="flex flex-wrap gap-1">
                         {canEditPermissions && (
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => openPermissionsDialog(userData)}
                             className="h-7 px-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                           >
                             <Key className="h-3 w-3 mr-1" />
                             Permissões
                           </Button>
                         )}
                         
                         {/* Botão de resetar senha - apenas para outros usuários e se pode editar */}
                         {userData.user_id !== user?.id && canEditPermissions && (
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => openResetPasswordDialog(userData)}
                             className="h-7 px-2 text-orange-500 hover:text-orange-700 hover:bg-orange-50"
                           >
                             <RotateCcw className="h-3 w-3 mr-1" />
                             Reset
                           </Button>
                         )}
                         
                         {/* Botão de excluir usuário - apenas para outros usuários e se pode editar */}
                         {userData.user_id !== user?.id && canEditPermissions && (
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => openDeleteUserDialog(userData)}
                             className="h-7 px-2 text-red-600 hover:text-red-800 hover:bg-red-50"
                           >
                             <Trash2 className="h-3 w-3 mr-1" />
                             Excluir
                           </Button>
                         )}
                         
                         {canEditPermissions && userData.roles.map((role) => (
                           <Button
                             key={role}
                             variant="ghost"
                             size="sm"
                             onClick={() => removeRole(userData.user_id, role as 'admin' | 'manager' | 'user' | 'master')}
                             className="h-7 w-7 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                             title={`Remover role ${getRoleDisplayName(role)}`}
                           >
                             <UserX className="h-3 w-3" />
                           </Button>
                         ))}
                       </div>
                     </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog para configurar permissões granulares */}
      <Dialog open={permissionsDialogOpen} onOpenChange={setPermissionsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="w-5 h-5" />
              Permissões Específicas
            </DialogTitle>
            <DialogDescription>
              Configure as permissões específicas do usuário "{selectedUser?.full_name || selectedUser?.email}"
            </DialogDescription>
          </DialogHeader>
          
          {loadingPermissions ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {SYSTEM_PERMISSIONS.map((permission) => {
                const hasPermission = userPermissions.some(up => up.permission === permission.key);
                return (
                  <div key={permission.key} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <Checkbox
                          id={permission.key}
                          checked={hasPermission}
                          disabled={!canEditPermissions}
                          onCheckedChange={(checked) => {
                            if (selectedUser && canEditPermissions) {
                              toggleUserPermission(selectedUser.user_id, permission.key, hasPermission);
                            }
                          }}
                        />
                        <div>
                          <Label htmlFor={permission.key} className="font-medium cursor-pointer">
                            {permission.label}
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            {permission.description}
                          </p>
                        </div>
                      </div>
                    </div>
                    <Badge 
                      variant={hasPermission ? "default" : "outline"}
                      className={hasPermission ? "bg-green-100 text-green-800 border-green-200" : ""}
                    >
                      {hasPermission ? "Concedida" : "Negada"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
          
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setPermissionsDialogOpen(false)}>
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog para resetar senha */}
      <Dialog open={resetPasswordDialogOpen} onOpenChange={setResetPasswordDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5" />
              Resetar Senha
            </DialogTitle>
            <DialogDescription>
              Defina uma nova senha para o usuário "{selectedUser?.full_name || selectedUser?.email}"
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">Nova Senha</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Digite a nova senha"
              />
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setResetPasswordDialogOpen(false)}>
                Cancelar
              </Button>
              <Button 
                onClick={resetUserPassword}
                disabled={!newPassword.trim()}
                variant="default"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Resetar Senha
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog para excluir usuário */}
      <Dialog open={deleteUserDialogOpen} onOpenChange={setDeleteUserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-600" />
              Excluir Usuário
            </DialogTitle>
            <DialogDescription>
              Esta ação é irreversível. Tem certeza que deseja excluir o usuário "{selectedUser?.full_name || selectedUser?.email}"?
            </DialogDescription>
          </DialogHeader>
          
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Todos os dados, permissões e configurações deste usuário serão permanentemente removidos.
            </AlertDescription>
          </Alert>
          
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setDeleteUserDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={deleteUser}
              variant="destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Excluir Usuário
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}