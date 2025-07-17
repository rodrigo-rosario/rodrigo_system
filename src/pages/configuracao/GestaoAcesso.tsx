import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from "@/hooks/usePermissions";
import { useUserLevel } from "@/hooks/useUserLevel";

import { 
  Users, 
  Settings, 
  Building2, 
  UserCheck, 
  UserX, 
  Trash2, 
  Search,
  Filter,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  Crown,
  Star,
  User as UserIcon,
  AlertTriangle
} from "lucide-react";

import { CreateUserDialog } from "@/components/CreateUserDialog";
import { UserPermissionsDialog } from "@/components/UserPermissionsDialog";
import { UserLevelManager } from "@/components/UserLevelManager";
import { UserApprovalManager } from "@/components/UserApprovalManager";
import { AccessRequestsManager } from "@/components/AccessRequestsManager";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";

interface UserWithDetails {
  user_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  user_status: string | null;
  approved_at: string | null;
  approved_by: string | null;
  roles: string[];
  user_level: string | null;
  permissions: string[];
}

interface UserStats {
  total_users: number;
  pending_users: number;
  approved_users: number;
  rejected_users: number;
  admin_count: number;
  cayena_count: number;
  external_count: number;
}

export default function GestaoAcesso() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { permissions } = usePermissions();
  const { permissions: userLevelPerms } = useUserLevel();
  
  const [users, setUsers] = useState<UserWithDetails[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    total_users: 0,
    pending_users: 0,
    approved_users: 0,
    rejected_users: 0,
    admin_count: 0,
    cayena_count: 0,
    external_count: 0
  });
  const [loadingData, setLoadingData] = useState(true);
  
  // Filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  
  // Verificar permissões
  const canManageUsers = userLevelPerms.canApproveUsers();
  const isCurrentUserCayena = user?.email?.endsWith('@cayena.com') || false;

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoadingData(true);
    try {
      // Buscar usuários com detalhes completos
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select(`
          user_id,
          full_name,
          avatar_url,
          created_at,
          user_status,
          approved_at,
          approved_by
        `);

      if (usersError) throw usersError;

      // Buscar emails dos usuários
      const { data: authData } = await supabase.auth.admin.listUsers();
      
      // Buscar roles dos usuários
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role, user_level');

      if (rolesError) throw rolesError;

      // Buscar permissões dos usuários
      const { data: permissionsData, error: permissionsError } = await supabase
        .from('user_permissions')
        .select('user_id, permission');

      if (permissionsError) throw permissionsError;

      // Combinar todos os dados
      const combinedUsers: UserWithDetails[] = (usersData || []).map(userProfile => {
        const authUser = authData?.users?.find((u: any) => u.id === userProfile.user_id);
        const userRoles = rolesData?.filter(r => r.user_id === userProfile.user_id) || [];
        const userPermissions = permissionsData?.filter(p => p.user_id === userProfile.user_id) || [];
        
        return {
          ...userProfile,
          email: authUser?.email || 'Email não encontrado',
          roles: userRoles.map(r => r.role),
          user_level: userRoles.find(r => r.user_level)?.user_level || null,
          permissions: userPermissions.map(p => p.permission)
        };
      });

      setUsers(combinedUsers);

      // Calcular estatísticas
      const stats: UserStats = {
        total_users: combinedUsers.length,
        pending_users: combinedUsers.filter(u => u.user_status === 'pending').length,
        approved_users: combinedUsers.filter(u => u.user_status === 'approved').length,
        rejected_users: combinedUsers.filter(u => u.user_status === 'rejected').length,
        admin_count: combinedUsers.filter(u => u.roles.includes('admin') || u.roles.includes('master')).length,
        cayena_count: combinedUsers.filter(u => u.roles.includes('cayena_user')).length,
        external_count: combinedUsers.filter(u => !u.roles.includes('cayena_user')).length
      };

      setUserStats(stats);

    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      toast({
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar os usuários",
        variant: "destructive"
      });
    } finally {
      setLoadingData(false);
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'approved':
        return <Badge variant="default" className="bg-green-100 text-green-800 border-green-200"><CheckCircle className="w-3 h-3 mr-1" />Aprovado</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejeitado</Badge>;
      case 'pending':
      default:
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pendente</Badge>;
    }
  };

  const getRoleBadges = (roles: string[]) => {
    return roles.map(role => {
      let variant: "default" | "secondary" | "destructive" | "outline" = "outline";
      let icon = <UserIcon className="w-3 h-3 mr-1" />;
      let text = role;

      switch (role) {
        case 'master':
          variant = "destructive";
          icon = <Crown className="w-3 h-3 mr-1" />;
          text = "Master";
          break;
        case 'admin':
          variant = "default";
          icon = <Shield className="w-3 h-3 mr-1" />;
          text = "Admin";
          break;
        case 'cayena_user':
          variant = "secondary";
          icon = <Building2 className="w-3 h-3 mr-1" />;
          text = "Cayena";
          break;
        case 'user':
          text = "Usuário";
          break;
      }

      return (
        <Badge key={role} variant={variant} className="mr-1">
          {icon}{text}
        </Badge>
      );
    });
  };

  const getLevelBadge = (level: string | null) => {
    if (!level) return <Badge variant="outline">Sem nível</Badge>;
    
    let text = level;
    let variant: "default" | "secondary" | "destructive" | "outline" = "outline";
    
    switch (level) {
      case 'level_3':
        text = "Nível 3";
        variant = "default";
        break;
      case 'level_2':
        text = "Nível 2";
        variant = "secondary";
        break;
      case 'level_1':
        text = "Nível 1";
        variant = "outline";
        break;
      case 'external':
        text = "Externo";
        variant = "outline";
        break;
    }

    return <Badge variant={variant}>{text}</Badge>;
  };

  // Filtrar usuários
  const filteredUsers = users.filter(userData => {
    const matchesSearch = !searchTerm || 
      userData.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      userData.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || userData.user_status === statusFilter;
    const matchesRole = roleFilter === "all" || userData.roles.includes(roleFilter);
    const matchesLevel = levelFilter === "all" || userData.user_level === levelFilter;

    return matchesSearch && matchesStatus && matchesRole && matchesLevel;
  });

  if (loadingData) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Gestão de Usuários</h1>
            <p className="text-muted-foreground">Sistema completo de aprovação, níveis e permissões</p>
          </div>
        </div>
        {canManageUsers && <CreateUserDialog onUserCreated={fetchData} />}
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xl font-bold">{userStats.total_users}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-500" />
              <div>
                <p className="text-xl font-bold">{userStats.pending_users}</p>
                <p className="text-xs text-muted-foreground">Pendentes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-xl font-bold">{userStats.approved_users}</p>
                <p className="text-xs text-muted-foreground">Aprovados</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-xl font-bold">{userStats.rejected_users}</p>
                <p className="text-xs text-muted-foreground">Rejeitados</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-xl font-bold">{userStats.admin_count}</p>
                <p className="text-xs text-muted-foreground">Admins</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-xl font-bold">{userStats.cayena_count}</p>
                <p className="text-xs text-muted-foreground">Cayena</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <UserIcon className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-xl font-bold">{userStats.external_count}</p>
                <p className="text-xs text-muted-foreground">Externos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs principais */}
      <Tabs defaultValue="users" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users">Usuários</TabsTrigger>
          <TabsTrigger value="approvals">Aprovações</TabsTrigger>
          <TabsTrigger value="requests">Solicitações</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          {/* Filtros */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filtros
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Buscar por nome ou email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos Status</SelectItem>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="approved">Aprovado</SelectItem>
                    <SelectItem value="rejected">Rejeitado</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas Roles</SelectItem>
                    <SelectItem value="master">Master</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="cayena_user">Cayena</SelectItem>
                    <SelectItem value="user">Usuário</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={levelFilter} onValueChange={setLevelFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Nível" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos Níveis</SelectItem>
                    <SelectItem value="level_3">Nível 3</SelectItem>
                    <SelectItem value="level_2">Nível 2</SelectItem>
                    <SelectItem value="level_1">Nível 1</SelectItem>
                    <SelectItem value="external">Externo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Tabela de usuários */}
          <Card>
            <CardHeader>
              <CardTitle>Lista de Usuários ({filteredUsers.length})</CardTitle>
              <CardDescription>
                Gestão completa de usuários, status, níveis e permissões
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuário</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Roles</TableHead>
                      <TableHead>Nível</TableHead>
                      <TableHead>Permissões</TableHead>
                      <TableHead>Data Criação</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((userData) => (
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
                                  <Badge variant="outline" className="ml-2 text-xs">Você</Badge>
                                )}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <span className="text-muted-foreground">{userData.email}</span>
                        </TableCell>
                        
                        <TableCell>
                          {getStatusBadge(userData.user_status)}
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {getRoleBadges(userData.roles)}
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          {getLevelBadge(userData.user_level)}
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {userData.permissions.length} permissões
                            </Badge>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <span className="text-muted-foreground text-sm">
                            {new Date(userData.created_at).toLocaleDateString('pt-BR')}
                          </span>
                        </TableCell>
                        
                        <TableCell>
                          <div className="flex gap-1">
                            <UserPermissionsDialog 
                              userId={userData.user_id} 
                              userName={userData.full_name || userData.email} 
                            />
                            
                            {canManageUsers && (
                              <UserLevelManager 
                                targetUserId={userData.user_id}
                                currentLevel={userData.user_level as any}
                                onLevelChange={fetchData}
                              />
                            )}
                            
                            {userData.user_id !== user?.id && isCurrentUserCayena && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Tem certeza que deseja excluir o usuário "{userData.full_name || userData.email}"? 
                                      Esta ação não pode ser desfeita.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction 
                                      onClick={() => {
                                        // deleteUser(userData.user_id, userData.full_name || userData.email);
                                        toast({ title: "Funcionalidade em desenvolvimento" });
                                      }}
                                      className="bg-red-600 hover:bg-red-700"
                                    >
                                      Excluir
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approvals">
          <UserApprovalManager />
        </TabsContent>

        <TabsContent value="requests">
          <AccessRequestsManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}