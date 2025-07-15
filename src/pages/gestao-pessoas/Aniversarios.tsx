import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Cake, Gift } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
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
  preferencias_presentes: string[] | null;
  tamanho_parte_cima: string | null;
  tamanho_parte_baixo: string | null;
  numero_calcado: string | null;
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
        .select('id, nome_completo, foto_url, data_nascimento, user_id, preferencias_presentes, tamanho_parte_cima, tamanho_parte_baixo, numero_calcado')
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
          // Garantir que a data de nascimento seja tratada corretamente
          const [year, month, day] = pessoa.data_nascimento!.split('-').map(Number);
          const nascimento = new Date(year, month - 1, day);
          
          // Próximo aniversário neste ano
          let proximoAniversario = new Date(hoje.getFullYear(), month - 1, day);
          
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
              <CardContent className="p-6 text-center relative">
                {/* Botão de presentes discreto */}
                {pessoa.preferencias_presentes && pessoa.preferencias_presentes.length > 0 && (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="absolute top-2 right-2 h-8 w-8 p-0 hover:bg-primary/10"
                      >
                        <Gift className="h-4 w-4 text-primary" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-4" align="end">
                      <div className="space-y-3">
                        <h4 className="font-medium text-sm">Preferências de Presentes</h4>
                        <div className="flex flex-wrap gap-2">
                          {pessoa.preferencias_presentes.map((pref) => (
                            <span key={pref} className="bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-xs">
                              {pref}
                            </span>
                          ))}
                        </div>
                        
                        {/* Informações adicionais sobre roupas */}
                        {pessoa.preferencias_presentes.includes('Roupas') && (pessoa.tamanho_parte_cima || pessoa.tamanho_parte_baixo) && (
                          <div className="bg-muted p-2 rounded-lg">
                            <p className="text-xs font-medium mb-1">Roupas:</p>
                            {pessoa.tamanho_parte_cima && (
                              <p className="text-xs text-muted-foreground">Cima: {pessoa.tamanho_parte_cima}</p>
                            )}
                            {pessoa.tamanho_parte_baixo && (
                              <p className="text-xs text-muted-foreground">Baixo: {pessoa.tamanho_parte_baixo}</p>
                            )}
                          </div>
                        )}
                        
                        {/* Informações adicionais sobre sapatos */}
                        {pessoa.preferencias_presentes.includes('Sapato') && pessoa.numero_calcado && (
                          <div className="bg-muted p-2 rounded-lg">
                            <p className="text-xs font-medium mb-1">Calçados:</p>
                            <p className="text-xs text-muted-foreground">Número: {pessoa.numero_calcado}</p>
                          </div>
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>
                )}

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
                    {(() => {
                      const [year, month, day] = pessoa.data_nascimento!.split('-').map(Number);
                      return format(new Date(year, month - 1, day), 'dd \'de\' MMMM', { locale: ptBR });
                    })()}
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