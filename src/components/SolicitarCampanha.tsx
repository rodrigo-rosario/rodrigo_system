import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useUserType } from "@/hooks/useUserType";
import { useToast } from "@/hooks/use-toast";
import { Upload, Download, Trash2, Check, X, Calendar, FileText } from "lucide-react";
import { format } from "date-fns";
import * as XLSX from "xlsx";

interface SolicitacaoCampanha {
  id: string;
  nome_campanha: string;
  faixa_atraso: string;
  valor: number;
  observacoes?: string;
  arquivo_url: string;
  status: string;
  motivo_status?: string;
  data_envio_campanha?: string;
  motivo_envio?: string;
  criado_por: string;
  nome_usuario: string;
  email_usuario: string;
  foto_usuario?: string;
  created_at: string;
  updated_at: string;
}

const statusMap = {
  em_analise: { label: "Em Análise", variant: "secondary" as const },
  aprovado: { label: "Aprovado", variant: "default" as const },
  reprovado: { label: "Reprovado", variant: "destructive" as const }
};

export function SolicitarCampanha() {
  const { user, profile } = useAuth();
  const { isCayenaUser } = useUserType();
  const { toast } = useToast();
  
  const [solicitacoes, setSolicitacoes] = useState<SolicitacaoCampanha[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Form state
  const [nomeCampanha, setNomeCampanha] = useState("");
  const [atrasoMinimo, setAtrasoMinimo] = useState("");
  const [atrasoMaximo, setAtrasoMaximo] = useState("");
  const [valorMinimo, setValorMinimo] = useState("");
  const [valorMaximo, setValorMaximo] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  
  // Status update state
  const [selectedSolicitacao, setSelectedSolicitacao] = useState<SolicitacaoCampanha | null>(null);
  const [novoStatus, setNovoStatus] = useState("");
  const [motivoStatus, setMotivoStatus] = useState("");
  const [dataEnvio, setDataEnvio] = useState("");
  const [motivoEnvio, setMotivoEnvio] = useState("");

  useEffect(() => {
    loadSolicitacoes();
  }, []);

  const loadSolicitacoes = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('solicitacoes_campanhas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSolicitacoes(data || []);
    } catch (error) {
      console.error('Erro ao carregar solicitações:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar solicitações",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
        toast({
          title: "Erro",
          description: "Apenas arquivos .xlsx são permitidos",
          variant: "destructive",
        });
        return;
      }
      setArquivo(file);
    }
  };

  const uploadFile = async (file: File): Promise<string> => {
    const fileName = `${Date.now()}_${file.name}`;
    const { data, error } = await supabase.storage
      .from('solicitacoes-campanhas')
      .upload(fileName, file);

    if (error) throw error;
    return data.path;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nomeCampanha || !atrasoMinimo || !atrasoMaximo || !valorMinimo || !valorMaximo || !arquivo) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      // Upload do arquivo
      const arquivoUrl = await uploadFile(arquivo);
      
      // Criar solicitação
      const faixaAtrasoFormatted = `${atrasoMinimo}-${atrasoMaximo} dias`;
      const valorFormatted = `${parseFloat(valorMinimo).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} - ${parseFloat(valorMaximo).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
      
      const { error } = await supabase
        .from('solicitacoes_campanhas')
        .insert({
          nome_campanha: nomeCampanha,
          faixa_atraso: faixaAtrasoFormatted,
          valor: 0, // Valor numérico padrão para compatibilidade
          observacoes: `${observacoes ? observacoes + ' | ' : ''}Faixa de Valor: R$ ${valorFormatted}`,
          arquivo_url: arquivoUrl,
          criado_por: user?.id,
          nome_usuario: profile?.full_name || 'Usuário sem nome',
          email_usuario: user?.email || '',
          foto_usuario: profile?.avatar_url || null
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Solicitação enviada com sucesso!",
      });

      // Reset form
      setNomeCampanha("");
      setAtrasoMinimo("");
      setAtrasoMaximo("");
      setValorMinimo("");
      setValorMaximo("");
      setObservacoes("");
      setArquivo(null);
      const fileInput = document.getElementById('arquivo') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      loadSolicitacoes();
    } catch (error) {
      console.error('Erro ao enviar solicitação:', error);
      toast({
        title: "Erro",
        description: "Erro ao enviar solicitação",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('solicitacoes_campanhas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Solicitação excluída com sucesso",
      });

      loadSolicitacoes();
    } catch (error) {
      console.error('Erro ao excluir solicitação:', error);
      toast({
        title: "Erro",
        description: "Erro ao excluir solicitação",
        variant: "destructive",
      });
    }
  };

  const handleStatusUpdate = async () => {
    if (!selectedSolicitacao || !novoStatus) return;

    try {
      const updateData: any = {
        status: novoStatus,
        motivo_status: motivoStatus || null
      };

      if (novoStatus === 'aprovado') {
        updateData.data_envio_campanha = dataEnvio || null;
        updateData.motivo_envio = motivoEnvio || null;
      }

      const { error } = await supabase
        .from('solicitacoes_campanhas')
        .update(updateData)
        .eq('id', selectedSolicitacao.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Status atualizado com sucesso",
      });

      setSelectedSolicitacao(null);
      setNovoStatus("");
      setMotivoStatus("");
      setDataEnvio("");
      setMotivoEnvio("");
      loadSolicitacoes();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      toast({
        title: "Erro",
        description: "Erro ao atualizar status",
        variant: "destructive",
      });
    }
  };

  const handleDownloadFile = async (arquivoUrl: string, nomeCampanha: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('solicitacoes-campanhas')
        .download(arquivoUrl);

      if (error) throw error;

      // Criar um blob e fazer o download
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${nomeCampanha}_solicitacao.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Sucesso",
        description: "Arquivo baixado com sucesso!",
      });
    } catch (error) {
      console.error('Erro ao baixar arquivo:', error);
      toast({
        title: "Erro",
        description: "Erro ao baixar arquivo",
        variant: "destructive",
      });
    }
  };

  const exportModel = () => {
    const modelData = [
      {
        "Nome do Cliente": "Exemplo Cliente",
        "CPF/CNPJ": "12345678901",
        "Telefone": "(11) 99999-9999",
        "Valor": 1500.00,
        "Data Vencimento": "2024-01-15",
        "Dias Atraso": 30
      }
    ];

    const ws = XLSX.utils.json_to_sheet(modelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Modelo");
    XLSX.writeFile(wb, "modelo_solicitacao_campanha.xlsx");
  };

  return (
    <div className="space-y-6">
      {/* Formulário de Solicitação */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Solicitar Nova Campanha
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nomeCampanha">Nome da Campanha *</Label>
                <Input
                  id="nomeCampanha"
                  value={nomeCampanha}
                  onChange={(e) => setNomeCampanha(e.target.value)}
                  placeholder="Digite o nome da campanha"
                  required
                />
              </div>
              <div>
                <Label>Faixa de Atraso (dias) *</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="atrasoMinimo" className="text-sm text-muted-foreground">Mínimo</Label>
                    <Input
                      id="atrasoMinimo"
                      type="number"
                      min="0"
                      value={atrasoMinimo}
                      onChange={(e) => setAtrasoMinimo(e.target.value)}
                      placeholder="Ex: 1"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="atrasoMaximo" className="text-sm text-muted-foreground">Máximo</Label>
                    <Input
                      id="atrasoMaximo"
                      type="number"
                      min="0"
                      value={atrasoMaximo}
                      onChange={(e) => setAtrasoMaximo(e.target.value)}
                      placeholder="Ex: 30"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Label>Valor (R$) *</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="valorMinimo" className="text-sm text-muted-foreground">Mínimo</Label>
                  <Input
                    id="valorMinimo"
                    type="number"
                    step="0.01"
                    min="0"
                    value={valorMinimo}
                    onChange={(e) => setValorMinimo(e.target.value)}
                    placeholder="0,00"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="valorMaximo" className="text-sm text-muted-foreground">Máximo</Label>
                  <Input
                    id="valorMaximo"
                    type="number"
                    step="0.01"
                    min="0"
                    value={valorMaximo}
                    onChange={(e) => setValorMaximo(e.target.value)}
                    placeholder="0,00"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea
                id="observacoes"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Comentários adicionais..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="arquivo">Arquivo Excel (.xlsx) *</Label>
              <div className="flex gap-2">
                <Input
                  id="arquivo"
                  type="file"
                  accept=".xlsx"
                  onChange={handleFileChange}
                  required
                />
                <Button type="button" variant="outline" onClick={exportModel}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar Modelo
                </Button>
              </div>
              {arquivo && (
                <p className="text-sm text-muted-foreground mt-1">
                  Arquivo selecionado: {arquivo.name}
                </p>
              )}
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              <Upload className="h-4 w-4 mr-2" />
              {submitting ? "Enviando..." : "Enviar Solicitação"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Lista de Solicitações */}
      <Card>
        <CardHeader>
          <CardTitle>Solicitações de Campanhas</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Carregando...</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campanha</TableHead>
                    <TableHead>Solicitante</TableHead>
                    <TableHead>Faixa Atraso</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {solicitacoes.map((solicitacao) => (
                    <TableRow key={solicitacao.id}>
                      <TableCell className="font-medium">
                        {solicitacao.nome_campanha}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {solicitacao.foto_usuario && (
                            <img
                              src={solicitacao.foto_usuario}
                              alt="Avatar"
                              className="h-6 w-6 rounded-full"
                            />
                          )}
                          <div className="text-sm">
                            <div>{solicitacao.nome_usuario}</div>
                            <div className="text-muted-foreground">
                              {solicitacao.email_usuario}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{solicitacao.faixa_atraso}</TableCell>
                       <TableCell>
                         {(() => {
                           // Extrair faixa de valor das observações
                           const faixaMatch = solicitacao.observacoes?.match(/Faixa de Valor: R\$ (.+)/);
                           if (faixaMatch) {
                             return `R$ ${faixaMatch[1]}`;
                           }
                           // Fallback para formato antigo
                           return `R$ ${solicitacao.valor.toLocaleString('pt-BR', {
                             minimumFractionDigits: 2
                           })}`;
                         })()}
                       </TableCell>
                      <TableCell>
                        <Badge variant={statusMap[solicitacao.status as keyof typeof statusMap]?.variant}>
                          {statusMap[solicitacao.status as keyof typeof statusMap]?.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(solicitacao.created_at), 'dd/MM/yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                         <div className="flex gap-2">
                           {/* Botão para exportar arquivo */}
                           <Button
                             size="sm"
                             variant="outline"
                             onClick={() => handleDownloadFile(solicitacao.arquivo_url, solicitacao.nome_campanha)}
                             title="Baixar arquivo"
                           >
                             <Download className="h-4 w-4" />
                           </Button>

                           {/* Ações para usuários Cayena */}
                           {isCayenaUser && (
                             <Dialog>
                               <DialogTrigger asChild>
                                 <Button
                                   size="sm"
                                   variant="outline"
                                   onClick={() => setSelectedSolicitacao(solicitacao)}
                                 >
                                   <Check className="h-4 w-4" />
                                 </Button>
                               </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Atualizar Status</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <Label>Novo Status</Label>
                                    <Select value={novoStatus} onValueChange={setNovoStatus}>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Selecione o status" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="aprovado">Aprovar</SelectItem>
                                        <SelectItem value="reprovado">Reprovar</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  {novoStatus === 'reprovado' && (
                                    <div>
                                      <Label>Motivo da Reprovação *</Label>
                                      <Textarea
                                        value={motivoStatus}
                                        onChange={(e) => setMotivoStatus(e.target.value)}
                                        placeholder="Informe o motivo da reprovação"
                                        required
                                      />
                                    </div>
                                  )}

                                  {novoStatus === 'aprovado' && (
                                    <>
                                      <div>
                                        <Label>Data de Envio</Label>
                                        <Input
                                          type="date"
                                          value={dataEnvio}
                                          onChange={(e) => setDataEnvio(e.target.value)}
                                        />
                                      </div>
                                      <div>
                                        <Label>Motivo do Envio</Label>
                                        <Textarea
                                          value={motivoEnvio}
                                          onChange={(e) => setMotivoEnvio(e.target.value)}
                                          placeholder="Motivo opcional do envio"
                                        />
                                      </div>
                                    </>
                                  )}

                                  <Button onClick={handleStatusUpdate} className="w-full">
                                    Atualizar Status
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}

                          {/* Ação de excluir apenas para o criador */}
                          {user?.id === solicitacao.criado_por && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Excluir Solicitação</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Tem certeza que deseja excluir esta solicitação? 
                                    Esta ação não pode ser desfeita.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction 
                                    onClick={() => handleDelete(solicitacao.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Excluir
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}