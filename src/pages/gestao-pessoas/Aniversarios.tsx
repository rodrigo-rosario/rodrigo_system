import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Calendar, Cake } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format, differenceInDays, addYears, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Pessoa {
  id: string;
  nome_completo: string;
  foto_url: string | null;
  data_nascimento: string | null;
  user_id: string | null;
}

interface PessoaComAniversario extends Pessoa {
  diasParaAniversario: number;
  proximoAniversario: Date;
  idade: number;
}

export function Aniversarios() {
  const [pessoas, setPessoas] = useState<PessoaComAniversario[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchPessoas = async () => {
    try {
      const { data, error } = await supabase
        .from('pessoas')
        .select('id, nome_completo, foto_url, data_nascimento, user_id')
        .not('data_nascimento', 'is', null)
        .order('nome_completo');

      if (error) throw error;

      const pessoasComAniversario = await Promise.all(
        (data || []).map(async (pessoa) => {
          // Buscar foto do perfil se não tiver foto própria
          let fotoUrl = pessoa.foto_url;
          if (!fotoUrl && pessoa.user_id) {
            const { data: profileData } = await supabase
              .from('profiles')
              .select('avatar_url')
              .eq('user_id', pessoa.user_id)
              .single();
            
            if (profileData?.avatar_url) {
              fotoUrl = profileData.avatar_url;
            }
          }

          const hoje = new Date();
          const nascimento = new Date(pessoa.data_nascimento! + 'T00:00:00');
          
          // Próximo aniversário neste ano
          let proximoAniversario = new Date(hoje.getFullYear(), nascimento.getMonth(), nascimento.getDate());
          
          // Se já passou, próximo ano
          if (proximoAniversario < hoje) {
            proximoAniversario = addYears(proximoAniversario, 1);
          }
          
          const diasParaAniversario = isSameDay(hoje, proximoAniversario) ? 0 : differenceInDays(proximoAniversario, hoje);
          
          // Calcular idade corretamente
          let idade = hoje.getFullYear() - nascimento.getFullYear();
          const monthDiff = hoje.getMonth() - nascimento.getMonth();
          const dayDiff = hoje.getDate() - nascimento.getDate();
          
          // Se ainda não chegou no mês/dia do aniversário, subtrair 1 ano
          if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
            idade--;
          }

          return {
            ...pessoa,
            foto_url: fotoUrl,
            diasParaAniversario,
            proximoAniversario,
            idade,
          };
        })
      );

      // Ordenar por dias para aniversário
      pessoasComAniversario.sort((a, b) => a.diasParaAniversario - b.diasParaAniversario);
      
      setPessoas(pessoasComAniversario);
    } catch (error) {
      console.error('Erro ao buscar pessoas:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os aniversários.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPessoas();
  }, []);

  const getInitials = (nome: string) => {
    return nome
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const formatDiasParaAniversario = (dias: number) => {
    if (dias === 0) return 'Hoje!';
    if (dias === 1) return 'Amanhã';
    return `${dias} dias`;
  };

  const getBadgeVariant = (dias: number) => {
    if (dias === 0) return 'default';
    if (dias <= 7) return 'secondary';
    return 'outline';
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
      <div className="flex items-center gap-3">
        <Cake className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold">Aniversários</h1>
      </div>

      {pessoas.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calendar className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Nenhum aniversário encontrado</h3>
            <p className="text-muted-foreground">Adicione datas de nascimento nas fichas das pessoas.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {pessoas.map((pessoa) => (
            <Card key={pessoa.id} className={`hover:shadow-lg transition-shadow ${pessoa.diasParaAniversario === 0 ? 'border-primary bg-primary/5' : ''}`}>
              <CardContent className="p-6 text-center">
                <Avatar className="w-20 h-20 mx-auto mb-4">
                  <AvatarImage src={pessoa.foto_url || ''} alt={pessoa.nome_completo} />
                  <AvatarFallback className="text-lg">
                    {getInitials(pessoa.nome_completo)}
                  </AvatarFallback>
                </Avatar>
                
                <h3 className="font-semibold text-lg mb-2">{pessoa.nome_completo}</h3>
                
                <div className="space-y-2">
                  <Badge variant={getBadgeVariant(pessoa.diasParaAniversario)} className="mb-2">
                    {formatDiasParaAniversario(pessoa.diasParaAniversario)}
                  </Badge>
                  
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(pessoa.data_nascimento! + 'T00:00:00'), 'dd \'de\' MMMM', { locale: ptBR })}
                  </p>
                  
                  <p className="text-xs text-muted-foreground">
                    {pessoa.diasParaAniversario === 0 
                      ? `${pessoa.idade + 1} anos hoje!`
                      : `Fará ${pessoa.idade + 1} anos`
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}