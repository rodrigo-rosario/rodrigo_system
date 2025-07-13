import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  History, 
  Filter, 
  Search, 
  Download, 
  Plus, 
  Calendar as CalendarIcon, 
  FileText,
  Eye,
  Edit3,
  Image as ImageIcon
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import NavigationButtons from "@/components/NavigationButtons";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface HistoricoItem {
  id: string;
  data_inclusao: string;
  cliente: string;
  cpf_cnpj: string;
  valor_total: number;
  faixa_atraso: string;
  dias_atraso: number;
  parecer: string;
  observacoes: string;
  created_at: string;
}

interface ConsolidadoItem {
  id: string;
  data_referencia: string;
  descricao: string;
  faixa_1_7: number;
  faixa_8_14: number;
  faixa_15_21: number;
  faixa_22_30: number;
  total_geral: number;
  percentual_total: number;
  quantidade_clientes: number;
  observacoes: string;
}

export default function MaioresValoresHistorico() {
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);
  const [consolidado, setConsolidado] = useState<ConsolidadoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [filtroCliente, setFiltroCliente] = useState("");
  const [filtroDataInicio, setFiltroDataInicio] = useState<Date | undefined>();
  const [filtroDataFim, setFiltroDataFim] = useState<Date | undefined>();
  const [novoItem, setNovoItem] = useState({
    data_inclusao: new Date(),
    cliente: "",
    cpf_cnpj: "",
    valor_total: 0,
    faixa_atraso: "",
    dias_atraso: 0,
    parecer: "",
    observacoes: ""
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  // Dados manuais conforme solicitação
  const dadosManuais = {
    descricao: "(668 clientes) com vencidos total menor que 10k",
    faixa_1_7: 714004.86,
    faixa_8_14: 143081.04,
    faixa_15_21: 93933.41,
    faixa_22_30: 71537.81,
    total_geral: 1022557.12,
    percentual_total: 56,
    quantidade_clientes: 668
  };

  useEffect(() => {
    buscarHistorico();
    buscarConsolidado();
  }, []);

  const buscarHistorico = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('maiores_valores_historico')
        .select('*')
        .order('data_inclusao', { ascending: false });

      if (filtroCliente) {
        query = query.ilike('cliente', `%${filtroCliente}%`);
      }

      if (filtroDataInicio) {
        query = query.gte('data_inclusao', format(filtroDataInicio, 'yyyy-MM-dd'));
      }

      if (filtroDataFim) {
        query = query.lte('data_inclusao', format(filtroDataFim, 'yyyy-MM-dd'));
      }

      const { data, error } = await query;

      if (error) throw error;
      setHistorico(data || []);
    } catch (error) {
      console.error('Erro ao buscar histórico:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar o histórico",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const buscarConsolidado = async () => {
    try {
      const { data, error } = await supabase
        .from('maiores_valores_consolidado')
        .select('*')
        .order('data_referencia', { ascending: false });

      if (error) throw error;
      setConsolidado(data || []);
    } catch (error) {
      console.error('Erro ao buscar consolidado:', error);
    }
  };

  const salvarItem = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { error } = await supabase
        .from('maiores_valores_historico')
        .insert([{
          ...novoItem,
          data_inclusao: format(novoItem.data_inclusao, 'yyyy-MM-dd'),
          created_by: user.id
        }]);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Item do histórico salvo com sucesso"
      });

      setDialogOpen(false);
      setNovoItem({
        data_inclusao: new Date(),
        cliente: "",
        cpf_cnpj: "",
        valor_total: 0,
        faixa_atraso: "",
        dias_atraso: 0,
        parecer: "",
        observacoes: ""
      });
      buscarHistorico();
    } catch (error) {
      console.error('Erro ao salvar:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o item",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const exportarPDF = async () => {
    try {
      const elemento = document.getElementById('relatorio-historico');
      if (!elemento) return;

      // Criar o PDF em modo paisagem e página única
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      // Configurar fonte menor para caber tudo
      pdf.setFontSize(8);

      const canvas = await html2canvas(elemento, {
        scale: 0.8, // Reduzir escala para caber melhor
        useCORS: true,
        allowTaint: true,
        width: elemento.scrollWidth,
        height: elemento.scrollHeight
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 290; // Largura máxima da página A4 paisagem
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Se a altura for maior que a página, ajustar para caber
      const pageHeight = 200; // Altura útil da página
      if (imgHeight > pageHeight) {
        const ratio = pageHeight / imgHeight;
        const finalWidth = imgWidth * ratio;
        const finalHeight = pageHeight;
        pdf.addImage(imgData, 'PNG', 10, 10, finalWidth, finalHeight);
      } else {
        pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      }

      pdf.save(`historico-maiores-valores-${format(new Date(), 'yyyy-MM-dd')}.pdf`);

      toast({
        title: "PDF Exportado",
        description: "Relatório exportado com sucesso"
      });
    } catch (error) {
      console.error('Erro ao exportar PDF:', error);
      toast({
        title: "Erro",
        description: "Não foi possível exportar o PDF",
        variant: "destructive"
      });
    }
  };

  const exportarImagem = async () => {
    try {
      const elemento = document.getElementById('relatorio-historico');
      if (!elemento) return;

      const canvas = await html2canvas(elemento, {
        scale: 1.5, // Maior qualidade para imagem
        useCORS: true,
        allowTaint: true,
        width: elemento.scrollWidth,
        height: elemento.scrollHeight,
        backgroundColor: '#ffffff'
      });

      const link = document.createElement('a');
      link.download = `historico-maiores-valores-${format(new Date(), 'yyyy-MM-dd')}.png`;
      link.href = canvas.toDataURL();
      link.click();

      toast({
        title: "Imagem Exportada",
        description: "Relatório exportado como imagem"
      });
    } catch (error) {
      console.error('Erro ao exportar imagem:', error);
      toast({
        title: "Erro",
        description: "Não foi possível exportar a imagem",
        variant: "destructive"
      });
    }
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="space-y-6 p-6">
      <NavigationButtons />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
            <History className="h-8 w-8" />
            Histórico de Pareceres
          </h1>
          <p className="text-muted-foreground">
            Histórico completo de pareceres por data de inclusão
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportarImagem} variant="outline">
            <ImageIcon className="h-4 w-4 mr-2" />
            Exportar Imagem
          </Button>
          <Button onClick={exportarPDF} variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Exportar PDF
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Novo Parecer
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Adicionar Novo Parecer</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Data de Inclusão</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <CalendarIcon className="h-4 w-4 mr-2" />
                          {format(novoItem.data_inclusao, "dd/MM/yyyy", { locale: ptBR })}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent>
                        <Calendar
                          mode="single"
                          selected={novoItem.data_inclusao}
                          onSelect={(date) => date && setNovoItem(prev => ({ ...prev, data_inclusao: date }))}
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div>
                    <Label>Cliente</Label>
                    <Input
                      value={novoItem.cliente}
                      onChange={(e) => setNovoItem(prev => ({ ...prev, cliente: e.target.value }))}
                      placeholder="Nome do cliente"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>CPF/CNPJ</Label>
                    <Input
                      value={novoItem.cpf_cnpj}
                      onChange={(e) => setNovoItem(prev => ({ ...prev, cpf_cnpj: e.target.value }))}
                      placeholder="000.000.000-00"
                    />
                  </div>
                  <div>
                    <Label>Valor Total</Label>
                    <Input
                      type="number"
                      value={novoItem.valor_total}
                      onChange={(e) => setNovoItem(prev => ({ ...prev, valor_total: Number(e.target.value) }))}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Faixa de Atraso</Label>
                    <Select 
                      value={novoItem.faixa_atraso} 
                      onValueChange={(value) => setNovoItem(prev => ({ ...prev, faixa_atraso: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a faixa" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1-7">1 a 7 dias</SelectItem>
                        <SelectItem value="8-14">8 a 14 dias</SelectItem>
                        <SelectItem value="15-21">15 a 21 dias</SelectItem>
                        <SelectItem value="22-30">22 a 30 dias</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Dias de Atraso</Label>
                    <Input
                      type="number"
                      value={novoItem.dias_atraso}
                      onChange={(e) => setNovoItem(prev => ({ ...prev, dias_atraso: Number(e.target.value) }))}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div>
                  <Label>Parecer</Label>
                  <Textarea
                    value={novoItem.parecer}
                    onChange={(e) => setNovoItem(prev => ({ ...prev, parecer: e.target.value }))}
                    placeholder="Descrição do parecer..."
                    rows={3}
                  />
                </div>
                <div>
                  <Label>Observações</Label>
                  <Textarea
                    value={novoItem.observacoes}
                    onChange={(e) => setNovoItem(prev => ({ ...prev, observacoes: e.target.value }))}
                    placeholder="Observações adicionais..."
                    rows={2}
                  />
                </div>
                <Button onClick={salvarItem} disabled={loading}>
                  Salvar Parecer
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Cliente</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar cliente..."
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
            <div className="flex items-end">
              <Button onClick={buscarHistorico} className="w-full">
                Aplicar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Relatório para Exportação */}
      <div id="relatorio-historico" className="bg-white p-6">
        {/* Dados Manuais Consolidados */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Informações Consolidadas - Clientes com Saldo Menor que 10k</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">1 a 7</TableHead>
                  <TableHead className="text-right">8 a 14</TableHead>
                  <TableHead className="text-right">15 a 21</TableHead>
                  <TableHead className="text-right">22 a 30</TableHead>
                  <TableHead className="text-right">Total Geral</TableHead>
                  <TableHead className="text-right">%TT</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">{dadosManuais.descricao}</TableCell>
                  <TableCell className="text-right">{formatCurrency(dadosManuais.faixa_1_7)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(dadosManuais.faixa_8_14)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(dadosManuais.faixa_15_21)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(dadosManuais.faixa_22_30)}</TableCell>
                  <TableCell className="text-right font-bold">{formatCurrency(dadosManuais.total_geral)}</TableCell>
                  <TableCell className="text-right font-bold">{dadosManuais.percentual_total}%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Histórico Detalhado */}
        <Card>
          <CardHeader>
            <CardTitle>Histórico Detalhado de Pareceres</CardTitle>
            <CardDescription>
              Total de {historico.length} registros encontrados
            </CardDescription>
          </CardHeader>
          <CardContent>
            {historico.length === 0 ? (
              <div className="text-center py-8">
                <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum registro encontrado</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data Inclusão</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>CPF/CNPJ</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Faixa Atraso</TableHead>
                    <TableHead>Dias</TableHead>
                    <TableHead>Parecer</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historico.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        {format(new Date(item.data_inclusao), "dd/MM/yyyy", { locale: ptBR })}
                      </TableCell>
                      <TableCell className="font-medium">{item.cliente}</TableCell>
                      <TableCell className="font-mono text-sm">{item.cpf_cnpj}</TableCell>
                      <TableCell>{formatCurrency(item.valor_total)}</TableCell>
                      <TableCell>
                        <Badge className={getFaixaColor(item.faixa_atraso)}>
                          {item.faixa_atraso} dias
                        </Badge>
                      </TableCell>
                      <TableCell>{item.dias_atraso}</TableCell>
                      <TableCell className="max-w-xs truncate" title={item.parecer}>
                        {item.parecer}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Totais por Faixa */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Resumo por Faixas de Atraso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['1-7', '8-14', '15-21', '22-30'].map((faixa) => {
                const items = historico.filter(h => h.faixa_atraso === faixa);
                const total = items.reduce((sum, item) => sum + item.valor_total, 0);
                return (
                  <div key={faixa} className="text-center p-4 border rounded-lg">
                    <div className={`text-lg font-bold ${getFaixaColor(faixa).replace('bg-', 'text-').replace('-100', '-600')}`}>
                      {formatCurrency(total)}
                    </div>
                    <div className="text-sm text-muted-foreground">{faixa} dias</div>
                    <div className="text-xs text-muted-foreground">{items.length} clientes</div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}