import { useState } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  FileText,
  Download,
  Calendar,
  BarChart3,
  DollarSign,
  Filter,
  Phone,
  PhoneOff,
  CalendarIcon,
  Image,
  ChevronDown
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Reports() {
  const { messagesSent, importedData } = useData();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("report1");
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  
  // Estados dos filtros
  const [filters, setFilters] = useState({
    atrasoMin: "",
    atrasoMax: "",
    valorMin: "",
    valorMax: "",
    temTelefone: "todos", // "sim", "nao", "todos"
    selectedDelayRanges: [] as string[]
  });

  // Função para aplicar filtros
  const applyFilters = (data: any[]) => {
    return data.filter(item => {
      // Filtro de atraso
      if (filters.atrasoMin && item.atraso < parseInt(filters.atrasoMin)) return false;
      if (filters.atrasoMax && item.atraso > parseInt(filters.atrasoMax)) return false;
      
      // Filtro de valor
      if (filters.valorMin && item.valorAtualizado < parseFloat(filters.valorMin)) return false;
      if (filters.valorMax && item.valorAtualizado > parseFloat(filters.valorMax)) return false;
      
      // Filtro de telefone
      if (filters.temTelefone === "sim" && (!item.telefone || item.telefone.trim() === "")) return false;
      if (filters.temTelefone === "nao" && (item.telefone && item.telefone.trim() !== "")) return false;
      
      return true;
    });
  };

  // Relatório 1: Faixas de 1 a 7 dias
  const generateReport1Data = () => {
    const days = [1, 2, 3, 4, 5, 6, 7];
    const filteredMessages = applyFilters(messagesSent);
    
    return days.map(day => {
      const messagesInDay = filteredMessages.filter(msg => msg.atraso === day);
      const valorTotal = messagesInDay.reduce((sum, msg) => sum + msg.valorAtualizado, 0);
      const quantidade = messagesInDay.length;
      const ticketMedio = quantidade > 0 ? valorTotal / quantidade : 0;

      return {
        faixa: `${day} dia${day > 1 ? 's' : ''}`,
        quantidade,
        valorTotal,
        ticketMedio
      };
    });
  };

  // Relatório 2: Faixas de 8 a 30 dias
  const generateReport2Data = () => {
    const days = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28, 30];
    const filteredMessages = applyFilters(messagesSent);
    
    return days.map(day => {
      const messagesInDay = filteredMessages.filter(msg => msg.atraso === day);
      const valorTotal = messagesInDay.reduce((sum, msg) => sum + msg.valorAtualizado, 0);
      const quantidade = messagesInDay.length;
      const ticketMedio = quantidade > 0 ? valorTotal / quantidade : 0;

      return {
        faixa: `${day} dias`,
        quantidade,
        valorTotal,
        ticketMedio
      };
    });
  };

  // Relatório 3: Faixas de 31-365+ dias
  const generateReport3Data = () => {
    const ranges = [
      { label: "31-60 dias", min: 31, max: 60 },
      { label: "61-90 dias", min: 61, max: 90 },
      { label: "91-120 dias", min: 91, max: 120 },
      { label: "121-350 dias", min: 121, max: 350 },
      { label: "351-9999+ dias", min: 351, max: 9999 }
    ];

    const filteredMessages = applyFilters(messagesSent);

    return ranges.map(range => {
      const messagesInRange = filteredMessages.filter(msg => 
        msg.atraso >= range.min && msg.atraso <= range.max
      );
      const valorTotal = messagesInRange.reduce((sum, msg) => sum + msg.valorAtualizado, 0);
      const quantidade = messagesInRange.length;
      const ticketMedio = quantidade > 0 ? valorTotal / quantidade : 0;

      return {
        faixa: range.label,
        quantidade,
        valorTotal,
        ticketMedio
      };
    });
  };

  const exportReport = (reportData: any[], reportName: string) => {
    if (reportData.length === 0) {
      toast({
        title: "Nenhum dado para exportar",
        description: "Não há dados suficientes para gerar o relatório.",
        variant: "destructive",
      });
      return;
    }

    // Importar XLSX dinamicamente
    import('xlsx').then((XLSX) => {
      const headers = ["Faixa", "Quantidade de Disparos", "Valor Total", "Ticket Médio"];
      const data = [
        headers,
        ...reportData.map(row => [
          row.faixa,
          row.quantidade,
          row.valorTotal,
          row.ticketMedio
        ])
      ];

      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, reportName);
      
      XLSX.writeFile(wb, `${reportName}_${new Date().toISOString().split('T')[0]}.xlsx`);

      toast({
        title: "Relatório exportado",
        description: `${reportName} foi exportado com sucesso.`,
      });
    });
  };

  // Função para exportar relatório em PNG
  const exportReportAsPNG = async (reportData: any[], reportName: string) => {
    if (reportData.length === 0) {
      toast({
        title: "Nenhum dado para exportar",
        description: "Não há dados suficientes para gerar o relatório.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Importar html2canvas dinamicamente
      const html2canvas = await import('html2canvas');

      // Criar elemento temporário para renderizar o relatório
      const reportElement = document.createElement('div');
      reportElement.style.position = 'absolute';
      reportElement.style.left = '-9999px';
      reportElement.style.width = '2800px';
      reportElement.style.height = '1600px';
      reportElement.style.backgroundColor = '#ffffff';
      reportElement.style.padding = '40px';
      reportElement.style.fontFamily = 'Inter, system-ui, sans-serif';

      // Criar o conteúdo do relatório
      reportElement.innerHTML = `
        <div style="height: 100%; display: flex; flex-direction: column;">
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-size: 48px; font-weight: bold; color: #1a1a1a; margin: 0;">${reportName}</h1>
            <p style="font-size: 24px; color: #666; margin: 20px 0 0 0;">Gerado em ${new Date().toLocaleDateString('pt-BR')}</p>
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px;">
            <div style="text-align: center; padding: 30px; background: #f8f9fa; border-radius: 12px;">
              <p style="font-size: 36px; font-weight: bold; color: #059669; margin: 0;">
                R$ ${reportData.reduce((sum, item) => sum + item.valorTotal, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
              <p style="font-size: 18px; color: #666; margin: 10px 0 0 0;">Valor Total</p>
            </div>
            <div style="text-align: center; padding: 30px; background: #f8f9fa; border-radius: 12px;">
              <p style="font-size: 36px; font-weight: bold; color: #d97706; margin: 0;">
                R$ ${reportData.length > 0 ? (reportData.reduce((sum, item) => sum + item.ticketMedio, 0) / reportData.length).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}
              </p>
              <p style="font-size: 18px; color: #666; margin: 10px 0 0 0;">Ticket Médio</p>
            </div>
          </div>
          
          <div style="flex: 1; overflow: hidden;">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(600px, 1fr)); gap: 20px;">
              ${reportData.map(item => `
                <div style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); border: 1px solid #dee2e6; border-radius: 12px; padding: 24px; position: relative; overflow: hidden;">
                  <div style="position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #3b82f6, #8b5cf6);"></div>
                  
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
                    <div style="display: flex; align-items: center; gap: 16px;">
                      <div style="background: #3b82f6; color: white; padding: 8px 16px; border-radius: 8px; font-family: monospace; font-size: 14px; font-weight: bold;">
                        ${item.faixa}
                      </div>
                      <div>
                        <div style="display: flex; align-items: baseline; gap: 8px;">
                          <span style="font-size: 28px; font-weight: bold; color: #1a1a1a;">
                            ${item.quantidade}
                          </span>
                          <span style="font-size: 14px; color: #666; font-weight: 500;">
                            cliente${item.quantidade !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <div style="font-size: 12px; color: #666; opacity: 0.7;">
                          Período de atraso
                        </div>
                      </div>
                    </div>
                    
                    <div style="text-align: right;">
                      <div style="margin-bottom: 8px;">
                        <p style="font-size: 18px; font-weight: bold; color: #059669; margin: 0;">
                          R$ ${item.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                        <p style="font-size: 12px; color: #666; opacity: 0.7; margin: 2px 0 0 0;">Valor total</p>
                      </div>
                      <div>
                        <p style="font-size: 14px; font-weight: 600; color: #d97706; margin: 0;">
                          R$ ${item.ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                        <p style="font-size: 12px; color: #666; opacity: 0.7; margin: 2px 0 0 0;">Ticket médio</p>
                      </div>
                    </div>
                  </div>
                  
                  <div style="height: 4px; background: #e5e7eb; border-radius: 2px; overflow: hidden;">
                    <div style="height: 100%; background: linear-gradient(90deg, #3b82f6, #8b5cf6); border-radius: 2px; width: ${Math.min((item.quantidade / Math.max(...reportData.map(d => d.quantidade))) * 100, 100)}%; transition: width 0.5s ease;"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      // Adicionar ao DOM temporariamente
      document.body.appendChild(reportElement);

      // Aguardar um frame para garantir que o elemento foi renderizado
      await new Promise(resolve => requestAnimationFrame(resolve));

      // Capturar como canvas
      const canvas = await html2canvas.default(reportElement, {
        width: 2800,
        height: 1600,
        scale: 1,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      // Remover elemento temporário
      document.body.removeChild(reportElement);

      // Converter para blob e fazer download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${reportName}_${new Date().toISOString().split('T')[0]}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);

          toast({
            title: "Relatório exportado",
            description: `${reportName} foi exportado como PNG com sucesso.`,
          });
        }
      }, 'image/png');

    } catch (error) {
      console.error('Erro ao exportar PNG:', error);
      toast({
        title: "Erro na exportação",
        description: "Não foi possível exportar o relatório como PNG.",
        variant: "destructive",
      });
    }
  };

  // Função para obter datas de importação disponíveis
  const getAvailableImportDates = () => {
    const datasByDate = importedData.reduce((acc, item) => {
      const importDate = new Date(item.dataEnvio).toDateString();
      if (!acc[importDate]) {
        acc[importDate] = [];
      }
      acc[importDate].push(item);
      return acc;
    }, {} as Record<string, any[]>);

    return Object.keys(datasByDate).map(dateStr => new Date(dateStr)).sort((a, b) => b.getTime() - a.getTime());
  };

  const exportRegistroEnvioByDate = (selectedDate: Date) => {
    if (!selectedDate) {
      toast({
        title: "Data não selecionada",
        description: "Por favor, selecione uma data para exportar.",
        variant: "destructive",
      });
      return;
    }

    // Filtrar dados pela data selecionada
    const selectedDateStr = selectedDate.toDateString();
    const recordsForDate = importedData.filter(item => 
      new Date(item.dataEnvio).toDateString() === selectedDateStr
    );

    if (recordsForDate.length === 0) {
      toast({
        title: "Nenhum dado encontrado",
        description: "Não há dados importados para a data selecionada.",
        variant: "destructive",
      });
      return;
    }

    // Importar XLSX dinamicamente
    import('xlsx').then((XLSX) => {
      const headers = ["CPF/CNPJ", "CONTRATO", "DATA E HORA", "EVENTO", "DESCRIÇÃO", "OPERADOR"];
      const importDate = selectedDate.toLocaleDateString('pt-BR');
      const fixedDateTime = `${importDate} 10:00:00`;
      
      const data = [
        headers,
        ...recordsForDate.map(record => [
          record.cpfCnpj,                    // CPF/CNPJ - preencher
          "",                                // CONTRATO - em branco
          fixedDateTime,                     // DATA E HORA - data da importação + 10:00
          "Envio em massa de WhatsApp",     // EVENTO
          "",                                // DESCRIÇÃO - em branco
          ""                                 // OPERADOR - em branco
        ])
      ];

      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Registro de Envio");
      
      const fileName = `registro_envio_${importDate.replace(/\//g, '-')}.xlsx`;
      XLSX.writeFile(wb, fileName);

      toast({
        title: "Registro de envio exportado",
        description: `Arquivo Excel com ${recordsForDate.length} registros da data ${importDate} foi exportado.`,
      });
      
      setIsDatePickerOpen(false);
      setSelectedDate(undefined);
    });
  };

  // Função para exportar telefones da block list
  const exportBlockList = () => {
    const blockedContacts = JSON.parse(localStorage.getItem('blockedContacts') || '[]');
    const blockedNumbers = new Set(blockedContacts.map((contact: any) => contact.telefone || ''));
    const blockedMessages = messagesSent.filter(msg => 
      blockedNumbers.has(msg.telefone)
    );
    
    if (blockedMessages.length === 0) {
      toast({
        title: "Nenhum cliente bloqueado",
        description: "Não há clientes bloqueados para exportar.",
        variant: "destructive",
      });
      return;
    }

    // Importar XLSX dinamicamente
    import('xlsx').then((XLSX) => {
      const headers = ["Atraso", "CNPJ/CPF", "Nome", "Telefone", "Coordenador", "Supervisor", "Vendedor"];
      const data = [
        headers,
        ...blockedMessages.map(msg => {
          // Buscar os dados do contato bloqueado no arquivo de block list
          const blockedContact = blockedContacts.find((contact: any) => contact.telefone === msg.telefone);
          
          return [
            msg.atraso,
            msg.cpfCnpjDisparo,
            msg.cliente,
            msg.telefone,
            blockedContact?.coordenador || "N/A",
            blockedContact?.supervisor || "N/A",
            blockedContact?.vendedor || "N/A"
          ];
        })
      ];

      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Block List");
      
      XLSX.writeFile(wb, `telefones_block_list_${new Date().toISOString().split('T')[0]}.xlsx`);

      toast({
        title: "Block list exportada",
        description: `${blockedMessages.length} clientes bloqueados foram exportados.`,
      });
    });
  };

  const resetFilters = () => {
    setFilters({
      atrasoMin: "",
      atrasoMax: "",
      valorMin: "",
      valorMax: "",
      temTelefone: "todos",
      selectedDelayRanges: []
    });
  };

  const report1Data = generateReport1Data();
  const report2Data = generateReport2Data();
  const report3Data = generateReport3Data();

  const ReportTable = ({ data, title }: { data: any[], title: string }) => (
    <div className="space-y-4">
      {/* Resumo compacto */}
      <div className="grid grid-cols-2 gap-3">
        <div className="text-center p-3 bg-background/20 rounded-md">
          <p className="text-lg font-bold text-success">
            R$ {data.reduce((sum, item) => sum + item.valorTotal, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-muted-foreground">Valor Total</p>
        </div>
        <div className="text-center p-3 bg-background/20 rounded-md">
          <p className="text-lg font-bold text-warning">
            R$ {data.length > 0 ? (data.reduce((sum, item) => sum + item.ticketMedio, 0) / data.length).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}
          </p>
          <p className="text-xs text-muted-foreground">Ticket Médio</p>
        </div>
      </div>

      {/* Lista moderna */}
      <div className="space-y-2">
        {data.map((item, index) => (
          <div 
            key={index} 
            className="group relative overflow-hidden bg-gradient-to-r from-background/40 to-background/20 backdrop-blur-sm border border-border/50 rounded-lg p-3 hover:from-background/60 hover:to-background/40 hover:border-border/80 transition-all duration-300 hover:shadow-md hover:scale-[1.01] animate-fade-in"
            style={{ animationDelay: `${index * 30}ms` }}
          >
            {/* Background gradient effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/3 to-accent/3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-md blur-sm opacity-15 group-hover:opacity-30 transition-opacity duration-300" />
                  <Badge variant="secondary" className="relative text-xs font-mono px-3 py-1.5 bg-background/80 backdrop-blur-sm border-0 shadow-sm">
                    {item.faixa}
                  </Badge>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                      {item.quantidade}
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">
                      cliente{item.quantidade !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground opacity-70">
                    Período de atraso
                  </div>
                </div>
              </div>
              
              <div className="text-right space-y-0.5">
                <div className="flex flex-col items-end">
                  <p className="text-sm font-bold text-success group-hover:scale-105 transition-transform duration-300">
                    R$ {item.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-muted-foreground opacity-70">Valor total</p>
                </div>
                <div className="flex flex-col items-end">
                  <p className="text-xs font-semibold text-warning">
                    R$ {item.ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-muted-foreground opacity-70">Ticket médio</p>
                </div>
              </div>
            </div>
            
            {/* Progress bar visual effect */}
            <div className="mt-2 h-0.5 bg-border/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500 group-hover:from-primary/80 group-hover:to-accent/80"
                style={{ 
                  width: `${Math.min((item.quantidade / Math.max(...data.map(d => d.quantidade))) * 100, 100)}%`,
                  transitionDelay: `${index * 80}ms`
                }}
              />
            </div>
          </div>
        ))}
      </div>
      
      {/* Botão de exportar com dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            className="w-full"
            variant="outline"
            disabled={data.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar {title}
            <ChevronDown className="h-4 w-4 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuItem onClick={() => exportReport(data, title)}>
            <FileText className="h-4 w-4 mr-2" />
            Exportar como Excel (.xlsx)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => exportReportAsPNG(data, title)}>
            <Image className="h-4 w-4 mr-2" />
            Exportar como PNG (2800x1600)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Relatórios Exportáveis
        </h1>
        <p className="text-muted-foreground">
          Gere relatórios detalhados por faixa de atraso e registros de envio
        </p>
      </div>

      {/* Filtros */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros para Exportação
          </CardTitle>
          <CardDescription>
            Configure os filtros para personalizar os relatórios
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Filtros de Atraso */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Faixa de Atraso (dias)</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Input
                    placeholder="Mínimo"
                    type="number"
                    value={filters.atrasoMin}
                    onChange={(e) => setFilters(prev => ({ ...prev, atrasoMin: e.target.value }))}
                  />
                </div>
                <div>
                  <Input
                    placeholder="Máximo"
                    type="number"
                    value={filters.atrasoMax}
                    onChange={(e) => setFilters(prev => ({ ...prev, atrasoMax: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* Filtros de Valor */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Faixa de Valor (R$)</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Input
                    placeholder="Mínimo"
                    type="number"
                    step="0.01"
                    value={filters.valorMin}
                    onChange={(e) => setFilters(prev => ({ ...prev, valorMin: e.target.value }))}
                  />
                </div>
                <div>
                  <Input
                    placeholder="Máximo"
                    type="number"
                    step="0.01"
                    value={filters.valorMax}
                    onChange={(e) => setFilters(prev => ({ ...prev, valorMax: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* Filtro de Telefone */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Possui Telefone</Label>
              <Select 
                value={filters.temTelefone} 
                onValueChange={(value) => setFilters(prev => ({ ...prev, temTelefone: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="sim">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Sim
                    </div>
                  </SelectItem>
                  <SelectItem value="nao">
                    <div className="flex items-center gap-2">
                      <PhoneOff className="h-4 w-4" />
                      Não
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="flex gap-3">
            <Button variant="outline" onClick={resetFilters}>
              Limpar Filtros
            </Button>
            <Badge variant="secondary" className="px-3 py-1">
              {applyFilters(messagesSent).length} registros filtrados
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Filtros aplicados */}
      {(filters.atrasoMin || filters.atrasoMax || filters.valorMin || filters.valorMax || filters.temTelefone !== "todos") && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle>Filtros Aplicados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {filters.atrasoMin && (
                <Badge variant="secondary">Atraso mín: {filters.atrasoMin} dias</Badge>
              )}
              {filters.atrasoMax && (
                <Badge variant="secondary">Atraso máx: {filters.atrasoMax} dias</Badge>
              )}
              {filters.valorMin && (
                <Badge variant="secondary">Valor mín: R$ {filters.valorMin}</Badge>
              )}
              {filters.valorMax && (
                <Badge variant="secondary">Valor máx: R$ {filters.valorMax}</Badge>
              )}
              {filters.temTelefone !== "todos" && (
                <Badge variant="secondary">
                  Telefone: {filters.temTelefone === "sim" ? "Possui" : "Não possui"}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Visualização prévia dos dados filtrados */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle>Visualização Prévia dos Dados Filtrados</CardTitle>
          <CardDescription>
            Dados que serão incluídos nos relatórios com base nos filtros aplicados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <p className="text-2xl font-bold text-primary">
                {applyFilters(messagesSent).length.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Total de Registros</p>
            </div>
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <p className="text-2xl font-bold text-success">
                R$ {applyFilters(messagesSent).reduce((sum, msg) => sum + msg.valorAtualizado, 0).toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Valor Total</p>
            </div>
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <p className="text-2xl font-bold text-warning">
                R$ {applyFilters(messagesSent).length > 0 
                  ? (applyFilters(messagesSent).reduce((sum, msg) => sum + msg.valorAtualizado, 0) / applyFilters(messagesSent).length).toLocaleString() 
                  : '0'}
              </p>
              <p className="text-sm text-muted-foreground">Ticket Médio</p>
            </div>
          </div>

          <Button 
            onClick={() => {
              const filteredData = applyFilters(messagesSent);
              if (filteredData.length === 0) {
                toast({
                  title: "Nenhum dado para exportar",
                  description: "Não há dados que atendam aos filtros aplicados.",
                  variant: "destructive",
                });
                return;
              }

              import('xlsx').then((XLSX) => {
                const headers = ["CPF/CNPJ", "Cliente", "Contrato", "Valor Atualizado", "Atraso", "Telefone"];
                const data = [
                  headers,
                  ...filteredData.map(msg => [
                    msg.cpfCnpjDisparo,
                    msg.cliente,
                    msg.contrato,
                    msg.valorAtualizado,
                    msg.atraso,
                    msg.telefone
                  ])
                ];

                const ws = XLSX.utils.aoa_to_sheet(data);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Dados Filtrados");
                
                XLSX.writeFile(wb, `dados_filtrados_${new Date().toISOString().split('T')[0]}.xlsx`);

                toast({
                  title: "Dados exportados",
                  description: `${filteredData.length} registros foram exportados.`,
                });
              });
            }}
            className="w-full"
            disabled={applyFilters(messagesSent).length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar Dados Filtrados
          </Button>
        </CardContent>
      </Card>

      {/* Export Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200 cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-destructive/10 rounded-lg">
                <PhoneOff className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <h3 className="font-semibold">Block List</h3>
                <p className="text-sm text-muted-foreground">Telefones bloqueados</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={exportBlockList}
              className="w-full"
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Registro de Envio</h3>
                <p className="text-sm text-muted-foreground">Log de disparos</p>
              </div>
            </div>

            {/* Filtros por Faixa de Dias em Atraso */}
            <div className="space-y-4 mb-6 border rounded-lg p-4 bg-background/50">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-foreground">Filtrar por Faixa de Dias em Atraso</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters(prev => ({ ...prev, selectedDelayRanges: [] }))}
                  disabled={!filters.selectedDelayRanges || filters.selectedDelayRanges.length === 0}
                  className="text-xs"
                >
                  Limpar Filtros
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {[
                  { value: "1-7", label: "1–7", sublabel: "dias", count: importedData.filter(m => m.atraso >= 1 && m.atraso <= 7).length },
                  { value: "8-30", label: "8–30", sublabel: "dias", count: importedData.filter(m => m.atraso >= 8 && m.atraso <= 30).length },
                  { value: "31-60", label: "31–60", sublabel: "dias", count: importedData.filter(m => m.atraso >= 31 && m.atraso <= 60).length },
                  { value: "61-120", label: "61–120", sublabel: "dias", count: importedData.filter(m => m.atraso >= 61 && m.atraso <= 120).length },
                  { value: "121+", label: "121+", sublabel: "dias", count: importedData.filter(m => m.atraso >= 121).length }
                ].map((range) => (
                  <div key={range.value} className="flex items-start space-x-2 p-3 border rounded-lg bg-background/80 hover:bg-background transition-colors">
                    <input
                      type="checkbox"
                      id={`delay-range-${range.value}`}
                      checked={filters.selectedDelayRanges?.includes(range.value) || false}
                      onChange={(e) => {
                        const isChecked = e.target.checked;
                        setFilters(prev => ({
                          ...prev,
                          selectedDelayRanges: isChecked
                            ? [...(prev.selectedDelayRanges || []), range.value]
                            : (prev.selectedDelayRanges || []).filter(r => r !== range.value)
                        }));
                      }}
                      className="mt-1 rounded border-border"
                    />
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor={`delay-range-${range.value}`}
                        className="block text-sm font-medium leading-tight cursor-pointer"
                      >
                        {range.label}
                      </label>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-xs text-muted-foreground">{range.sublabel}</span>
                        <span className="text-xs font-medium text-primary">({range.count})</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filters.selectedDelayRanges && filters.selectedDelayRanges.length > 0 && (
                <div className="pt-3 border-t">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-muted-foreground">Filtros ativos:</span>
                    {filters.selectedDelayRanges.map((range) => (
                      <Badge key={range} variant="default" className="text-xs">
                        {range} dias
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Resumo dos dados filtrados */}
            {(() => {
              const filteredLogData = importedData.filter(item => {
                if (!filters.selectedDelayRanges || filters.selectedDelayRanges.length === 0) return true;
                
                return filters.selectedDelayRanges.some(range => {
                  switch (range) {
                    case "1-7":
                      return item.atraso >= 1 && item.atraso <= 7;
                    case "8-30":
                      return item.atraso >= 8 && item.atraso <= 30;
                    case "31-60":
                      return item.atraso >= 31 && item.atraso <= 60;
                    case "61-120":
                      return item.atraso >= 61 && item.atraso <= 120;
                    case "121+":
                      return item.atraso >= 121;
                    default:
                      return false;
                  }
                });
              });

              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm">
                      <span className="font-medium">Total de registros: </span>
                      <Badge variant="outline">{filteredLogData.length}</Badge>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Valor total: </span>
                      <Badge variant="outline">
                        R$ {filteredLogData.reduce((sum, item) => sum + (item.valorAtualizado || 0), 0).toLocaleString()}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Dialog open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          disabled={importedData.length === 0}
                        >
                          <Calendar className="h-4 w-4 mr-2" />
                          Exportar por Data
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Escolher Data para Exportar</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="text-sm text-muted-foreground">
                            Selecione a data de importação que deseja exportar como registro de envio:
                          </div>
                          
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !selectedDate && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {selectedDate ? format(selectedDate, "dd/MM/yyyy") : "Selecione uma data"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <CalendarComponent
                                mode="single"
                                selected={selectedDate}
                                onSelect={(date) => {
                                  if (date) {
                                    const saoPauloDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
                                    setSelectedDate(saoPauloDate);
                                  } else {
                                    setSelectedDate(undefined);
                                  }
                                }}
                                disabled={(date) => {
                                  const availableDates = getAvailableImportDates();
                                  return !availableDates.some(availableDate => 
                                    availableDate.toDateString() === date.toDateString()
                                  );
                                }}
                                initialFocus
                                className={cn("p-3 pointer-events-auto")}
                              />
                            </PopoverContent>
                          </Popover>

                          <div className="text-sm">
                            <div className="font-medium mb-2">Datas disponíveis:</div>
                            <div className="space-y-1 max-h-32 overflow-y-auto">
                              {getAvailableImportDates().map((date) => (
                                <div 
                                  key={date.toISOString()} 
                                  className="text-xs text-muted-foreground bg-background/50 p-2 rounded cursor-pointer hover:bg-background/80"
                                  onClick={() => setSelectedDate(date)}
                                >
                                  {format(date, "dd/MM/yyyy")} - {importedData.filter(item => 
                                    new Date(item.dataEnvio).toDateString() === date.toDateString()
                                  ).length} registros
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              onClick={() => {
                                setIsDatePickerOpen(false);
                                setSelectedDate(undefined);
                              }}
                              className="flex-1"
                            >
                              Cancelar
                            </Button>
                            <Button 
                              onClick={() => selectedDate && exportRegistroEnvioByDate(selectedDate)}
                              disabled={!selectedDate}
                              className="flex-1"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Exportar
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Button 
                      size="sm" 
                      className="flex-1"
                      disabled={filteredLogData.length === 0}
                      onClick={() => {
                        // Exportar dados filtrados no formato solicitado
                        import('xlsx').then((XLSX) => {
                          const headers = ["CPF/CNPJ", "CONTRATO", "DATA E HORA", "EVENTO", "DESCRIÇÃO", "OPERADOR"];
                          const currentDate = new Date().toLocaleDateString('pt-BR');
                          const fixedDateTime = `${currentDate} 10:00:00`;
                          
                          const data = [
                            headers,
                            ...filteredLogData.map(item => [
                              item.cpfCnpj,                    // CPF/CNPJ - preenchido
                              "",                              // CONTRATO - em branco
                              fixedDateTime,                   // DATA E HORA - data de hoje + 10:00:00
                              "Envio em massa de WhatsApp",   // EVENTO
                              "",                              // DESCRIÇÃO - em branco
                              ""                               // OPERADOR - em branco
                            ])
                          ];

                          const ws = XLSX.utils.aoa_to_sheet(data);
                          const wb = XLSX.utils.book_new();
                          XLSX.utils.book_append_sheet(wb, ws, "Registro de Envio Filtrado");
                          
                          const fileName = `registro_envio_filtrado_${new Date().toISOString().split('T')[0]}.xlsx`;
                          XLSX.writeFile(wb, fileName);

                          toast({
                            title: "Exportação concluída",
                            description: `${filteredLogData.length} registros exportados com filtros aplicados.`,
                          });
                        });
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Exportar Filtrado ({filteredLogData.length})
                    </Button>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      </div>

      {/* Tabs para visualizar os relatórios */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="report1">1-7 dias</TabsTrigger>
          <TabsTrigger value="report2">8-30 dias</TabsTrigger>
          <TabsTrigger value="report3">31-365+ dias</TabsTrigger>
        </TabsList>

        <TabsContent value="report1" className="space-y-4">
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Relatório 1-7 dias
              </CardTitle>
              <CardDescription>
                Relatório por dias individuais de atraso
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ReportTable data={report1Data} title="Relatório 1 - 7 dias" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="report2" className="space-y-4">
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Relatório 8-30 dias
              </CardTitle>
              <CardDescription>
                Relatório por faixas específicas de atraso
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ReportTable data={report2Data} title="Relatório 8 - 30 dias" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="report3" className="space-y-4">
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Relatório 31-365+ dias
              </CardTitle>
              <CardDescription>
                Relatório por faixas estendidas de atraso
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ReportTable data={report3Data} title="Relatório 31 - 365+ dias" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

    </div>
  );
}