import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import { UserPermissionsDialog } from "@/components/UserPermissionsDialog";
import { UserLevelManager } from "@/components/UserLevelManager";
import { useToast } from "@/hooks/use-toast";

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

interface UserListTableProps {
  users: UserWithDetails[];
  currentUserId?: string;
  canManageUsers: boolean;
  isCurrentUserCayena: boolean;
  onDataChange: () => void;
  getStatusBadge: (status: string | null) => JSX.Element;
  getRoleBadges: (roles: string[]) => JSX.Element[];
  getLevelBadge: (level: string | null) => JSX.Element;
}

export function UserListTable({ 
  users, 
  currentUserId, 
  canManageUsers, 
  isCurrentUserCayena, 
  onDataChange,
  getStatusBadge,
  getRoleBadges,
  getLevelBadge
}: UserListTableProps) {
  const { toast } = useToast();

  return (
    <div className="hidden lg:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[250px]">Usuário</TableHead>
            <TableHead className="w-[200px]">Status</TableHead>
            <TableHead className="w-[150px]">Roles</TableHead>
            <TableHead className="w-[120px]">Nível</TableHead>
            <TableHead className="w-[100px]">Permissões</TableHead>
            <TableHead className="w-[120px]">Criado em</TableHead>
            <TableHead className="w-[200px]">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((userData) => (
            <TableRow key={userData.user_id} className={userData.user_id === currentUserId ? "bg-muted/50" : ""}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={userData.avatar_url || ''} />
                    <AvatarFallback>
                      {userData.full_name?.charAt(0) || userData.email?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">
                      {userData.full_name || 'Nome não informado'}
                      {userData.user_id === currentUserId && (
                        <Badge variant="outline" className="ml-2 text-xs">Você</Badge>
                      )}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">{userData.email}</p>
                  </div>
                </div>
              </TableCell>
              
              <TableCell>
                {getStatusBadge(userData.user_status)}
              </TableCell>
              
              <TableCell>
                <div className="flex flex-wrap gap-1 max-w-[140px]">
                  {getRoleBadges(userData.roles)}
                </div>
              </TableCell>
              
              <TableCell>
                {getLevelBadge(userData.user_level)}
              </TableCell>
              
              <TableCell>
                <Badge variant="outline" className="text-xs">
                  {userData.permissions.length}
                </Badge>
              </TableCell>
              
              <TableCell>
                <span className="text-muted-foreground text-sm">
                  {new Date(userData.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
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
                      onLevelChange={onDataChange}
                    />
                  )}
                  
                  {userData.user_id !== currentUserId && isCurrentUserCayena && (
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
  );
}