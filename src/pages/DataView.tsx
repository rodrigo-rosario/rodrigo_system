import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Database, Search, Filter, AlertTriangle, Download, ChevronLeft, ChevronRight, Calendar, Users, DollarSign, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useMaioresValores } from "@/contexts/MaioresValoresContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import * as XLSX from 'xlsx';

export default function DataView() {
  const { data: maioresValoresData, getStats } = useMaioresValores();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;
  
  // Usar dados de maiores valores e filtrar por busca
  const filteredData = maioresValoresData.filter(item => 
    !searchTerm || 
    item.cliente.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.cpf_cnpj.includes(searchTerm) || 
    item.nota_fiscal.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Group data by import date
  const groupedData = filteredData.reduce((groups: any, item) => {
    const importDate = new Date(item.data_importacao).toLocaleDateString('pt-BR');
    if (!groups[importDate]) {
      groups[importDate] = [];
    }
    groups[importDate].push(item);
    return groups;
  }, {});
  
  const dataGroups = Object.entries(groupedData).map(([date, items]: [string, any]) => ({
    date,
    items,
    totalRecords: items.length,
    totalValue: items.reduce((sum: number, item: any) => sum + item.valor, 0),
    avgValue: items.length > 0 ? items.reduce((sum: number, item: any) => sum + item.valor, 0) / items.length : 0,
    tipoBase: items[0]?.tipo_base || 'N/A'
  }));
  
  const totalPages = Math.ceil(dataGroups.length / itemsPerPage);
  const currentGroups = dataGroups.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);
  
  // Obter estatísticas dos dados
  const stats = getStats();
  
  const exportData = () => {
    const dataToExport = filteredData.map(item => ({
      'CPF/CNPJ': item.cpf_cnpj,
      'Cliente': item.cliente,
      'Nota Fiscal': item.nota_fiscal,
      'Parcela': item.parcela || 'N/A',
      'Vencimento': new Date(item.vencimento).toLocaleDateString('pt-BR'),
      'Valor': item.valor,
      'Tipo Base': item.tipo_base,
      'Data Importação': new Date(item.data_importacao).toLocaleDateString('pt-BR')
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Maiores Valores");
    XLSX.writeFile(wb, "maiores_valores_dados.xlsx");
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };
  return <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          📊 Dados da Base
        </h1>
        <p className="text-muted-foreground">
          Informações dos dados importados
        </p>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clientes</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.clientesUnicos}</div>
            <p className="text-xs text-muted-foreground">Clientes únicos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor</CardTitle>
            <DollarSign className="w-4 h-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalImportado)}</div>
            <p className="text-xs text-muted-foreground">Valor total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
            <TrendingUp className="w-4 h-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.valorMedio)}</div>
            <p className="text-xs text-muted-foreground">Valor por cliente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clientes Recentes</CardTitle>
            <Calendar className="w-4 h-4 text-info" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRegistros}</div>
            <p className="text-xs text-muted-foreground">
              {maioresValoresData.length === 0 ? "Sem dados de comparação" : "Registros totais"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Cross Reference */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Buscar Dados
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por cliente, CPF/CNPJ ou contrato..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
          </div>
          <Button className="w-full bg-gradient-primary text-white shadow-custom-md hover:scale-105 transition-all duration-300">
            Pesquisar
          </Button>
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
              {maioresValoresData.length === 0 ? "Nenhum dado foi importado ainda." : "Nenhum registro encontrado com os filtros aplicados."}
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
                              <p className="text-sm text-muted-foreground">Tipo Base</p>
                              <Badge variant={group.tipoBase === 'cayena' ? "default" : "secondary"}>
                                {group.tipoBase}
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
                            <TableHead>Nota Fiscal</TableHead>
                            <TableHead>Parcela</TableHead>
                            <TableHead>Vencimento</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Tipo Base</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {group.items.map((item: any, itemIndex: number) => (
                            <TableRow key={itemIndex}>
                              <TableCell className="font-medium">{item.cliente}</TableCell>
                              <TableCell className="font-mono text-sm">{item.cpf_cnpj}</TableCell>
                              <TableCell className="font-mono">{item.nota_fiscal}</TableCell>
                              <TableCell>{item.parcela || '-'}</TableCell>
                              <TableCell>
                                {new Date(item.vencimento).toLocaleDateString('pt-BR')}
                              </TableCell>
                              <TableCell className="font-mono">{formatCurrency(item.valor)}</TableCell>
                              <TableCell>
                                <Badge variant={item.tipo_base === 'cayena' ? "default" : "secondary"}>
                                  {item.tipo_base}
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
    </div>;
}