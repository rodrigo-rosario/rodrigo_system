import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

import { Users, Settings, Building2, UserCheck, UserX, Trash2 } from "lucide-react";
import { CreateUserDialog } from "@/components/CreateUserDialog";
import { UserPermissionsDialog } from "@/components/UserPermissionsDialog";
import { UserLevelManager } from "@/components/UserLevelManager";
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

export default function GestaoAcesso() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({ total_users: 0, admin_count: 0, manager_count: 0, user_count: 0, master_count: 0 });
  const [loadingData, setLoadingData] = useState(true);
  
  // Verificar se o usuário atual é da Cayena
  const isCurrentUserCayena = user?.email?.endsWith('@cayena.com') || false;

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoadingData(true);
    try {
      // Buscar usuários
      const { data: usersData, error: usersError } = await supabase
        .rpc('get_all_users_with_roles');

      if (usersError) throw usersError;

      // Buscar estatísticas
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
        description: "Não foi possível carregar os usuários",
        variant: "destructive"
      });
    } finally {
      setLoadingData(false);
    }
  };

  const makeUserCayena = async (userId: string) => {
    try {
      // Atualizar a interface IMEDIATAMENTE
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
    try {
      // Atualizar a interface IMEDIATAMENTE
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

  const deleteUser = async (userId: string, userName: string) => {
    try {
      const { error } = await supabase.rpc('admin_delete_user', {
        target_user_id: userId
      });

      if (error) throw error;

      // Remover da interface
      setUsers(prevUsers => prevUsers.filter(user => user.user_id !== userId));
      
      toast({
        title: "Usuário excluído",
        description: `${userName} foi excluído do sistema`
      });
      
      // Atualizar dados
      fetchData();
      
    } catch (error) {
      console.error('Erro ao excluir usuário:', error);
      toast({
        title: "Erro ao excluir usuário",
        description: "Não foi possível excluir o usuário",
        variant: "destructive"
      });
    }
  };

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
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Gestão de Usuários</h1>
            <p className="text-muted-foreground">Controle de quantidade de usuários - Todos possuem acesso global</p>
          </div>
        </div>
        <CreateUserDialog onUserCreated={fetchData} />
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <Settings className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{users.filter(u => u.roles.includes('cayena_user')).length}</p>
                <p className="text-xs text-muted-foreground">Usuários Cayena</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de usuários */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle>Lista de Usuários</CardTitle>
          <CardDescription>
            Todos os usuários possuem acesso global ao sistema. Gestão serve apenas para controle de quantidade.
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
                  <TableHead>Data de Criação</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((userData) => {
                  const isUserCayena = userData.roles.includes('cayena_user');
                  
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
                          variant={isUserCayena ? "default" : "outline"}
                          className={isUserCayena ? "bg-blue-100 text-blue-800 border-blue-200" : ""}
                        >
                          <Settings className="w-3 h-3 mr-1" />
                          {isUserCayena ? "Usuário Cayena" : "Usuário Externo"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-muted-foreground">
                          {new Date(userData.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </TableCell>
                        <TableCell>
                         <div className="flex gap-2">
                           <UserPermissionsDialog 
                             userId={userData.user_id} 
                             userName={userData.full_name || userData.email || 'Usuário'} 
                           />
                           
                           {!userData.roles.includes('cayena_user') ? (
                             <Button
                               variant="ghost"
                               size="sm"
                               onClick={() => makeUserCayena(userData.user_id)}
                               className="h-8 px-3 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                             >
                               <Building2 className="h-4 w-4 mr-1" />
                               Tornar Cayena
                             </Button>
                           ) : (
                             <Button
                               variant="ghost"
                               size="sm"
                               onClick={() => removeUserCayena(userData.user_id)}
                               className="h-8 px-3 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                             >
                               <UserX className="h-4 w-4 mr-1" />
                               Tornar Externo
                             </Button>
                           )}
                           
                           {userData.user_id !== user?.id && isCurrentUserCayena && (
                             <AlertDialog>
                               <AlertDialogTrigger asChild>
                                 <Button
                                   variant="ghost"
                                   size="sm"
                                   className="h-8 px-3 text-red-600 hover:text-red-700 hover:bg-red-50"
                                 >
                                   <Trash2 className="h-4 w-4 mr-1" />
                                   Excluir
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
                                     onClick={() => deleteUser(userData.user_id, userData.full_name || userData.email)}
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