import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, Download, Play, Phone, Settings, DollarSign, MessageCircle, Clock, RotateCcw, Save, FolderOpen, Trash2, ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useData } from "@/contexts/DataContext";
import { supabase } from "@/integrations/supabase/client";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import ConfirmationDialog from "@/components/ConfirmationDialog";
import { ExportStrategyModal } from "@/components/ExportStrategyModal";

const availableFilters = [
  { id: "atraso", label: "Atraso", required: false },
  { id: "cpfCnpj", label: "Cpf/Cnpj", required: false },
  { id: "cliente", label: "Cliente", required: false, suggested: true },
  { id: "contrato", label: "Contrato", required: false },
  { id: "vencimento", label: "Vencimento", required: false },
  { id: "valor", label: "Valor", required: false },
  { id: "riscoTotal", label: "Risco Total", required: false },
  { id: "scoreWhatsapp", label: "Score Whatsapp", required: false },
  { id: "telefone", label: "Telefone", required: false, suggested: true },
  { id: "valorAtualizado", label: "Valor Atualizado", required: false },
  { id: "valorAtualizadoRiscoTotal", label: "Valor Atualizado Risco Total", required: false },
  { id: "cpfCnpjDisparo", label: "Cpf/Cnpj Disparo", required: false },
  { id: "valorMenos30", label: "Valor -30%", required: false },
  { id: "riscoTotalMenos30", label: "Risco Total -30%", required: false }
];

