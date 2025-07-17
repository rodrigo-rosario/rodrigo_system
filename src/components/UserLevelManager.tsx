import { useState } from 'react';
import { useUserLevel } from '@/hooks/useUserLevel';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, User, Star, Globe } from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';

type UserLevel = Database["public"]["Enums"]["user_level"];

interface UserLevelManagerProps {
  targetUserId: string;
  currentLevel?: UserLevel;
  onLevelChange?: (newLevel: UserLevel) => void;
}

export function UserLevelManager({ targetUserId, currentLevel, onLevelChange }: UserLevelManagerProps) {
  const { userLevel: currentUserLevel, permissions } = useUserLevel();
  const [selectedLevel, setSelectedLevel] = useState<UserLevel | ''>('');
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  const levelOptions = [
    { value: 'admin', label: 'Administrador', icon: Shield, color: 'bg-red-500' },
    { value: 'level_3', label: 'Nível 3 - Usuário Avançado', icon: Star, color: 'bg-purple-500' },
    { value: 'level_2', label: 'Nível 2 - Usuário Intermediário', icon: User, color: 'bg-blue-500' },
    { value: 'level_1', label: 'Nível 1 - Usuário Básico', icon: User, color: 'bg-green-500' },
    { value: 'external', label: 'Acesso Externo', icon: Globe, color: 'bg-gray-500' },
  ] as const;

  const handleUpdateLevel = async () => {
    if (!selectedLevel) return;
    
    setIsUpdating(true);
    try {
      // Primeiro, remover todos os níveis existentes do usuário
      const { error: deleteError } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', targetUserId)
        .neq('role', 'user'); // Manter a role 'user' básica

      if (deleteError) throw deleteError;

      // Adicionar o novo nível
      const { error: insertError } = await supabase
        .from('user_roles')
        .insert({
          user_id: targetUserId,
          role: 'user', // Manter role padrão
          user_level: selectedLevel,
          assigned_by: null // Será preenchido automaticamente
        });

      if (insertError) throw insertError;

      toast({
        title: "Nível atualizado",
        description: `Nível do usuário alterado para ${levelOptions.find(l => l.value === selectedLevel)?.label}`,
      });

      onLevelChange?.(selectedLevel);
      setSelectedLevel('');
    } catch (error) {
      console.error('Erro ao atualizar nível:', error);
      toast({
        title: "Erro ao atualizar nível",
        description: "Não foi possível alterar o nível do usuário",
        variant: "destructive"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Verificar se o usuário atual pode gerenciar níveis
  const canManageLevels = currentUserLevel === 'admin';

  if (!canManageLevels) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gerenciar Nível</CardTitle>
          <CardDescription>Apenas administradores podem gerenciar níveis de usuário</CardDescription>
        </CardHeader>
        <CardContent>
          <Badge variant="outline">Sem permissão</Badge>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Gerenciar Nível do Usuário</CardTitle>
        <CardDescription className="text-xs">
          Altere o nível de acesso e permissões do usuário
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {currentLevel && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium">Nível atual:</span>
            <Badge variant="secondary" className="text-xs">
              {levelOptions.find(l => l.value === currentLevel)?.label || 'Usuário'}
            </Badge>
          </div>
        )}

        <div className="space-y-1">
          <label className="text-xs font-medium">Novo nível:</label>
          <Select value={selectedLevel} onValueChange={(value) => setSelectedLevel(value as UserLevel | '')}>
            <SelectTrigger className="h-8">
              <SelectValue placeholder="Selecione..." />
            </SelectTrigger>
            <SelectContent>
              {levelOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <option.icon className="w-3 h-3" />
                    <span className="text-xs">{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <h4 className="text-xs font-medium">Descrição dos níveis:</h4>
          <div className="text-[10px] text-muted-foreground space-y-0.5">
            <p><strong>Administrador:</strong> Acesso completo a todos os módulos e funcionalidades</p>
            <p><strong>Nível 3:</strong> Acesso completo, pode aprovar usuários, mas não pode editar dados de outros</p>
            <p><strong>Nível 2:</strong> Acesso a todos os módulos, pode importar dados, sem configurações</p>
            <p><strong>Nível 1:</strong> Acesso básico, sem importações ou configurações</p>
            <p><strong>Acesso Externo:</strong> Apenas comentários e estratégias</p>
          </div>
        </div>

        <Button 
          onClick={handleUpdateLevel} 
          disabled={!selectedLevel || isUpdating}
          className="w-full h-8 text-xs"
          size="sm"
        >
          {isUpdating ? 'Atualizando...' : 'Atualizar Nível'}
        </Button>
      </CardContent>
    </Card>
  );
}