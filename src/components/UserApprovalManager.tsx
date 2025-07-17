import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { UserApprovalCard } from './UserApprovalCard';
import { AccessRequestsManager } from './AccessRequestsManager';
import { RefreshCw, Search } from 'lucide-react';

interface PendingUser {
  user_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  user_status: string;
}

export function UserApprovalManager() {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { toast } = useToast();

  useEffect(() => {
    loadPendingUsers();
  }, []);

  const loadPendingUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_pending_users');
      
      if (error) throw error;
      
      setPendingUsers(data || []);
    } catch (error) {
      console.error('Erro ao carregar usuários pendentes:', error);
      toast({
        title: "Erro ao carregar usuários",
        description: "Não foi possível carregar os usuários pendentes",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = (userId: string) => {
    setPendingUsers(prev => prev.filter(user => user.user_id !== userId));
  };

  const handleReject = (userId: string) => {
    setPendingUsers(prev => prev.filter(user => user.user_id !== userId));
  };

  const filteredUsers = pendingUsers.filter(user => {
    const matchesSearch = user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || user.user_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Aprovação de Usuários</CardTitle>
              <CardDescription>
                Gerencie aprovações de novos usuários e solicitações de acesso
              </CardDescription>
            </div>
            <Button onClick={loadPendingUsers} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome ou email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="approved">Aprovado</SelectItem>
                <SelectItem value="rejected">Rejeitado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm || statusFilter !== 'all' 
                ? 'Nenhum usuário encontrado com os filtros aplicados' 
                : 'Nenhum usuário pendente de aprovação'}
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredUsers.map((user) => (
                <UserApprovalCard
                  key={user.user_id}
                  user={user}
                  onApprove={handleApprove}
                  onReject={handleReject}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AccessRequestsManager />
    </div>
  );
}