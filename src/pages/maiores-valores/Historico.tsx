import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  UserIcon, 
  Filter, 
  Search, 
  Download, 
  Plus, 
  Calendar as CalendarIcon, 
  FileText,
  Eye,
  Edit3,
  Image as ImageIcon,
  Building2,
  Receipt,
  FileCheck,
  Trash2
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useMaioresValores } from "@/contexts/MaioresValoresContext";
import NavigationButtons from "@/components/NavigationButtons";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface FichaCliente {
  cliente: string;
  cpf_cnpj: string;
  valor_total: number;
  dias_atraso: number;
  faixa_atraso: string;
  quantidade_entradas: number;
  notas_fiscais: string[];
  data_primeira_entrada: string;
  data_ultima_entrada: string;
  relatorios: {
    id: string;
    data_inclusao: string;
    parecer: string;
    observacoes: string;
    author_id?: string;
    author_name?: string;
    author_avatar?: string;
    created_at?: string;
    updated_at?: string;
  }[];
}

export default function FichaCliente() {
  const { 
    historico, 
    addHistoricoItem, 
    fetchHistorico, 
    loading: contextLoading 
  } = useMaioresValores();
  
  const [loading, setLoading] = useState(false);
  const [clientes, setClientes] = useState<FichaCliente[]>([]);
  const [clienteSelecionado, setClienteSelecionado] = useState<FichaCliente | null>(null);
  const [filtroCliente, setFiltroCliente] = useState("");
  const [filtroDataInicio, setFiltroDataInicio] = useState<Date | undefined>();
  const [filtroDataFim, setFiltroDataFim] = useState<Date | undefined>();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [novoRelatorio, setNovoRelatorio] = useState({
    data_inclusao: new Date(),
    parecer: "",
    observacoes: ""
  });
  const [relatorioEditando, setRelatorioEditando] = useState<any>(null);
  
  const { toast } = useToast();
  const { user, profile } = useAuth();

  // Carregar fichas dos clientes
  const carregarFichasClientes = async () => {
    try {
      setLoading(true);
      
      // Buscar dados das importações
      const { data: importacoes, error: errorImportacoes } = await supabase
        .from('maiores_valores_data')
        .select('*')
        .order('vencimento', { ascending: false });

      if (errorImportacoes) throw errorImportacoes;

      // Buscar histórico de pareceres
      const { data: historicos, error: errorHistoricos } = await supabase
        .from('maiores_valores_historico')
        .select('*')
        .order('data_inclusao', { ascending: false });

      if (errorHistoricos) throw errorHistoricos;

      // Agrupar por cliente e criar fichas
      const fichasMap = new Map<string, FichaCliente>();

      // Processar importações
      importacoes?.forEach((item) => {
        const key = `${item.cliente}_${item.cpf_cnpj}`;
        
        if (!fichasMap.has(key)) {
          // Calcular dias de atraso
          const vencimento = new Date(item.vencimento);
          const hoje = new Date();
          const diasAtraso = Math.floor((hoje.getTime() - vencimento.getTime()) / (1000 * 60 * 60 * 24));
          
          // Definir faixa de atraso
          let faixaAtraso = '1-7';
          if (diasAtraso >= 22) faixaAtraso = '22-30';
          else if (diasAtraso >= 15) faixaAtraso = '15-21';
          else if (diasAtraso >= 8) faixaAtraso = '8-14';

          fichasMap.set(key, {
            cliente: item.cliente,
            cpf_cnpj: item.cpf_cnpj,
            valor_total: 0,
            dias_atraso: Math.max(0, diasAtraso),
            faixa_atraso: faixaAtraso,
            quantidade_entradas: 0,
            notas_fiscais: [],
            data_primeira_entrada: item.data_importacao,
            data_ultima_entrada: item.data_importacao,
            relatorios: []
          });
        }

        const ficha = fichasMap.get(key)!;
        ficha.valor_total += Number(item.valor) || 0;
        ficha.quantidade_entradas += 1;
        
        if (!ficha.notas_fiscais.includes(item.nota_fiscal)) {
          ficha.notas_fiscais.push(item.nota_fiscal);
        }

        // Atualizar datas
        if (new Date(item.data_importacao) < new Date(ficha.data_primeira_entrada)) {
          ficha.data_primeira_entrada = item.data_importacao;
        }
        if (new Date(item.data_importacao) > new Date(ficha.data_ultima_entrada)) {
          ficha.data_ultima_entrada = item.data_importacao;
        }
      });

      // Adicionar histórico de relatórios
      historicos?.forEach((historico) => {
        const key = `${historico.cliente}_${historico.cpf_cnpj}`;
        const ficha = fichasMap.get(key);
        
        if (ficha) {
          ficha.relatorios.push({
            id: historico.id,
            data_inclusao: historico.data_inclusao,
            parecer: historico.parecer || "",
            observacoes: historico.observacoes || "",
            author_id: historico.author_id,
            author_name: historico.author_name,
            author_avatar: historico.author_avatar,
            created_at: historico.created_at,
            updated_at: historico.updated_at
          });
        }
      });

      setClientes(Array.from(fichasMap.values()));
      
    } catch (error) {
      console.error('Erro ao carregar fichas:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as fichas dos clientes",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Carregar dados na inicialização
  useEffect(() => {
    carregarFichasClientes();
  }, []);

  // Salvar novo relatório
  const salvarRelatorio = async () => {
    if (!clienteSelecionado || !user) return;

    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('maiores_valores_historico')
        .insert({
          cliente: clienteSelecionado.cliente,
          cpf_cnpj: clienteSelecionado.cpf_cnpj,
          data_inclusao: format(novoRelatorio.data_inclusao, 'yyyy-MM-dd'),
          valor_total: clienteSelecionado.valor_total,
          dias_atraso: clienteSelecionado.dias_atraso,
          faixa_atraso: clienteSelecionado.faixa_atraso,
          parecer: novoRelatorio.parecer,
          observacoes: novoRelatorio.observacoes,
          created_by: user.id,
          author_id: user.id,
          author_name: profile?.full_name || user.email || 'Usuário',
          author_avatar: profile?.avatar_url
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Relatório salvo com sucesso"
      });

      setDialogOpen(false);
      setNovoRelatorio({
        data_inclusao: new Date(),
        parecer: "",
        observacoes: ""
      });

      // Recarregar fichas para atualizar dados
      carregarFichasClientes();
      
    } catch (error) {
      console.error('Erro ao salvar:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o relatório",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Filtrar clientes
  const clientesFiltrados = clientes.filter(cliente => {
    const matchNome = cliente.cliente.toLowerCase().includes(filtroCliente.toLowerCase());
    const matchCpfCnpj = cliente.cpf_cnpj.includes(filtroCliente);
    
    let matchData = true;
    if (filtroDataInicio || filtroDataFim) {
      const dataCliente = new Date(cliente.data_ultima_entrada);
      if (filtroDataInicio && dataCliente < filtroDataInicio) matchData = false;
      if (filtroDataFim && dataCliente > filtroDataFim) matchData = false;
    }

    return (matchNome || matchCpfCnpj) && matchData;
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getFaixaColor = (faixa: string) => {
    switch (faixa) {
      case '1-7': return 'bg-green-100 text-green-800';
      case '8-14': return 'bg-yellow-100 text-yellow-800';
      case '15-21': return 'bg-orange-100 text-orange-800';
      case '22-30': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const exportarFicha = async () => {
    if (!clienteSelecionado) return;

    try {
      const elemento = document.getElementById('ficha-cliente');
      if (!elemento) return;

      const canvas = await html2canvas(elemento, {
        scale: 1.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      const link = document.createElement('a');
      link.download = `ficha-${clienteSelecionado.cliente.replace(/[^\w\s]/gi, '')}-${format(new Date(), 'yyyy-MM-dd')}.png`;
      link.href = canvas.toDataURL();
      link.click();

      toast({
        title: "Ficha Exportada",
        description: "Ficha do cliente exportada com sucesso"
      });
    } catch (error) {
      console.error('Erro ao exportar:', error);
      toast({
        title: "Erro",
        description: "Não foi possível exportar a ficha",
        variant: "destructive"
      });
    }
  };

  // Função para editar relatório
  const editarRelatorio = (relatorio: any) => {
    setRelatorioEditando(relatorio);
    setEditDialogOpen(true);
  };

  // Função para salvar edição do relatório
  const salvarEdicaoRelatorio = async () => {
    if (!relatorioEditando || !user) return;

    try {
      // Verificar se o usuário é o autor do comentário
      if (relatorioEditando.author_id !== user.id) {
        toast({
          title: "Acesso negado",
          description: "Você só pode editar seus próprios comentários",
          variant: "destructive"
        });
        return;
      }

      setLoading(true);
      
      const { error } = await supabase
        .from('maiores_valores_historico')
        .update({
          parecer: relatorioEditando.parecer,
          observacoes: relatorioEditando.observacoes,
          data_inclusao: relatorioEditando.data_inclusao,
          updated_at: new Date().toISOString()
        })
        .eq('id', relatorioEditando.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Relatório atualizado com sucesso"
      });

      setEditDialogOpen(false);
      setRelatorioEditando(null);
      carregarFichasClientes();
      
    } catch (error) {
      console.error('Erro ao atualizar:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o relatório",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Função para deletar relatório
  const deletarRelatorio = async (relatorioId: string) => {
    if (!user) return;

    // Verificar se o usuário é o autor do comentário
    const relatorio = clienteSelecionado?.relatorios.find(r => r.id === relatorioId);
    if (relatorio && relatorio.author_id !== user.id) {
      toast({
        title: "Acesso negado",
        description: "Você só pode excluir seus próprios comentários",
        variant: "destructive"
      });
      return;
    }

    if (!confirm("Tem certeza que deseja deletar este relatório?")) return;

    try {
      setLoading(true);
      
      const { error } = await supabase
        .from('maiores_valores_historico')
        .delete()
        .eq('id', relatorioId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Relatório deletado com sucesso"
      });

      carregarFichasClientes();
      
    } catch (error) {
      console.error('Erro ao deletar:', error);
      toast({
        title: "Erro",
        description: "Não foi possível deletar o relatório",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Função para visualizar relatório
  const visualizarRelatorio = (relatorio: any) => {
    const dataFormatada = format(new Date(relatorio.data_inclusao), "dd/MM/yyyy", { locale: ptBR });
    const criadoEm = relatorio.created_at ? format(new Date(relatorio.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : 'Data não disponível';
    const atualizadoEm = relatorio.updated_at && relatorio.updated_at !== relatorio.created_at 
      ? format(new Date(relatorio.updated_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
      : null;
    
    const detalhes = `Data: ${dataFormatada}\n\nParecer: ${relatorio.parecer}\n\nObservações: ${relatorio.observacoes}\n\nAutor: ${relatorio.author_name || 'Não informado'}\nCriado em: ${criadoEm}${atualizadoEm ? `\nÚltima edição: ${atualizadoEm}` : ''}`;
    alert(detalhes);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <NavigationButtons />
        
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
              <UserIcon className="h-8 w-8" />
              Ficha do Cliente - Maiores Valores
            </h1>
            <p className="text-muted-foreground">
              Gestão completa de clientes em maiores valores
            </p>
          </div>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Buscar Cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <Label>Nome ou CPF/CNPJ</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por nome ou CPF/CNPJ..."
                    value={filtroCliente}
                    onChange={(e) => setFiltroCliente(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label>Data Início</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {filtroDataInicio ? format(filtroDataInicio, "dd/MM/yyyy", { locale: ptBR }) : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent>
                    <Calendar
                      mode="single"
                      selected={filtroDataInicio}
                      onSelect={setFiltroDataInicio}
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label>Data Fim</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {filtroDataFim ? format(filtroDataFim, "dd/MM/yyyy", { locale: ptBR }) : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent>
                    <Calendar
                      mode="single"
                      selected={filtroDataFim}
                      onSelect={setFiltroDataFim}
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Lista de Clientes */}
          <Card>
            <CardHeader>
              <CardTitle>Clientes em Maiores Valores</CardTitle>
              <CardDescription>
                Total de {clientesFiltrados.length} clientes encontrados
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Carregando...</p>
                </div>
              ) : clientesFiltrados.length === 0 ? (
                <div className="text-center py-8">
                  <UserIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Nenhum cliente encontrado</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {clientesFiltrados.map((cliente, index) => (
                    <div
                      key={index}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors hover:bg-muted/50 ${
                        clienteSelecionado?.cpf_cnpj === cliente.cpf_cnpj ? 'bg-primary/10 border-primary' : ''
                      }`}
                      onClick={() => setClienteSelecionado(cliente)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{cliente.cliente}</h4>
                          <p className="text-xs text-muted-foreground">{cliente.cpf_cnpj}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold">{formatCurrency(cliente.valor_total)}</p>
                          <Badge className={`text-xs ${getFaixaColor(cliente.faixa_atraso)}`}>
                            {cliente.dias_atraso} dias
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ficha do Cliente Selecionado */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Ficha do Cliente</CardTitle>
                {clienteSelecionado && (
                  <div className="flex gap-2">
                    <Button onClick={exportarFicha} variant="outline" size="sm">
                      <ImageIcon className="h-4 w-4 mr-2" />
                      Exportar
                    </Button>
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Plus className="h-4 w-4 mr-2" />
                          Novo Relatório
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Novo Relatório</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div>
                            <Label>Data</Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full justify-start">
                                  <CalendarIcon className="h-4 w-4 mr-2" />
                                  {format(novoRelatorio.data_inclusao, "dd/MM/yyyy", { locale: ptBR })}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent>
                                <Calendar
                                  mode="single"
                                  selected={novoRelatorio.data_inclusao}
                                  onSelect={(date) => date && setNovoRelatorio(prev => ({ ...prev, data_inclusao: date }))}
                                  className="pointer-events-auto"
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                          <div>
                            <Label>Parecer</Label>
                            <Textarea
                              value={novoRelatorio.parecer}
                              onChange={(e) => setNovoRelatorio(prev => ({ ...prev, parecer: e.target.value }))}
                              placeholder="Descrição do parecer..."
                              rows={3}
                            />
                          </div>
                          <div>
                            <Label>Observações</Label>
                            <Textarea
                              value={novoRelatorio.observacoes}
                              onChange={(e) => setNovoRelatorio(prev => ({ ...prev, observacoes: e.target.value }))}
                              placeholder="Observações adicionais..."
                              rows={2}
                            />
                          </div>
                          <Button onClick={salvarRelatorio} disabled={loading}>
                            Salvar Relatório
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>

                    {/* Dialog para editar relatório */}
                    <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Editar Relatório</DialogTitle>
                        </DialogHeader>
                        {relatorioEditando && (
                          <div className="grid gap-4 py-4">
                            <div>
                              <Label>Data</Label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button variant="outline" className="w-full justify-start">
                                    <CalendarIcon className="h-4 w-4 mr-2" />
                                    {format(new Date(relatorioEditando.data_inclusao), "dd/MM/yyyy", { locale: ptBR })}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent>
                                  <Calendar
                                    mode="single"
                                    selected={new Date(relatorioEditando.data_inclusao)}
                                    onSelect={(date) => date && setRelatorioEditando({...relatorioEditando, data_inclusao: format(date, 'yyyy-MM-dd')})}
                                    className="pointer-events-auto"
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>
                            <div>
                              <Label>Parecer</Label>
                              <Textarea
                                value={relatorioEditando.parecer}
                                onChange={(e) => setRelatorioEditando({...relatorioEditando, parecer: e.target.value})}
                                placeholder="Descrição do parecer..."
                                rows={3}
                              />
                            </div>
                            <div>
                              <Label>Observações</Label>
                              <Textarea
                                value={relatorioEditando.observacoes}
                                onChange={(e) => setRelatorioEditando({...relatorioEditando, observacoes: e.target.value})}
                                placeholder="Observações adicionais..."
                                rows={3}
                              />
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                                Cancelar
                              </Button>
                              <Button onClick={salvarEdicaoRelatorio} disabled={loading}>
                                Salvar Alterações
                              </Button>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {!clienteSelecionado ? (
                <div className="text-center py-8">
                  <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Selecione um cliente para ver a ficha</p>
                </div>
              ) : (
                <div id="ficha-cliente" className="space-y-6">
                  {/* Dados Básicos */}
                  <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Nome</Label>
                      <p className="font-medium">{clienteSelecionado.cliente}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">CPF/CNPJ</Label>
                      <p className="font-mono text-sm">{clienteSelecionado.cpf_cnpj}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Valor Total</Label>
                      <p className="text-lg font-bold text-red-600">{formatCurrency(clienteSelecionado.valor_total)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Dias em Atraso</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold">{clienteSelecionado.dias_atraso}</span>
                        <Badge className={getFaixaColor(clienteSelecionado.faixa_atraso)}>
                          {clienteSelecionado.faixa_atraso} dias
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Estatísticas */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg text-center">
                      <Receipt className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold">{clienteSelecionado.quantidade_entradas}</p>
                      <p className="text-sm text-muted-foreground">Entradas</p>
                    </div>
                    <div className="p-4 border rounded-lg text-center">
                      <FileCheck className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold">{clienteSelecionado.notas_fiscais.length}</p>
                      <p className="text-sm text-muted-foreground">Notas Fiscais</p>
                    </div>
                  </div>

                  {/* Histórico de Relatórios */}
                  <div>
                    <h4 className="font-medium mb-3">Histórico de Relatórios</h4>
                    {clienteSelecionado.relatorios.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">Nenhum relatório encontrado</p>
                    ) : (
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                         {clienteSelecionado.relatorios.map((relatorio) => (
                           <div key={relatorio.id} className="p-3 border rounded-lg">
                             <div className="flex justify-between items-start mb-2">
                               <div className="flex items-center gap-2">
                                 <Avatar className="h-6 w-6">
                                   <AvatarImage src={relatorio.author_avatar || ''} />
                                   <AvatarFallback className="text-xs">
                                     {(relatorio.author_name || 'U').substring(0, 2).toUpperCase()}
                                   </AvatarFallback>
                                 </Avatar>
                                 <div>
                                   <span className="text-sm font-medium">
                                     {format(new Date(relatorio.data_inclusao), "dd/MM/yyyy", { locale: ptBR })}
                                   </span>
                                    <p className="text-xs text-muted-foreground">
                                      {relatorio.author_name} • {relatorio.created_at ? format(new Date(relatorio.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : 'Data não disponível'}
                                      {relatorio.updated_at && relatorio.updated_at !== relatorio.created_at && " (editado)"}
                                    </p>
                                 </div>
                               </div>
                               <div className="flex gap-1">
                                 <Button size="sm" variant="ghost" onClick={() => visualizarRelatorio(relatorio)} title="Visualizar">
                                   <Eye className="h-3 w-3" />
                                 </Button>
                                 {user?.id === relatorio.author_id && (
                                   <>
                                     <Button size="sm" variant="ghost" onClick={() => editarRelatorio(relatorio)} title="Editar">
                                       <Edit3 className="h-3 w-3" />
                                     </Button>
                                     <Button size="sm" variant="ghost" onClick={() => deletarRelatorio(relatorio.id)} title="Deletar">
                                       <Trash2 className="h-3 w-3" />
                                     </Button>
                                   </>
                                 )}
                               </div>
                             </div>
                             <p className="text-sm text-muted-foreground mb-1">{relatorio.parecer}</p>
                             {relatorio.observacoes && (
                               <p className="text-xs text-muted-foreground">{relatorio.observacoes}</p>
                             )}
                           </div>
                         ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}