import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CheckCircle, XCircle, Clock, User } from 'lucide-react';

interface PendingUser {
  user_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  user_status: string;
}

interface UserApprovalCardProps {
  user: PendingUser;
  onApprove: (userId: string) => void;
  onReject: (userId: string) => void;
}

export function UserApprovalCard({ user, onApprove, onReject }: UserApprovalCardProps) {
  const [approveLoading, setApproveLoading] = useState(false);
  const [rejectLoading, setRejectLoading] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<string>('level_1');
  const [rejectionReason, setRejectionReason] = useState('');
  const { toast } = useToast();

  const handleApprove = async () => {
    setApproveLoading(true);
    try {
      const { error } = await supabase.rpc('approve_user', {
        _user_id: user.user_id,
        _level: selectedLevel
      });

      if (error) throw error;

      toast({
        title: "Usuário aprovado",
        description: `${user.full_name || user.email} foi aprovado com sucesso`,
      });

      onApprove(user.user_id);
    } catch (error) {
      console.error('Erro ao aprovar usuário:', error);
      toast({
        title: "Erro ao aprovar usuário",
        description: "Não foi possível aprovar o usuário",
        variant: "destructive"
      });
    } finally {
      setApproveLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast({
        title: "Motivo obrigatório",
        description: "Por favor, informe o motivo da rejeição",
        variant: "destructive"
      });
      return;
    }

    setRejectLoading(true);
    try {
      const { error } = await supabase.rpc('reject_user', {
        _user_id: user.user_id,
        _reason: rejectionReason
      });

      if (error) throw error;

      toast({
        title: "Usuário rejeitado",
        description: `${user.full_name || user.email} foi rejeitado`,
        variant: "destructive"
      });

      onReject(user.user_id);
    } catch (error) {
      console.error('Erro ao rejeitar usuário:', error);
      toast({
        title: "Erro ao rejeitar usuário",
        description: "Não foi possível rejeitar o usuário",
        variant: "destructive"
      });
    } finally {
      setRejectLoading(false);
    }
  };

  const getStatusBadge = () => {
    switch (user.user_status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pendente</Badge>;
      case 'approved':
        return <Badge variant="default"><CheckCircle className="w-3 h-3 mr-1" />Aprovado</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejeitado</Badge>;
      default:
        return <Badge variant="outline">{user.user_status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.avatar_url || ''} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                <User className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">{user.full_name || 'Sem nome'}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </div>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      
      {user.user_status === 'pending' && (
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">
            Cadastrado em: {new Date(user.created_at).toLocaleDateString('pt-BR')}
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Nível de acesso inicial:</label>
            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="level_1">Nível 1 - Usuário Básico</SelectItem>
                <SelectItem value="level_2">Nível 2 - Usuário Intermediário</SelectItem>
                <SelectItem value="level_3">Nível 3 - Usuário Avançado</SelectItem>
                <SelectItem value="external">Acesso Externo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={handleApprove} 
              disabled={approveLoading}
              className="flex-1"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              {approveLoading ? 'Aprovando...' : 'Aprovar'}
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="flex-1">
                  <XCircle className="w-4 h-4 mr-2" />
                  Rejeitar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Rejeitar Usuário</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza que deseja rejeitar o acesso de {user.full_name || user.email}?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Motivo da rejeição:</label>
                  <Textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Informe o motivo da rejeição..."
                    className="min-h-[100px]"
                  />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleReject}
                    disabled={rejectLoading || !rejectionReason.trim()}
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    {rejectLoading ? 'Rejeitando...' : 'Rejeitar'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      )}
    </Card>
  );
}