import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";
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
  const { toast } = useToast();
  const [importacoes, setImportacoes] = useState<ImportacaoHistorico[]>([]);
  const [loading, setLoading] = useState(true);
  const [estornandoId, setEstornandoId] = useState<string | null>(null);
  const [motivoEstorno, setMotivoEstorno] = useState("");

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
    try {
      const { error } = await supabase
        .from('banco_importacoes')
        .update({
          status: 'Estornado',
          observacao_estorno: motivoEstorno || null
        })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Importação estornada com sucesso.",
      });

      setEstornandoId(null);
      setMotivoEstorno("");
      carregarImportacoes();
    } catch (error) {
      console.error('Erro ao estornar importação:', error);
      toast({
        title: "Erro",
        description: "Erro ao estornar importação.",
        variant: "destructive",
      });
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
        <CardHeader>
          <CardTitle>Histórico de Importações</CardTitle>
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