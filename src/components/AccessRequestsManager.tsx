import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { CheckCircle, XCircle, Clock, MessageSquare, Eye } from 'lucide-react';

interface AccessRequest {
  id: string;
  user_id: string;
  requested_permission: string;
  requested_level: string | null;
  reason: string | null;
  status: string;
  requested_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_notes: string | null;
  user_email?: string;
  user_name?: string;
}

export function AccessRequestsManager() {
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('access_requests')
        .select('*')
        .order('requested_at', { ascending: false });

      if (error) throw error;

      // Buscar dados dos usuários via profiles
      const userIds = data?.map(req => req.user_id) || [];
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);
      
      if (profilesError) throw profilesError;

      // Buscar emails dos usuários
      const { data: userData, error: userError } = await supabase.auth.admin.listUsers();
      
      if (userError) {
        console.warn('Não foi possível buscar emails dos usuários:', userError);
      }

      const requestsWithUserData = (data || []).map(req => {
        const profile = profilesData?.find(p => p.user_id === req.user_id);
        
        // Handle the auth user data more safely
        let userEmail = 'Email não encontrado';
        if (userData?.users && Array.isArray(userData.users)) {
          const authUser = userData.users.find((u: any) => u && typeof u === 'object' && 'id' in u && u.id === req.user_id);
          if (authUser && 'email' in authUser && authUser.email) {
            userEmail = authUser.email as string;
          }
        }
        
        return {
          ...req,
          user_email: userEmail,
          user_name: profile?.full_name || 'Nome não informado'
        };
      });

      setRequests(requestsWithUserData);
    } catch (error) {
      console.error('Erro ao carregar solicitações:', error);
      toast({
        title: "Erro ao carregar solicitações",
        description: "Não foi possível carregar as solicitações de acesso",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    setProcessingId(requestId);
    try {
      const { error } = await supabase
        .from('access_requests')
        .update({
          status: 'approved',
          reviewed_by: user?.id,
          reviewed_at: new Date().toISOString(),
          review_notes: reviewNotes
        })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Solicitação aprovada",
        description: "A solicitação de acesso foi aprovada com sucesso",
      });

      loadRequests();
      setSelectedRequest(null);
      setReviewNotes('');
    } catch (error) {
      console.error('Erro ao aprovar solicitação:', error);
      toast({
        title: "Erro ao aprovar solicitação",
        description: "Não foi possível aprovar a solicitação",
        variant: "destructive"
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (requestId: string) => {
    if (!reviewNotes.trim()) {
      toast({
        title: "Motivo obrigatório",
        description: "Por favor, informe o motivo da rejeição",
        variant: "destructive"
      });
      return;
    }

    setProcessingId(requestId);
    try {
      const { error } = await supabase
        .from('access_requests')
        .update({
          status: 'rejected',
          reviewed_by: user?.id,
          reviewed_at: new Date().toISOString(),
          review_notes: reviewNotes
        })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Solicitação rejeitada",
        description: "A solicitação de acesso foi rejeitada",
        variant: "destructive"
      });

      loadRequests();
      setSelectedRequest(null);
      setReviewNotes('');
    } catch (error) {
      console.error('Erro ao rejeitar solicitação:', error);
      toast({
        title: "Erro ao rejeitar solicitação",
        description: "Não foi possível rejeitar a solicitação",
        variant: "destructive"
      });
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pendente</Badge>;
      case 'approved':
        return <Badge variant="default"><CheckCircle className="w-3 h-3 mr-1" />Aprovada</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejeitada</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPermissionLabel = (permission: string) => {
    const labels: { [key: string]: string } = {
      'maiores_valores_acesso': 'Maiores Valores',
      'view_gestao_pessoas': 'Gestão de Pessoas',
      'import_data': 'Importar Dados',
      'access_settings': 'Configurações',
      'approve_users': 'Aprovar Usuários'
    };
    return labels[permission] || permission;
  };

  const getLevelLabel = (level: string | null) => {
    if (!level) return 'Não especificado';
    
    const labels: { [key: string]: string } = {
      'level_1': 'Nível 1 - Usuário Básico',
      'level_2': 'Nível 2 - Usuário Intermediário',
      'level_3': 'Nível 3 - Usuário Avançado',
      'external': 'Acesso Externo'
    };
    return labels[level] || level;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Solicitações de Acesso</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Solicitações de Acesso</CardTitle>
        <CardDescription>
          Gerencie solicitações de acesso dos usuários
        </CardDescription>
      </CardHeader>
      <CardContent>
        {requests.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Nenhuma solicitação de acesso encontrada
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Permissão</TableHead>
                <TableHead>Nível</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{request.user_name}</div>
                      <div className="text-sm text-muted-foreground">{request.user_email}</div>
                    </div>
                  </TableCell>
                  <TableCell>{getPermissionLabel(request.requested_permission)}</TableCell>
                  <TableCell>{getLevelLabel(request.requested_level)}</TableCell>
                  <TableCell>{getStatusBadge(request.status)}</TableCell>
                  <TableCell>
                    {new Date(request.requested_at).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            Ver
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-md">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Detalhes da Solicitação</AlertDialogTitle>
                            <AlertDialogDescription>
                              <div className="space-y-2 text-left">
                                <p><strong>Usuário:</strong> {request.user_name}</p>
                                <p><strong>Email:</strong> {request.user_email}</p>
                                <p><strong>Permissão:</strong> {getPermissionLabel(request.requested_permission)}</p>
                                <p><strong>Nível:</strong> {getLevelLabel(request.requested_level)}</p>
                                <p><strong>Status:</strong> {request.status}</p>
                                <p><strong>Justificativa:</strong></p>
                                <p className="text-sm bg-muted p-2 rounded">{request.reason || 'Não informada'}</p>
                              </div>
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Fechar</AlertDialogCancel>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      
                      {request.status === 'pending' && (
                        <>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="default" 
                                size="sm"
                                onClick={() => setSelectedRequest(request)}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Aprovar
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Aprovar Solicitação</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Aprovar solicitação de acesso de {request.user_name}?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="space-y-2">
                                <label className="text-sm font-medium">Observações (opcional):</label>
                                <Textarea
                                  value={reviewNotes}
                                  onChange={(e) => setReviewNotes(e.target.value)}
                                  placeholder="Adicione observações sobre a aprovação..."
                                />
                              </div>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleApprove(request.id)}
                                  disabled={processingId === request.id}
                                >
                                  {processingId === request.id ? 'Processando...' : 'Aprovar'}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => setSelectedRequest(request)}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Rejeitar
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Rejeitar Solicitação</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Rejeitar solicitação de acesso de {request.user_name}?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="space-y-2">
                                <label className="text-sm font-medium">Motivo da rejeição:</label>
                                <Textarea
                                  value={reviewNotes}
                                  onChange={(e) => setReviewNotes(e.target.value)}
                                  placeholder="Informe o motivo da rejeição..."
                                  className="min-h-[100px]"
                                />
                              </div>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleReject(request.id)}
                                  disabled={processingId === request.id || !reviewNotes.trim()}
                                  className="bg-destructive hover:bg-destructive/90"
                                >
                                  {processingId === request.id ? 'Processando...' : 'Rejeitar'}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}