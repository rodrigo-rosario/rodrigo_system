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
  User,
  Globe,
  AlertTriangle
} from "lucide-react";

import { CreateUserDialog } from "@/components/CreateUserDialog";
import { UserPermissionsDialog } from "@/components/UserPermissionsDialog";
import { UserLevelManager } from "@/components/UserLevelManager";
import { UserApprovalManager } from "@/components/UserApprovalManager";
import { AccessRequestsManager } from "@/components/AccessRequestsManager";
import { UserListTable } from "@/components/UserListTable";
import { UserListCards } from "@/components/UserListCards";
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
  
  // Estados para permissões
  const [canManageUsers, setCanManageUsers] = useState(false);
  const [isCurrentUserCayena, setIsCurrentUserCayena] = useState(false);

  // Verificar permissões de forma assíncrona
  useEffect(() => {
    const checkPermissions = async () => {
      if (user && userLevelPerms) {
        const canApprove = await userLevelPerms.canApproveUsers();
        setCanManageUsers(canApprove);
        setIsCurrentUserCayena(user.email?.endsWith('@cayena.com') || false);
      }
    };
    
    checkPermissions();
  }, [user, userLevelPerms]);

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
    if (!level) {
      return (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium bg-gradient-to-r from-gray-500/10 to-gray-600/10 text-gray-700 border-gray-200/50">
          <User className="w-2.5 h-2.5" />
          <span>-</span>
        </div>
      );
    }
    
    const getLevelConfig = () => {
      switch (level) {
        case 'admin':
          return {
            icon: <Crown className="w-2.5 h-2.5" />,
            label: "Admin",
            className: "bg-gradient-to-r from-red-500/10 to-red-600/10 text-red-700 border-red-200/50"
          };
        case 'level_3':
          return {
            icon: <Star className="w-2.5 h-2.5" />,
            label: "L3",
            className: "bg-gradient-to-r from-blue-500/10 to-blue-600/10 text-blue-700 border-blue-200/50"
          };
        case 'level_2':
          return {
            icon: <Shield className="w-2.5 h-2.5" />,
            label: "L2",
            className: "bg-gradient-to-r from-green-500/10 to-green-600/10 text-green-700 border-green-200/50"
          };
        case 'level_1':
          return {
            icon: <User className="w-2.5 h-2.5" />,
            label: "L1",
            className: "bg-gradient-to-r from-slate-500/10 to-slate-600/10 text-slate-700 border-slate-200/50"
          };
        case 'external':
          return {
            icon: <Globe className="w-2.5 h-2.5" />,
            label: "Ext",
            className: "bg-gradient-to-r from-orange-500/10 to-orange-600/10 text-orange-700 border-orange-200/50"
          };
        default:
          return {
            icon: <User className="w-2.5 h-2.5" />,
            label: "User",
            className: "bg-gradient-to-r from-gray-500/10 to-gray-600/10 text-gray-700 border-gray-200/50"
          };
      }
    };

    const config = getLevelConfig();
    
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${config.className}`}>
        {config.icon}
        <span>{config.label}</span>
      </div>
    );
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
              {/* Lista de usuários responsiva */}
              <UserListTable 
                users={filteredUsers}
                currentUserId={user?.id}
                canManageUsers={canManageUsers}
                isCurrentUserCayena={isCurrentUserCayena}
                onDataChange={fetchData}
                getStatusBadge={getStatusBadge}
                getRoleBadges={getRoleBadges}
                getLevelBadge={getLevelBadge}
              />
              
              <UserListCards 
                users={filteredUsers}
                currentUserId={user?.id}
                canManageUsers={canManageUsers}
                isCurrentUserCayena={isCurrentUserCayena}
                onDataChange={fetchData}
                getStatusBadge={getStatusBadge}
                getRoleBadges={getRoleBadges}
                getLevelBadge={getLevelBadge}
              />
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