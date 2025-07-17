import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Trash2, Mail, Calendar, Shield, Star } from "lucide-react";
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

interface UserListCardsProps {
  users: UserWithDetails[];
  currentUserId?: string;
  canManageUsers: boolean;
  isCurrentUserCayena: boolean;
  onDataChange: () => void;
  getStatusBadge: (status: string | null) => JSX.Element;
  getRoleBadges: (roles: string[]) => JSX.Element[];
  getLevelBadge: (level: string | null) => JSX.Element;
}

export function UserListCards({ 
  users, 
  currentUserId, 
  canManageUsers, 
  isCurrentUserCayena, 
  onDataChange,
  getStatusBadge,
  getRoleBadges,
  getLevelBadge
}: UserListCardsProps) {
  const { toast } = useToast();

  return (
    <div className="lg:hidden space-y-4">
      {users.map((userData) => (
        <Card key={userData.user_id} className={userData.user_id === currentUserId ? "bg-muted/50 border-primary/20" : ""}>
          <CardContent className="p-4">
            {/* Header com Avatar e Nome */}
            <div className="flex items-start gap-3 mb-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={userData.avatar_url || ''} />
                <AvatarFallback>
                  {userData.full_name?.charAt(0) || userData.email?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-medium truncate">
                    {userData.full_name || 'Nome não informado'}
                  </h4>
                  {userData.user_id === currentUserId && (
                    <Badge variant="outline" className="text-xs">Você</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Mail className="h-3 w-3 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground truncate">{userData.email}</span>
                </div>
              </div>
            </div>

            {/* Status e Data */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {getStatusBadge(userData.user_status)}
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {new Date(userData.created_at).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>
            </div>

            {/* Roles e Nível */}
            <div className="space-y-2 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Shield className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Roles:</span>
                {getRoleBadges(userData.roles)}
              </div>
              
              <div className="flex items-center gap-2">
                <Star className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Nível:</span>
                {getLevelBadge(userData.user_level)}
                <Badge variant="outline" className="text-xs ml-auto">
                  {userData.permissions.length} permissões
                </Badge>
              </div>
            </div>

            {/* Ações */}
            <div className="flex gap-2 pt-2 border-t">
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
                    <Button variant="ghost" size="sm" className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50 ml-auto">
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
          </CardContent>
        </Card>
      ))}
    </div>
  );
}