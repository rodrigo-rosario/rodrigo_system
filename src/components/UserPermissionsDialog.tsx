import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Settings, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Database } from "@/integrations/supabase/types";

interface UserPermissionsDialogProps {
  userId: string;
  userName: string;
}

type SystemPermission = Database["public"]["Enums"]["system_permission"];

interface UserPermission {
  permission: SystemPermission;
  hasPermission: boolean;
}

const AVAILABLE_PERMISSIONS: Array<{
  id: SystemPermission;
  label: string;
  description: string;
}> = [
  {
    id: 'maiores_valores_acesso',
    label: 'Pode visualizar Maiores Valores',
    description: 'Permite acesso ao módulo de Maiores Valores'
  },
  {
    id: 'view_gestao_pessoas',
    label: 'Pode visualizar Gestão de Pessoas',
    description: 'Permite acesso ao módulo de Gestão de Pessoas'
  }
];

export function UserPermissionsDialog({ userId, userName }: UserPermissionsDialogProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [permissions, setPermissions] = useState<UserPermission[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      loadUserPermissions();
    }
  }, [open, userId]);

  const loadUserPermissions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_permissions')
        .select('permission')
        .eq('user_id', userId);

      if (error) throw error;

      const userPermissions = data?.map(p => p.permission) || [];
      
      const permissionsList = AVAILABLE_PERMISSIONS.map(perm => ({
        permission: perm.id,
        hasPermission: userPermissions.includes(perm.id)
      }));

      setPermissions(permissionsList);
    } catch (error) {
      console.error('Erro ao carregar permissões:', error);
      toast({
        title: "Erro ao carregar permissões",
        description: "Não foi possível carregar as permissões do usuário",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePermission = async (permissionId: SystemPermission, hasPermission: boolean) => {
    setSaving(true);
    try {
      if (hasPermission) {
        // Adicionar permissão
        const { error } = await supabase
          .from('user_permissions')
          .insert({
            user_id: userId,
            permission: permissionId,
            granted_by: user?.id
          });

        if (error && error.code !== '23505') { // Ignorar erro de duplicata
          throw error;
        }
      } else {
        // Remover permissão
        const { error } = await supabase
          .from('user_permissions')
          .delete()
          .eq('user_id', userId)
          .eq('permission', permissionId);

        if (error) throw error;
      }

      // Atualizar estado local
      setPermissions(prev => 
        prev.map(p => 
          p.permission === permissionId 
            ? { ...p, hasPermission }
            : p
        )
      );

      toast({
        title: "Permissão atualizada",
        description: `Permissão ${hasPermission ? 'concedida' : 'removida'} com sucesso`
      });

    } catch (error) {
      console.error('Erro ao atualizar permissão:', error);
      toast({
        title: "Erro ao atualizar permissão",
        description: "Não foi possível atualizar a permissão",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
        >
          <Settings className="h-4 w-4 mr-1" />
          Permissões
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Permissões do Usuário</DialogTitle>
          <DialogDescription>
            Configure as permissões de acesso aos módulos para {userName}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {AVAILABLE_PERMISSIONS.map((permission) => {
              const userPermission = permissions.find(p => p.permission === permission.id);
              const hasPermission = userPermission?.hasPermission || false;

              return (
                <div key={permission.id} className="flex items-center justify-between space-x-4 p-4 border rounded-lg">
                  <div className="flex-1">
                    <Label htmlFor={permission.id} className="text-sm font-medium">
                      {permission.label}
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      {permission.description}
                    </p>
                  </div>
                  <Switch
                    id={permission.id}
                    checked={hasPermission}
                    onCheckedChange={(checked) => togglePermission(permission.id, checked)}
                    disabled={saving}
                  />
                </div>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}