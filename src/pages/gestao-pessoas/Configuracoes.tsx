import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Trash2, Edit, UserCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { CreatePersonDialog } from './components/CreatePersonDialog';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';

interface Pessoa {
  id: string;
  nome_completo: string;
  cargo: string | null;
  data_inicio_cayena: string | null;
  data_nascimento: string | null;
  foto_url: string | null;
  saldo_ferias: number;
  created_at: string;
}

export function Configuracoes() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  const fetchPessoas = async () => {
    try {
      const { data, error } = await supabase
        .from('pessoas')
        .select('*')
        .order('nome_completo');

      if (error) throw error;
      setPessoas(data || []);
    } catch (error) {
      console.error('Erro ao buscar pessoas:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar a lista de pessoas.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPessoas();
  }, []);

  const handleDelete = async (id: string, nome: string) => {
    try {
      const { error } = await supabase
        .from('pessoas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: `${nome} foi excluído(a) com sucesso.`,
      });

      fetchPessoas();
    } catch (error) {
      console.error('Erro ao excluir pessoa:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a pessoa.",
        variant: "destructive"
      });
    }
  };

  const getInitials = (nome: string) => {
    return nome
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Não informado';
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return format(date, "dd/MMM/yyyy", { locale: ptBR });
  };

  const calculateAge = (dateString: string | null) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-').map(Number);
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    const dayDiff = today.getDate() - birthDate.getDate();
    
    // Se ainda não chegou no mês/dia do aniversário, subtrair 1 ano
    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      age--;
    }
    
    return age;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Configurações</h1>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Pessoa
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-xl">Gerenciar Pessoas</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {pessoas.length === 0 ? (
            <div className="text-center py-16">
              <UserCircle className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
              <h3 className="text-lg font-medium mb-3">Nenhuma pessoa cadastrada</h3>
              <p className="text-muted-foreground mb-6">Comece criando o primeiro cadastro.</p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nova Pessoa
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {pessoas.map((pessoa) => (
                <div key={pessoa.id} className="flex items-center justify-between p-6 border rounded-lg">
                  <div className="flex items-center gap-6 flex-1">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={pessoa.foto_url || ''} alt={pessoa.nome_completo} />
                      <AvatarFallback className="text-lg">
                        {getInitials(pessoa.nome_completo)}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 flex-1">
                      <div className="space-y-1">
                        <p className="font-semibold text-lg">{pessoa.nome_completo}</p>
                        <p className="text-sm text-muted-foreground">
                          {pessoa.cargo || 'Cargo não informado'}
                        </p>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">Na Cayena desde</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(pessoa.data_inicio_cayena)}
                        </p>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">Idade</p>
                        <p className="text-sm text-muted-foreground">
                          {pessoa.data_nascimento 
                            ? `${calculateAge(pessoa.data_nascimento)} anos`
                            : 'Não informado'
                          }
                        </p>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">Saldo de Férias</p>
                        <p className="text-sm text-muted-foreground">
                          {pessoa.saldo_ferias} dias
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Link to={`/gestao-pessoas/pessoa/${pessoa.id}`}>
                      <Button size="sm" variant="outline" className="h-9">
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                    </Link>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive" className="h-9">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Excluir
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir <strong>{pessoa.nome_completo}</strong>?
                            <br />
                            Esta ação não pode ser desfeita e todos os dados relacionados 
                            (férias, day offs, etc.) também serão removidos.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDelete(pessoa.id, pessoa.nome_completo)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <CreatePersonDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          fetchPessoas();
          setCreateDialogOpen(false);
        }}
      />
    </div>
  );
}