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
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Users, Shield, UserCheck, UserX, Crown, Settings, AlertTriangle } from "lucide-react";

interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'manager' | 'user';
  assigned_by: string | null;
  assigned_at: string;
}

interface UserProfile {
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface UserWithRoles {
  id: string;
  email: string;
  profile: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
  roles: ('admin' | 'manager' | 'user')[];
}

export default function GestaoAcesso() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null);
  const [selectedRole, setSelectedRole] = useState<'admin' | 'manager' | 'user'>('user');
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      checkAdminStatus();
      fetchData();
    }
  }, [user]);

  const checkAdminStatus = async () => {
    if (!user) return;

    try {
      const { data } = await supabase.rpc('current_user_has_role', { _role: 'admin' });
      setIsAdmin(data || false);
    } catch (error) {
      console.error('Erro ao verificar status de admin:', error);
      setIsAdmin(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Buscar todos os perfis com seus dados de auth
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          user_id,
          full_name,
          avatar_url
        `);

      if (profilesError) throw profilesError;

      // Buscar todas as roles de usuário
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select(`
          id,
          user_id,
          role,
          assigned_by,
          assigned_at
        `);

      if (rolesError) throw rolesError;

      setUserRoles(rolesData || []);

      // Buscar dados de email dos usuários da tabela auth (usando RPC se necessário)
      // Como não podemos acessar auth.users diretamente, vamos usar os dados que temos
      const usersMap = new Map<string, UserWithRoles>();

      // Adicionar usuários dos perfis
      profilesData?.forEach(profile => {
        if (!usersMap.has(profile.user_id)) {
          usersMap.set(profile.user_id, {
            id: profile.user_id,
            email: '', // Será preenchido depois
            profile: {
              full_name: profile.full_name,
              avatar_url: profile.avatar_url
            },
            roles: []
          });
        }
      });

      // Adicionar roles aos usuários
      rolesData?.forEach(userRole => {
        const userData = usersMap.get(userRole.user_id);
        if (userData && !userData.roles.includes(userRole.role)) {
          userData.roles.push(userRole.role);
        }
      });

      setUsers(Array.from(usersMap.values()));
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
    if (!selectedUser || !isAdmin) return;

    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: selectedUser.id,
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

  const removeRole = async (userId: string, role: 'admin' | 'manager' | 'user') => {
    if (!isAdmin) return;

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

  const getRoleColor = (role: string) => {
    switch (role) {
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
      case 'admin':
        return <Crown className="w-3 h-3" />;
      case 'manager':
        return <Shield className="w-3 h-3" />;
      case 'user':
        return <UserCheck className="w-3 h-3" />;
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{users.length}</p>
                <p className="text-xs text-muted-foreground">Total de Usuários</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Crown className="h-8 w-8 text-red-500" />
              <div>
                <p className="text-2xl font-bold">
                  {users.filter(u => u.roles.includes('admin')).length}
                </p>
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
                <p className="text-2xl font-bold">
                  {users.filter(u => u.roles.includes('manager')).length}
                </p>
                <p className="text-xs text-muted-foreground">Gerentes</p>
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
                      value={selectedUser?.id || ''} 
                      onValueChange={(value) => {
                        const user = users.find(u => u.id === value);
                        setSelectedUser(user || null);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um usuário" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.profile?.full_name || user.email || 'Usuário sem nome'}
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
                        <SelectItem value="user">Usuário</SelectItem>
                        <SelectItem value="manager">Gerente</SelectItem>
                        <SelectItem value="admin">Administrador</SelectItem>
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
                  <TableRow key={userData.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={userData.profile?.avatar_url || ''} />
                          <AvatarFallback>
                            {userData.profile?.full_name?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">
                            {userData.profile?.full_name || 'Nome não informado'}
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
                              {role}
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
                      <div className="flex gap-1">
                        {userData.roles.map((role) => (
                          <Button
                            key={role}
                            variant="ghost"
                            size="sm"
                            onClick={() => removeRole(userData.id, role)}
                            className="h-7 w-7 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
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
    </div>
  );
}