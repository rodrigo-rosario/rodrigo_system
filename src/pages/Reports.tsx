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
  CalendarIcon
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
    temTelefone: "todos" // "sim", "nao", "todos"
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
      temTelefone: "todos"
    });
  };

  const report1Data = generateReport1Data();
  const report2Data = generateReport2Data();
  const report3Data = generateReport3Data();

  const ReportTable = ({ data, title }: { data: any[], title: string }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="text-center p-4 bg-background/30 rounded-lg">
          <p className="text-2xl font-bold text-primary">
            {data.reduce((sum, item) => sum + item.quantidade, 0).toLocaleString()}
          </p>
          <p className="text-sm text-muted-foreground">Total de Disparos</p>
        </div>
        <div className="text-center p-4 bg-background/30 rounded-lg">
          <p className="text-2xl font-bold text-success">
            {data.reduce((sum, item) => sum + item.valorTotal, 0).toLocaleString()}
          </p>
          <p className="text-sm text-muted-foreground">Valor Total</p>
        </div>
        <div className="text-center p-4 bg-background/30 rounded-lg">
          <p className="text-2xl font-bold text-warning">
            {data.length > 0 ? (data.reduce((sum, item) => sum + item.ticketMedio, 0) / data.length).toLocaleString() : '0'}
          </p>
          <p className="text-sm text-muted-foreground">Ticket Médio</p>
        </div>
      </div>

      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="p-4 bg-background/30 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <Badge variant="outline" className="font-mono">
                {item.faixa}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {item.quantidade} disparos
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Quantidade</p>
                <p className="font-semibold">{item.quantidade}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Valor Total</p>
                <p className="font-semibold">{item.valorTotal.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Ticket Médio</p>
                <p className="font-semibold">{item.ticketMedio.toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Botão de exportar para cada relatório */}
      <div className="mt-4">
        <Button 
          onClick={() => exportReport(data, title)}
          className="w-full"
          disabled={data.length === 0}
        >
          <Download className="h-4 w-4 mr-2" />
          Exportar {title}
        </Button>
      </div>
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

        <Card className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200 cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Registro de Envio</h3>
                <p className="text-sm text-muted-foreground">Log de disparos</p>
              </div>
            </div>
            <Dialog open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  disabled={importedData.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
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
                            // Garantir que a data seja preservada no timezone de São Paulo
                            const saoPauloDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
                            setSelectedDate(saoPauloDate);
                          } else {
                            setSelectedDate(undefined);
                          }
                        }}
                        disabled={(date) => {
                          // Só permitir datas que tenham dados importados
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

                  {/* Mostrar datas disponíveis */}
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