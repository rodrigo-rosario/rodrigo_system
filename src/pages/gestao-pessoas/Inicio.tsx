import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, UserCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { CreatePersonDialog } from './components/CreatePersonDialog';
import { useToast } from '@/hooks/use-toast';
import { usePageRefresh } from '@/hooks/usePageRefresh';

interface Pessoa {
  id: string;
  nome_completo: string;
  cargo: string;
  foto_url: string | null;
  data_inicio_cayena: string | null;
}

export function Inicio() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  const fetchPessoas = async () => {
    try {
      const { data, error } = await supabase
        .from('pessoas')
        .select('id, nome_completo, cargo, foto_url, data_inicio_cayena')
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

  // Automaticamente refresh dados quando navegar para esta página
  usePageRefresh(fetchPessoas, []);

  const getInitials = (nome: string) => {
    return nome
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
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
        <h1 className="text-3xl font-bold">Gestão de Pessoas</h1>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Pessoa
        </Button>
      </div>

      {pessoas.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <UserCircle className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Nenhuma pessoa cadastrada</h3>
            <p className="text-muted-foreground mb-4">Comece criando o primeiro cadastro.</p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Pessoa
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {pessoas.map((pessoa) => (
            <Link key={pessoa.id} to={`/gestao-pessoas/pessoa/${pessoa.id}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <Avatar className="w-20 h-20 mx-auto mb-4">
                    <AvatarImage src={pessoa.foto_url || ''} alt={pessoa.nome_completo} />
                    <AvatarFallback className="text-lg">
                      {getInitials(pessoa.nome_completo)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <h3 className="font-semibold text-lg mb-1">{pessoa.nome_completo}</h3>
                  
                  {pessoa.cargo && (
                    <p className="text-muted-foreground mb-2">{pessoa.cargo}</p>
                  )}
                  
                  {pessoa.data_inicio_cayena && (
                    <p className="text-sm text-muted-foreground">
                      Na Cayena desde {formatDate(pessoa.data_inicio_cayena)}
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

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