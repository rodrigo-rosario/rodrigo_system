import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Database, Search, Filter, Download, ChevronLeft, ChevronRight, Calendar, Users, DollarSign, TrendingUp, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useData } from "@/contexts/DataContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import * as XLSX from 'xlsx';

export default function DataView() {
  const { importedData } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"completa" | "unificada">("unificada");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;
  
  // Filtrar dados importados por busca
  const filteredData = importedData.filter(item => 
    !searchTerm || 
    item.cliente.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.cpfCnpjDisparo.includes(searchTerm) || 
    item.contrato.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Agrupar dados por data de envio
  const groupedData = filteredData.reduce((groups: any, item) => {
    // Usar dataEnvio ou criar uma data padrão
    let dateStr = 'Data não informada';
    if (item.dataEnvio) {
      if (typeof item.dataEnvio === 'string' && item.dataEnvio.includes('T')) {
        dateStr = new Date(item.dataEnvio).toLocaleDateString('pt-BR');
      } else if (typeof item.dataEnvio === 'string' && /^\d+$/.test(item.dataEnvio)) {
        // Data Excel
        const excelEpoch = new Date(1900, 0, 1);
        const daysOffset = parseInt(item.dataEnvio) - 1;
        const date = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
        dateStr = date.toLocaleDateString('pt-BR');
      } else {
        dateStr = new Date(item.dataEnvio).toLocaleDateString('pt-BR');
      }
    }
    
    if (!groups[dateStr]) {
      groups[dateStr] = [];
    }
    groups[dateStr].push(item);
    return groups;
  }, {});
  
  const dataGroups = Object.entries(groupedData).map(([date, items]: [string, any]) => ({
    date,
    items,
    totalRecords: items.length,
     totalValue: items.reduce((sum: number, item: any) => sum + (item.valorAtualizado || 0), 0),
     avgValue: items.length > 0 ? items.reduce((sum: number, item: any) => sum + (item.valorAtualizado || 0), 0) / items.length : 0,
    avgDelay: items.length > 0 ? items.reduce((sum: number, item: any) => sum + (item.atraso || 0), 0) / items.length : 0
  }));
  
  const totalPages = Math.ceil(dataGroups.length / itemsPerPage);
  const currentGroups = dataGroups.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);
  
  // Calcular estatísticas baseado no modo de visualização
  const uniqueClients = new Set(filteredData.map(item => item.cpfCnpjDisparo)).size;
   const totalValue = filteredData.reduce((sum, item) => sum + (item.valorAtualizado || 0), 0);
  const totalRecords = filteredData.length;
  
  // Calcular valores baseados no modo de visualização
  const displayClients = viewMode === "unificada" ? uniqueClients : totalRecords;
  const avgValue = displayClients > 0 ? totalValue / displayClients : 0;
  
  // Debug: Explicar diferença entre registros e clientes únicos
  console.log('=== ESTATÍSTICAS DE DADOS ===');
  console.log(`📊 Total de registros: ${totalRecords}`);
  console.log(`👥 Clientes únicos: ${uniqueClients}`);
  console.log(`📋 Registros por cliente: ${(totalRecords / uniqueClients).toFixed(1)} em média`);
  console.log('Explicação: Um cliente pode ter múltiplos registros (contratos, telefones, etc.)');
  
  const exportData = () => {
    const dataToExport = filteredData.map(item => ({
      'CPF/CNPJ': item.cpfCnpjDisparo,
      'Cliente': item.cliente,
      'Contrato': item.contrato,
      'Telefone': item.telefone,
      'Atraso': item.atraso,
      'Valor Atualizado': item.valorAtualizado,
      'Score WhatsApp': item.scoreWhatsapp,
      'Data Envio': item.dataEnvio
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Dados Importados");
    XLSX.writeFile(wb, "dados_gestao_acoes.xlsx");
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Dados da Base - Gestão de Ações
        </h1>
        <p className="text-muted-foreground">
          Informações dos dados importados para gestão de ações
        </p>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {viewMode === "unificada" ? "Clientes" : "Registros"}
            </CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayClients}</div>
            <p className="text-xs text-muted-foreground">
              {viewMode === "unificada" ? "Clientes únicos" : "Total de registros"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor</CardTitle>
            <DollarSign className="w-4 h-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
            <p className="text-xs text-muted-foreground">Valor total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
            <TrendingUp className="w-4 h-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(avgValue)}</div>
            <p className="text-xs text-muted-foreground">Valor por cliente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registros</CardTitle>
            <Calendar className="w-4 h-4 text-info" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRecords}</div>
            <p className="text-xs text-muted-foreground">
              {importedData.length === 0 ? "Sem dados importados" : "Registros totais"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Campo de busca */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar por cliente, CPF/CNPJ ou contrato..." 
                value={searchTerm} 
                onChange={e => setSearchTerm(e.target.value)} 
                className="pl-10" 
              />
            </div>
            
            {/* Modo de Visualização */}
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Modo de Visualização
              </label>
              <Select value={viewMode} onValueChange={(value: "completa" | "unificada") => setViewMode(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unificada">Unificada (Clientes únicos)</SelectItem>
                  <SelectItem value="completa">Completa (Todos os registros)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Summary Cards */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Resumo das Importações
          </CardTitle>
          <CardDescription>
            {dataGroups.length} importação(ões) encontrada(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {dataGroups.length === 0 ? (
            <div className="text-center py-8">
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {importedData.length === 0 ? "Nenhum dado foi importado ainda." : "Nenhum registro encontrado com os filtros aplicados."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {currentGroups.map((group, index) => (
                <Dialog key={index}>
                  <DialogTrigger asChild>
                    <Card className="cursor-pointer hover:shadow-md transition-shadow bg-gradient-subtle border border-border/50">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-5 w-5 text-primary" />
                              <span className="font-semibold text-foreground">{group.date}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">{group.totalRecords} registros</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Valor Total</p>
                              <p className="font-semibold">{formatCurrency(group.totalValue)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Valor Médio</p>
                              <Badge variant="outline">
                                {formatCurrency(group.avgValue)}
                              </Badge>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Atraso Médio</p>
                              <Badge variant="secondary">
                                {Math.round(group.avgDelay)} dias
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </DialogTrigger>
                  <DialogContent className="max-w-6xl max-h-[80vh] overflow-hidden">
                    <DialogHeader>
                      <DialogTitle>Detalhes da Importação - {group.date}</DialogTitle>
                    </DialogHeader>
                    <div className="overflow-auto max-h-[60vh]">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Cliente</TableHead>
                            <TableHead>CPF/CNPJ</TableHead>
                            <TableHead>Contrato</TableHead>
                            <TableHead>Telefone</TableHead>
                            <TableHead>Atraso</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Score WA</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {group.items.map((item: any, itemIndex: number) => (
                            <TableRow key={itemIndex}>
                              <TableCell className="font-medium">{item.cliente}</TableCell>
                              <TableCell className="font-mono text-sm">{item.cpfCnpjDisparo}</TableCell>
                              <TableCell className="font-mono">{item.contrato}</TableCell>
                              <TableCell>{item.telefone || '-'}</TableCell>
                              <TableCell>
                                <Badge variant={item.atraso > 90 ? "destructive" : item.atraso > 30 ? "secondary" : "default"}>
                                  {item.atraso} dias
                                </Badge>
                              </TableCell>
                              <TableCell className="font-mono">{formatCurrency(item.valorAtualizado || 0)}</TableCell>
                              <TableCell>
                                <Badge variant={item.scoreWhatsapp < 3 ? "default" : "secondary"}>
                                  {item.scoreWhatsapp}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Export Button */}
      {filteredData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Exportar Dados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={exportData} className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Exportar para Excel
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
            disabled={currentPage === 0}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </Button>
          <span className="text-sm text-muted-foreground">
            Página {currentPage + 1} de {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
            disabled={currentPage === totalPages - 1}
            className="flex items-center gap-2"
          >
            Próxima
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}