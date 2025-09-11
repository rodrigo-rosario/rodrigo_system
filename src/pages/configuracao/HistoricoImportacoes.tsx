import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Trash2, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ImportacaoHistorico {
  id: string;
  data_importacao: string;
  nome_arquivo: string;
  operador: string;
  status: string;
  registros: any;
  observacao_estorno?: string;
}

export default function HistoricoImportacoes() {
  const { user } = useAuth();
  const { refreshAllData } = useData();
  const { toast } = useToast();
  const [importacoes, setImportacoes] = useState<ImportacaoHistorico[]>([]);
  const [loading, setLoading] = useState(true);
  const [estornandoId, setEstornandoId] = useState<string | null>(null);
  const [motivoEstorno, setMotivoEstorno] = useState("");
  const [mostrarConfirmacaoLimpeza, setMostrarConfirmacaoLimpeza] = useState(false);
  const [senha, setSenha] = useState("");
  const [limpandoBase, setLimpandoBase] = useState(false);

  useEffect(() => {
    carregarImportacoes();
  }, []);

  const carregarImportacoes = async () => {
    try {
      const { data, error } = await supabase
        .from('banco_importacoes')
        .select('*')
        .order('data_importacao', { ascending: false });

      if (error) throw error;
      setImportacoes(data || []);
    } catch (error) {
      console.error('Erro ao carregar importações:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar histórico de importações.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const estornarImportacao = async (id: string) => {
    setEstornandoId(id);
    try {
      console.log('Estornando importação:', id);
      
      // Primeiro, buscar os dados da importação para saber qual data de importação remover
      const { data: importacao, error: fetchError } = await supabase
        .from('banco_importacoes')
        .select('data_importacao')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      const dataImportacao = importacao.data_importacao;
      console.log('Data da importação a ser estornada:', dataImportacao);

      // Limpar dados relacionados à essa importação específica
      console.log('🧹 Limpando dados da importação...');
      
      // ESTORNO MELHORADO: Usar range de tempo para capturar todos os dados da importação
      const dataInicio = new Date(dataImportacao);
      const dataFim = new Date(dataImportacao);
      dataFim.setMinutes(dataFim.getMinutes() + 5); // 5 minutos de margem
      
      console.log('📅 Range de datas para estorno:', {
        inicio: dataInicio.toISOString(),
        fim: dataFim.toISOString()
      });

      // 1. Contar quantos registros serão removidos
      const { count: countImported } = await supabase
        .from('imported_data_records')
        .select('*', { count: 'exact', head: true })
        .gte('imported_at', dataInicio.toISOString())
        .lte('imported_at', dataFim.toISOString());

      const { count: countMessages } = await supabase
        .from('messages_sent_records')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', dataInicio.toISOString())
        .lte('created_at', dataFim.toISOString());

      console.log(`📊 Registros que serão removidos: ${countImported || 0} dados importados, ${countMessages || 0} mensagens`);

      // 2. Remover dados importados deste período
      const { error: deleteImportedError, count: deletedImported } = await supabase
        .from('imported_data_records')
        .delete({ count: 'exact' })
        .gte('imported_at', dataInicio.toISOString())
        .lte('imported_at', dataFim.toISOString());

      if (deleteImportedError) {
        console.error('Erro ao remover dados importados:', deleteImportedError);
        throw deleteImportedError;
      }

      console.log(`✅ Removidos ${deletedImported || 0} registros de dados importados`);

      // 3. Remover mensagens enviadas deste período
      const { error: deleteMessagesError, count: deletedMessages } = await supabase
        .from('messages_sent_records')
        .delete({ count: 'exact' })
        .gte('created_at', dataInicio.toISOString())
        .lte('created_at', dataFim.toISOString());

      if (deleteMessagesError) {
        console.error('Erro ao remover mensagens:', deleteMessagesError);
        // Não falhar se não encontrar mensagens para remover
      } else {
        console.log(`✅ Removidas ${deletedMessages || 0} mensagens enviadas`);
      }

      // 4. Atualizar o status da importação para estornado
      const { error: updateError } = await supabase
        .from('banco_importacoes')
        .update({
          status: 'Estornado',
          observacao_estorno: motivoEstorno || `Estornado automaticamente. Removidos: ${deletedImported || 0} dados, ${deletedMessages || 0} mensagens`
        })
        .eq('id', id);

      if (updateError) throw updateError;

      console.log('✅ Estorno concluído com sucesso');

      toast({
        title: "Sucesso",
        description: `Importação estornada e dados removidos com sucesso. Removidos: ${deletedImported || 0} dados importados e ${deletedMessages || 0} mensagens.`,
      });

      setEstornandoId(null);
      setMotivoEstorno("");
      carregarImportacoes();
      
      // 5. FORÇAR RECARREGAMENTO COMPLETO DOS DADOS
      console.log('🔄 Forçando recarregamento completo dos dados...');
      await refreshAllData();
    } catch (error) {
      console.error('Erro ao estornar importação:', error);
      toast({
        title: "Erro",
        description: "Erro ao estornar importação.",
        variant: "destructive",
      });
      setEstornandoId(null);
    }
  };

  const limparTodaBase = async () => {
    if (senha !== "231518") {
      toast({
        title: "Erro",
        description: "Senha incorreta.",
        variant: "destructive",
      });
      return;
    }

    setLimpandoBase(true);
    try {
      console.log('🧹 Limpando dados importados por arquivos...');
      
      // Remover todos os dados importados por arquivos e derivados
      const { error: deleteImportedError } = await supabase
        .from('imported_data_records')
        .delete()
        .gte('created_at', '1900-01-01'); // Remove todos os registros importados

      if (deleteImportedError) throw deleteImportedError;

      const { error: deleteMessagesError } = await supabase
        .from('messages_sent_records')
        .delete()
        .gte('created_at', '1900-01-01'); // Remove todas as mensagens

      if (deleteMessagesError) throw deleteMessagesError;

      // Remover derivados/históricos
      const { error: deleteHistDet } = await supabase
        .from('dados_historicos_detalhados')
        .delete()
        .gte('created_at', '1900-01-01');
      if (deleteHistDet) throw deleteHistDet;

      const { error: deleteMsgHistDet } = await supabase
        .from('mensagens_historicas_detalhadas')
        .delete()
        .gte('created_at', '1900-01-01');
      if (deleteMsgHistDet) throw deleteMsgHistDet;

      const { error: deleteSnapshots } = await supabase
        .from('dados_historicos_snapshots')
        .delete()
        .gte('created_at', '1900-01-01');
      if (deleteSnapshots) throw deleteSnapshots;

      const { error: deleteRegArquivos } = await supabase
        .from('registros_envio_arquivos')
        .delete()
        .gte('created_at', '1900-01-01');
      if (deleteRegArquivos) throw deleteRegArquivos;

      // Remover todo o histórico de importações de arquivos
      const { error: deleteImportacoesError } = await supabase
        .from('banco_importacoes')
        .delete()
        .gte('created_at', '1900-01-01'); // Remove todo o histórico de importações

      if (deleteImportacoesError) throw deleteImportacoesError;

      console.log('✅ Limpeza dos dados importados concluída com sucesso');

      toast({
        title: "Sucesso",
        description: "Todos os dados importados por arquivos foram removidos com sucesso.",
      });

      setMostrarConfirmacaoLimpeza(false);
      setSenha("");
      carregarImportacoes();
      
      // Atualizar dados no contexto
      await refreshAllData();
    } catch (error) {
      console.error('Erro ao limpar base:', error);
      toast({
        title: "Erro",
        description: "Erro ao limpar a base de dados.",
        variant: "destructive",
      });
    } finally {
      setLimpandoBase(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p>Carregando histórico...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Histórico de Importações</CardTitle>
          <Dialog open={mostrarConfirmacaoLimpeza} onOpenChange={setMostrarConfirmacaoLimpeza}>
            <DialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <AlertTriangle className="w-4 h-4 mr-1" />
                Limpar Toda Base
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                  Confirmar Limpeza Total
                </DialogTitle>
                <DialogDescription>
                  Esta ação irá remover TODOS os dados importados, mensagens enviadas e histórico de importações.
                  Esta ação NÃO PODE ser desfeita.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">
                    Digite a senha para confirmar:
                  </label>
                  <Input
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Digite a senha..."
                    className="mt-1"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setMostrarConfirmacaoLimpeza(false);
                    setSenha("");
                  }}
                  disabled={limpandoBase}
                >
                  Cancelar
                </Button>
                <Button 
                  variant="destructive"
                  onClick={limparTodaBase}
                  disabled={limpandoBase}
                >
                  {limpandoBase ? "Limpando..." : "Confirmar Limpeza"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {importacoes.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              Nenhuma importação encontrada.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome Arquivo</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Operador</TableHead>
                  <TableHead>Registros</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {importacoes.map((importacao) => (
                  <TableRow key={importacao.id}>
                    <TableCell className="font-medium">
                      {importacao.nome_arquivo}
                    </TableCell>
                    <TableCell>
                      {format(new Date(importacao.data_importacao), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </TableCell>
                    <TableCell>{importacao.operador}</TableCell>
                    <TableCell>{Array.isArray(importacao.registros) ? importacao.registros.length : 0}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={importacao.status === 'Importado' ? 'default' : 'destructive'}
                      >
                        {importacao.status}
                      </Badge>
                      {importacao.observacao_estorno && (
                        <div className="text-xs text-muted-foreground mt-1">
                          {importacao.observacao_estorno}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {importacao.status === 'Importado' ? (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => setEstornandoId(importacao.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Estornar
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Confirmar Estorno</DialogTitle>
                              <DialogDescription>
                                Tem certeza que deseja estornar a importação "{importacao.nome_arquivo}"?
                                Esta ação não pode ser desfeita.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-medium">
                                  Motivo do estorno (opcional):
                                </label>
                                <Textarea
                                  value={motivoEstorno}
                                  onChange={(e) => setMotivoEstorno(e.target.value)}
                                  placeholder="Digite o motivo do estorno..."
                                  className="mt-1"
                                />
                              </div>
                            </div>
                            <DialogFooter>
                              <Button 
                                variant="outline" 
                                onClick={() => {
                                  setEstornandoId(null);
                                  setMotivoEstorno("");
                                }}
                              >
                                Cancelar
                              </Button>
                              <Button 
                                variant="destructive"
                                onClick={() => estornarImportacao(importacao.id)}
                              >
                                Confirmar Estorno
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      ) : (
                        <span className="text-muted-foreground text-sm">Estornado</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}