const Strategies = () => {
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [valorMinimo, setValorMinimo] = useState("");
  const [valorMaximo, setValorMaximo] = useState("");
  const [atrasoMinimo, setAtrasoMinimo] = useState("");
  const [atrasoMaximo, setAtrasoMaximo] = useState("");
  const [apenasComWhatsapp, setApenasComWhatsapp] = useState(false);
  const [savedStrategies, setSavedStrategies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [isFiltersCollapsed, setIsFiltersCollapsed] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [newStrategyName, setNewStrategyName] = useState("");
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [strategyToDelete, setStrategyToDelete] = useState<{id: string, name: string} | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const itemsPerPage = 20;
  const { toast } = useToast();
  const { importedData, messagesSent } = useData();

  // Carregar estratégias salvas
  useEffect(() => {
    loadSavedStrategies();
  }, []);

  const loadSavedStrategies = async () => {
    console.log('🔄 Buscando estratégias salvas - TODOS OS DADOS');
    try {
      const { data, error } = await supabase
        .from('saved_strategies')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Erro na query saved_strategies:', error);
        throw error;
      }
      
      console.log('✅ Estratégias carregadas:', data?.length || 0, 'registros');
      setSavedStrategies(data || []);
    } catch (error) {
      console.error('Erro ao carregar estratégias:', error);
    }
  };

  const openSaveDialog = () => {
    setIsSaveDialogOpen(true);
    setNewStrategyName("");
  };

  const saveStrategy = async () => {
    if (!newStrategyName.trim()) {
      toast({
        title: "Erro",
        description: "Nome da estratégia é obrigatório",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('saved_strategies')
        .insert({
          name: newStrategyName,
          selected_filters: selectedFilters,
          filter_values: filterValues,
          valor_minimo: valorMinimo,
          valor_maximo: valorMaximo,
          atraso_minimo: atrasoMinimo,
          atraso_maximo: atrasoMaximo,
          apenas_com_whatsapp: apenasComWhatsapp
        });

      if (error) throw error;

      toast({
        title: "Estratégia salva!",
        description: `"${newStrategyName}" foi salva com sucesso`
      });

      setIsSaveDialogOpen(false);
      setNewStrategyName("");
      loadSavedStrategies();
    } catch (error) {
      console.error('Erro ao salvar estratégia:', error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar a estratégia",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadStrategy = (strategy: any) => {
    setSelectedFilters(strategy.selected_filters || []);
    setFilterValues(strategy.filter_values || {});
    setValorMinimo(strategy.valor_minimo || "");
    setValorMaximo(strategy.valor_maximo || "");
    setAtrasoMinimo(strategy.atraso_minimo || "");
    setAtrasoMaximo(strategy.atraso_maximo || "");
    setApenasComWhatsapp(strategy.apenas_com_whatsapp || false);

    toast({
      title: "Estratégia carregada",
      description: `"${strategy.name}" foi carregada com sucesso`
    });
  };

  const openDeleteConfirmation = (id: string, name: string) => {
    setStrategyToDelete({ id, name });
    setConfirmDeleteOpen(true);
  };

  const handleDeleteStrategy = async () => {
    if (!strategyToDelete) return;

    try {
      const { error } = await supabase
        .from('saved_strategies')
        .delete()
        .eq('id', strategyToDelete.id);

      if (error) throw error;

      toast({
        title: "Estratégia excluída",
        description: `"${strategyToDelete.name}" foi excluída com sucesso`
      });

      loadSavedStrategies();
    } catch (error) {
      console.error('Erro ao excluir estratégia:', error);
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir a estratégia",
        variant: "destructive"
      });
    } finally {
      setStrategyToDelete(null);
    }
  };


  const handleFilterToggle = (filterId: string) => {
    setSelectedFilters(prev => 
      prev.includes(filterId) 
        ? prev.filter(id => id !== filterId)
        : [...prev, filterId]
    );
  };


  const handleExportStrategy = (fileName: string, format: 'pdf' | 'xlsx' | 'csv') => {
    const filteredData = getSelectedFilterData();
    
    if (filteredData.length === 0) {
      toast({
        title: "Erro na exportação",
        description: "Nenhum dado disponível para exportar. Configure os filtros primeiro.",
        variant: "destructive"
      });
      return;
    }

    try {
      const headers = Object.keys(filteredData[0]);
      
      if (format === 'pdf') {
        // Exportar como PDF
        const doc = new jsPDF();
        
        // Configurar título
        doc.setFontSize(16);
        doc.text('Estratégia Personalizada', 20, 20);
        doc.setFontSize(12);
        doc.text(`Total de registros: ${filteredData.length}`, 20, 30);
        doc.text(`Data: ${new Date().toLocaleDateString('pt-BR')}`, 20, 40);
        
        // Preparar dados para a tabela
        const tableData = filteredData.map(row => 
          headers.map(header => {
            const value = row[header];
            return typeof value === 'number' && value > 1000 
              ? value.toLocaleString('pt-BR')
              : String(value || '');
          })
        );
        
        // Adicionar tabela
        (doc as any).autoTable({
          head: [headers],
          body: tableData,
          startY: 50,
          styles: { fontSize: 8 },
          headStyles: { fillColor: [63, 81, 181] },
          margin: { top: 60 }
        });
        
        doc.save(`${fileName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
        
        toast({
          title: "Arquivo exportado!",
          description: `${filteredData.length} registros exportados para "${fileName}.pdf"`
        });
      } else if (format === 'xlsx') {
        // Exportar como XLSX
        const worksheet = XLSX.utils.json_to_sheet(filteredData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Estratégia");
        XLSX.writeFile(workbook, `${fileName.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`);
        
        toast({
          title: "Arquivo exportado!",
          description: `${filteredData.length} registros exportados para "${fileName}.xlsx"`
        });
      } else if (format === 'csv') {
        // Exportar como CSV
        const csvContent = [
          headers.join(','), // Cabeçalho
          ...filteredData.map(row => 
            headers.map(header => {
              const value = row[header];
              // Adicionar aspas se o valor contém vírgula ou quebra de linha
              if (typeof value === 'string' && (value.includes(',') || value.includes('\n'))) {
                return `"${value.replace(/"/g, '""')}"`;
              }
              return value;
            }).join(',')
          )
        ].join('\n');

        // Criar e baixar arquivo CSV
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        if (link.download !== undefined) {
          const url = URL.createObjectURL(blob);
          link.setAttribute('href', url);
          link.setAttribute('download', `${fileName.replace(/[^a-zA-Z0-9]/g, '_')}.csv`);
          link.style.visibility = 'hidden';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
        
        toast({
          title: "Arquivo exportado!",
          description: `${filteredData.length} registros exportados para "${fileName}.csv"`
        });
      }
    } catch (error) {
      console.error('Erro na exportação:', error);
      toast({
        title: "Erro na exportação",
        description: "Ocorreu um erro ao gerar o arquivo. Tente novamente.",
        variant: "destructive"
      });
    }
  };

  const clearAllFilters = () => {
    setSelectedFilters([]); // Limpar todos os filtros
    setValorMinimo("");
    setValorMaximo("");
    setAtrasoMinimo("");
    setAtrasoMaximo("");
    setApenasComWhatsapp(false);
    
    toast({
      title: "Filtros limpos",
      description: "Todos os filtros foram removidos"
    });
  };

  const getSelectedFilterData = () => {
    // Usar dados importados se disponíveis, senão usar mensagens processadas
    let sourceData: any[] = importedData.length > 0 ? importedData : messagesSent;

    if (sourceData.length === 0) {
      return [];
    }

    // Aplicar filtro de valor se definido
    if (valorMinimo || valorMaximo) {
      sourceData = sourceData.filter(row => {
        const valor = 'valor' in row ? row.valor : ('valorAtualizado' in row ? row.valorAtualizado : 0);
        const minimo = valorMinimo ? parseFloat(valorMinimo) : 0;
        const maximo = valorMaximo ? parseFloat(valorMaximo) : Infinity;
        return valor >= minimo && valor <= maximo;
      });
    }

    // Aplicar filtro de atraso se definido
    if (atrasoMinimo || atrasoMaximo) {
      sourceData = sourceData.filter(row => {
        const atraso = row.atraso || 0;
        const minimo = atrasoMinimo ? parseInt(atrasoMinimo) : 0;
        const maximo = atrasoMaximo ? parseInt(atrasoMaximo) : Infinity;
        return atraso >= minimo && atraso <= maximo;
      });
    }

    // Aplicar filtro de WhatsApp se selecionado
    if (apenasComWhatsapp) {
      sourceData = sourceData.filter(row => {
        // Para dados importados, verificar se tem WhatsApp baseado no scoreWhatsapp
        if ('scoreWhatsapp' in row && row.scoreWhatsapp > 0) {
          return true;
        }
        // Para mensagens processadas, verificar possuiWhatsapp
        if ('possuiWhatsapp' in row && row.possuiWhatsapp === true) {
          return true;
        }
        return false;
      });
    }

    return sourceData.map(row => {
      const filteredRow: Record<string, any> = {};
      selectedFilters.forEach(filterId => {
        const filter = availableFilters.find(f => f.id === filterId);
        if (filter) {
          // Mapear os IDs para os dados reais
          switch (filterId) {
            case "telefone":
              filteredRow[filter.label] = row.telefone;
              break;
            case "cliente":
              filteredRow[filter.label] = row.cliente;
              break;
            case "cpfCnpj":
              console.log('CPF/CNPJ DEBUG - row:', row);
              // Para pesquisas - usar campo limpo/formatado
              filteredRow[filter.label] = row.cpf_cnpj || row.cpfCnpj || '';
              console.log('CPF/CNPJ final:', filteredRow[filter.label]);
              break;
            case "atraso":
              filteredRow[filter.label] = row.atraso || 0;
              break;
            case "valor":
              filteredRow[filter.label] = 'valor' in row ? row.valor : ('valorAtualizado' in row ? row.valorAtualizado : 0);
              break;
            case "scoreWhatsapp":
              filteredRow[filter.label] = row.scoreWhatsapp || 0;
              break;
            case "contrato":
              filteredRow[filter.label] = row.contrato || '';
              break;
            case "vencimento":
              let vencimento = row.vencimento;
              if (vencimento) {
                // Se já está no formato dd/mm/aaaa correto, manter
                if (typeof vencimento === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(vencimento)) {
                  filteredRow[filter.label] = vencimento;
                } else if (typeof vencimento === 'string' && /^\d+$/.test(vencimento)) {
                  // Converter número serial do Excel (como string) para data
                  const serialNumber = parseInt(vencimento);
                  if (serialNumber > 1000) {
                    // Fórmula correta para converter serial do Excel para data
                    const excelEpoch = new Date(1900, 0, 1); // 1 de janeiro de 1900
                    const date = new Date(excelEpoch.getTime() + (serialNumber - 2) * 24 * 60 * 60 * 1000);
                    filteredRow[filter.label] = date.toLocaleDateString('pt-BR');
                  } else {
                    filteredRow[filter.label] = vencimento;
                  }
                } else if (typeof vencimento === 'number' && vencimento > 1000) {
                  // Converter número serial do Excel para data
                  const excelEpoch = new Date(1900, 0, 1);
                  const date = new Date(excelEpoch.getTime() + (vencimento - 2) * 24 * 60 * 60 * 1000);
                  filteredRow[filter.label] = date.toLocaleDateString('pt-BR');
                } else {
                  // Tentar converter como data normal
                  const date = new Date(vencimento);
                  if (!isNaN(date.getTime())) {
                    filteredRow[filter.label] = date.toLocaleDateString('pt-BR');
                  } else {
                    filteredRow[filter.label] = vencimento;
                  }
                }
              } else {
                filteredRow[filter.label] = '';
              }
              break;
            case "riscoTotal":
              filteredRow[filter.label] = 'riscoTotal' in row ? row.riscoTotal : 0;
              break;
            case "valorAtualizado":
              filteredRow[filter.label] = 'valorAtualizado' in row ? row.valorAtualizado : 0;
              break;
            case "valorAtualizadoRiscoTotal":
              filteredRow[filter.label] = 'valorAtualizadoRiscoTotal' in row ? row.valorAtualizadoRiscoTotal : 0;
              break;
            case "cpfCnpjDisparo":
              console.log('CPF/CNPJ DISPARO DEBUG - row keys:', Object.keys(row));
              console.log('CPF/CNPJ DISPARO DEBUG - cpf_cnpj_disparo:', row.cpf_cnpj_disparo);
              console.log('CPF/CNPJ DISPARO DEBUG - cpfCnpjDisparo:', row.cpfCnpjDisparo);
              // Manter texto exato como foi importado (com prefixos/palavras)
              filteredRow[filter.label] = String(row.cpf_cnpj_disparo || row.cpfCnpjDisparo || '');
              console.log('CPF/CNPJ DISPARO final:', filteredRow[filter.label]);
              break;
            case "valorMenos30":
              filteredRow[filter.label] = 'valorMenos30' in row ? row.valorMenos30 : 0;
              break;
            case "riscoTotalMenos30":
              filteredRow[filter.label] = 'riscoTotalMenos30' in row ? row.riscoTotalMenos30 : 0;
              break;
            default:
              filteredRow[filter.label] = "-";
          }
        }
      });
      return filteredRow;
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Estratégias Personalizadas</h1>
          <p className="text-muted-foreground">
            Monte relatórios personalizados com filtros configuráveis
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={savedStrategies.length === 0}>
                <FolderOpen className="w-4 h-4 mr-2" />
                Estratégias
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Estratégias Salvas</DialogTitle>
                <DialogDescription>
                  Selecione uma estratégia para carregar ou gerencie suas estratégias salvas
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {savedStrategies.map((strategy) => (
                  <Card key={strategy.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold">{strategy.name}</h4>
                        <div className="flex flex-wrap gap-1 mt-2">
                          <Badge variant="outline">{strategy.selected_filters?.length || 0} campos</Badge>
                          {strategy.valor_minimo && (
                            <Badge variant="secondary">Valor: {strategy.valor_minimo}+</Badge>
                          )}
                          {strategy.atraso_minimo && (
                            <Badge variant="secondary">Atraso: {strategy.atraso_minimo}+ dias</Badge>
                          )}
                          {strategy.apenas_com_whatsapp && (
                            <Badge variant="secondary">WhatsApp</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Criada em {new Date(strategy.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => loadStrategy(strategy)}
                          className="bg-gradient-primary text-white"
                        >
                          Carregar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openDeleteConfirmation(strategy.id, strategy.name)}
                          className="text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
                {savedStrategies.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    Nenhuma estratégia salva ainda
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
          
          <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={openSaveDialog}>
                <Save className="w-4 h-4 mr-2" />
                Salvar estratégia
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Salvar Estratégia</DialogTitle>
                <DialogDescription>
                  Digite um nome para salvar sua estratégia personalizada
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="strategy-name">Nome da Estratégia</Label>
                  <Input
                    id="strategy-name"
                    placeholder="Ex: Estratégia Atraso Alto"
                    value={newStrategyName}
                    onChange={(e) => setNewStrategyName(e.target.value)}
                    className="mt-1"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        saveStrategy();
                      }
                    }}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsSaveDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    onClick={saveStrategy} 
                    disabled={isLoading || !newStrategyName.trim()}
                    className="bg-gradient-primary text-white"
                  >
                    {isLoading ? "Salvando..." : "Salvar"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          <Button variant="outline" onClick={() => setConfirmClearOpen(true)} className="text-muted-foreground hover:text-foreground">
            <RotateCcw className="w-4 h-4 mr-2" />
            Limpar Filtros
          </Button>
          <Button 
            variant="outline" 
            onClick={() => {
              if (getSelectedFilterData().length === 0) {
                toast({
                  title: "Erro na exportação",
                  description: "Nenhum dado disponível para exportar. Configure os filtros primeiro.",
                  variant: "destructive"
                });
                return;
              }
              setExportModalOpen(true);
            }}
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      <div className={`grid gap-6 transition-all duration-300 ${isFiltersCollapsed ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'}`}>
        {/* Configuração de Filtros */}
        {!isFiltersCollapsed && (
          <div className="lg:col-span-1">
            <Card className="bg-card/80 backdrop-blur-xl border-border/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Filter className="w-5 h-5" />
                    <div>
                      <CardTitle>Configurar Filtros</CardTitle>
                      <CardDescription>
                        Selecione os campos para o relatório personalizado
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsFiltersCollapsed(!isFiltersCollapsed)}
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
              {/* Filtros Numéricos */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Filtros de Valores</h3>
                
                {/* Filtro de Valor */}
                <Card className="p-4 bg-muted/20">
                  <div className="flex items-center gap-2 mb-3">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <h4 className="font-medium">Valor do Débito</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="valor-minimo" className="text-xs">Mínimo</Label>
                      <Input
                        id="valor-minimo"
                        type="number"
                        placeholder="1000"
                        value={valorMinimo}
                        onChange={(e) => setValorMinimo(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="valor-maximo" className="text-xs">Máximo</Label>
                      <Input
                        id="valor-maximo"
                        type="number"
                        placeholder="5000"
                        value={valorMaximo}
                        onChange={(e) => setValorMaximo(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  {(valorMinimo || valorMaximo) && (
                    <Badge variant="secondary" className="flex items-center gap-1 w-fit mt-2">
                      <DollarSign className="w-3 h-3" />
                       {valorMinimo && valorMaximo 
                         ? `${valorMinimo} - ${valorMaximo}`
                         : valorMinimo 
                           ? `Acima de ${valorMinimo}`
                           : `Até ${valorMaximo}`
                       }
                    </Badge>
                  )}
                </Card>

                {/* Filtro de Atraso */}
                <Card className="p-4 bg-muted/20">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-orange-600" />
                    <h4 className="font-medium">Dias de Atraso</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="atraso-minimo" className="text-xs">Mínimo (dias)</Label>
                      <Input
                        id="atraso-minimo"
                        type="number"
                        placeholder="30"
                        value={atrasoMinimo}
                        onChange={(e) => setAtrasoMinimo(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="atraso-maximo" className="text-xs">Máximo (dias)</Label>
                      <Input
                        id="atraso-maximo"
                        type="number"
                        placeholder="90"
                        value={atrasoMaximo}
                        onChange={(e) => setAtrasoMaximo(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  {(atrasoMinimo || atrasoMaximo) && (
                    <Badge variant="secondary" className="flex items-center gap-1 w-fit mt-2">
                      <Clock className="w-3 h-3" />
                      {atrasoMinimo && atrasoMaximo 
                        ? `${atrasoMinimo} - ${atrasoMaximo} dias`
                        : atrasoMinimo 
                          ? `Acima de ${atrasoMinimo} dias`
                          : `Até ${atrasoMaximo} dias`
                      }
                    </Badge>
                  )}
                </Card>
              </div>

              <Separator />

              {/* Filtro WhatsApp */}
              <div>
                <h3 className="font-semibold text-lg mb-3">Filtros de Contato</h3>
                <Card className="p-4 bg-muted/20">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="apenas-whatsapp"
                      checked={apenasComWhatsapp}
                      onCheckedChange={(checked) => setApenasComWhatsapp(checked === true)}
                    />
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-green-600" />
                      <Label htmlFor="apenas-whatsapp" className="text-sm font-medium">
                        Apenas clientes com WhatsApp ativo
                      </Label>
                    </div>
                  </div>
                  {apenasComWhatsapp && (
                    <Badge variant="secondary" className="flex items-center gap-1 w-fit mt-3">
                      <MessageCircle className="w-3 h-3" />
                      WhatsApp ativo
                    </Badge>
                  )}
                </Card>
              </div>

              <Separator />

              {/* Campos da Planilha */}
              <div>
                <h3 className="font-semibold text-lg mb-3">Campos do Relatório</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {availableFilters.map((filter) => (
                    <Card key={filter.id} className="p-3 bg-muted/10">
                      <div className="flex items-center space-x-3">
                         <Checkbox
                           id={filter.id}
                           checked={selectedFilters.includes(filter.id)}
                           onCheckedChange={() => handleFilterToggle(filter.id)}
                         />
                         <Label
                           htmlFor={filter.id}
                           className="text-sm flex-1"
                         >
                           {filter.label}
                         </Label>
                         {filter.suggested && (
                           <Badge variant="default" className="text-xs bg-blue-500">
                             Sugerido
                           </Badge>
                         )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Resumo dos Filtros Ativos */}
              <div>
                <h3 className="font-semibold text-lg mb-3">Resumo dos Filtros</h3>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {selectedFilters.map((filterId) => {
                      const filter = availableFilters.find(f => f.id === filterId);
                      return filter ? (
                        <Badge
                          key={filterId}
                          variant={filter.required ? "default" : filter.suggested ? "default" : "outline"}
                          className={`text-xs ${
                            filter.required 
                              ? "bg-primary text-primary-foreground" 
                              : filter.suggested 
                                ? "bg-blue-500 text-white" 
                                : ""
                          }`}
                        >
                          {filter.label}
                          {filter.required && <Phone className="w-3 h-3 ml-1" />}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                  
                  {/* Filtros de Valor e Atraso */}
                  <div className="flex flex-wrap gap-2">
                    {(valorMinimo || valorMaximo) && (
                      <Badge variant="secondary" className="text-xs">
                        <DollarSign className="w-3 h-3 mr-1" />
                         {valorMinimo && valorMaximo 
                           ? `${valorMinimo} - ${valorMaximo}`
                           : valorMinimo 
                             ? `> ${valorMinimo}`
                             : `< ${valorMaximo}`
                         }
                      </Badge>
                    )}
                    {(atrasoMinimo || atrasoMaximo) && (
                      <Badge variant="secondary" className="text-xs">
                        <Clock className="w-3 h-3 mr-1" />
                        {atrasoMinimo && atrasoMaximo 
                          ? `${atrasoMinimo}-${atrasoMaximo} dias`
                          : atrasoMinimo 
                            ? `>${atrasoMinimo} dias`
                            : `<${atrasoMaximo} dias`
                        }
                      </Badge>
                    )}
                    {apenasComWhatsapp && (
                      <Badge variant="secondary" className="text-xs">
                        <MessageCircle className="w-3 h-3 mr-1" />
                        WhatsApp ativo
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Visualização do Relatório */}
        <div className={`${isFiltersCollapsed ? 'col-span-1' : 'lg:col-span-2'}`}>
          <Card className="bg-card/80 backdrop-blur-xl border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  <div>
                    <CardTitle>Prévia do Relatório</CardTitle>
                    <CardDescription>
                      Visualização dos dados com os filtros selecionados
                    </CardDescription>
                  </div>
                </div>
                {isFiltersCollapsed && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsFiltersCollapsed(!isFiltersCollapsed)}
                    className="flex items-center gap-2"
                  >
                    <ChevronRight className="h-4 w-4" />
                    Mostrar Filtros
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
                {getSelectedFilterData().length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">
                        {getSelectedFilterData().length} registros encontrados
                      </Badge>
                      <div className="flex gap-2">
                        <Badge variant="secondary">
                          {selectedFilters.length} campos selecionados
                        </Badge>
                        {apenasComWhatsapp && (
                          <Badge variant="outline" className="flex items-center gap-1">
                            <MessageCircle className="w-3 h-3" />
                            WhatsApp
                          </Badge>
                        )}
                        {(atrasoMinimo || atrasoMaximo) && (
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {atrasoMinimo && atrasoMaximo 
                              ? `${atrasoMinimo}-${atrasoMaximo} dias`
                              : atrasoMinimo 
                                ? `>${atrasoMinimo} dias`
                                : `<${atrasoMaximo} dias`
                            }
                          </Badge>
                        )}
                        {(valorMinimo || valorMaximo) && (
                          <Badge variant="outline" className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                             {valorMinimo && valorMaximo 
                               ? `${valorMinimo} - ${valorMaximo}`
                               : valorMinimo 
                                 ? `> ${valorMinimo}`
                                 : `< ${valorMaximo}`
                             }
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {selectedFilters.map((filterId) => {
                              const filter = availableFilters.find(f => f.id === filterId);
                              return filter ? (
                                <TableHead key={filterId} className="whitespace-nowrap">
                                  {filter.label}
                                </TableHead>
                              ) : null;
                            })}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getSelectedFilterData()
                            .slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage)
                            .map((row, index) => (
                            <TableRow key={index}>
                              {Object.values(row).map((value, cellIndex) => (
                                <TableCell key={cellIndex} className="whitespace-nowrap">
                                   {typeof value === 'number' && value > 1000 
                                     ? value.toLocaleString('pt-BR')
                                     : value
                                   }
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Navigation */}
                    {Math.ceil(getSelectedFilterData().length / itemsPerPage) > 1 && (
                      <div className="flex items-center justify-center gap-4 pt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                          disabled={currentPage === 0}
                          className="flex items-center gap-2"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Anterior
                        </Button>
                        <span className="text-sm text-muted-foreground">
                          Página {currentPage + 1} de {Math.ceil(getSelectedFilterData().length / itemsPerPage)}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.min(Math.ceil(getSelectedFilterData().length / itemsPerPage) - 1, prev + 1))}
                          disabled={currentPage === Math.ceil(getSelectedFilterData().length / itemsPerPage) - 1}
                          className="flex items-center gap-2"
                        >
                          Próxima
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {importedData.length === 0 && messagesSent.length === 0 
                    ? "Nenhuma base de dados foi importada. Importe uma base primeiro para criar estratégias."
                    : "Selecione pelo menos um filtro para gerar o relatório"
                  }
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmationDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        onConfirm={handleDeleteStrategy}
        title="Deseja excluir?"
        description={`A estratégia "${strategyToDelete?.name}" será excluída permanentemente.`}
      />

      <ConfirmationDialog
        open={confirmClearOpen}
        onOpenChange={setConfirmClearOpen}
        onConfirm={clearAllFilters}
        title="Deseja limpar os filtros?"
        description="Todos os filtros configurados serão removidos."
        variant="default"
      />

      <ExportStrategyModal
        open={exportModalOpen}
        onOpenChange={setExportModalOpen}
        onExport={handleExportStrategy}
      />
    </div>
  );
};

export default Strategies;