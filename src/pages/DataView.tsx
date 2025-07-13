import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Database, Search, Filter, AlertTriangle, Download, ChevronLeft, ChevronRight, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useData } from "@/contexts/DataContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import * as XLSX from 'xlsx';
export default function DataView() {
  const {
    importedData
  } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;
  
  const filteredData = importedData.filter(item => !searchTerm || item.cliente.toLowerCase().includes(searchTerm.toLowerCase()) || item.cpfCnpj.includes(searchTerm) || item.contrato.toLowerCase().includes(searchTerm.toLowerCase()));
  const blockedData = importedData.filter(item => item.isBlocked);
  
  // Group data by import date (assuming all data imported at same time has same date)
  const groupedData = filteredData.reduce((groups: any, item) => {
    const importDate = new Date().toLocaleDateString(); // For demo, using current date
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
    totalValue: items.reduce((sum: number, item: any) => sum + item.valorAtualizado, 0),
    avgDelay: Math.round(items.reduce((sum: number, item: any) => sum + item.atraso, 0) / items.length),
    blockedCount: items.filter((item: any) => item.isBlocked || item.blocklist === "sim").length
  }));
  
  const totalPages = Math.ceil(dataGroups.length / itemsPerPage);
  const currentGroups = dataGroups.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);
  const exportBlockedData = () => {
    const blockedContacts = JSON.parse(localStorage.getItem('blockedContacts') || '[]');
    const dataToExport = blockedData.map(item => {
      const blocked = blockedContacts.find((contact: any) => contact.telefone === item.telefoneCelular || contact.telefone === item.telefoneComercial || contact.telefone === item.telefone);
      return {
        'CNPJ': item.cpfCnpj,
        'Nome': item.cliente,
        'Atraso': `${item.atraso} dias`,
        'Vendedor': blocked?.vendedor || '',
        'Coordenador': blocked?.coordenador || '',
        'Supervisor': blocked?.supervisor || ''
      };
    });
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Clientes Bloqueados");
    XLSX.writeFile(wb, "clientes_bloqueados.xlsx");
  };
  return <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Base de Dados Importada
        </h1>
        <p className="text-muted-foreground">
          Visualize todos os dados importados do arquivo
        </p>
      </div>

      {/* Alerta de bloqueados */}
      {blockedData.length > 0}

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
            Cruzamento com Retorno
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
                              <p className="font-semibold">R$ {group.totalValue.toLocaleString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Atraso Médio</p>
                              <Badge variant={group.avgDelay > 90 ? "destructive" : group.avgDelay > 30 ? "secondary" : "outline"}>
                                {group.avgDelay}d
                              </Badge>
                            </div>
                            {group.blockedCount > 0 && (
                              <div className="text-right">
                                <p className="text-sm text-muted-foreground">Bloqueados</p>
                                <Badge variant="destructive">
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  {group.blockedCount}
                                </Badge>
                              </div>
                            )}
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
                            <TableHead>Atraso</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Telefone</TableHead>
                            <TableHead>Score</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Bloqueado</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {group.items.map((item: any, itemIndex: number) => (
                            <TableRow key={itemIndex}>
                              <TableCell className="font-medium">{item.cliente}</TableCell>
                              <TableCell className="font-mono text-sm">{item.cpfCnpj}</TableCell>
                              <TableCell className="font-mono">{item.contrato}</TableCell>
                              <TableCell>
                                <Badge variant={item.atraso > 90 ? "destructive" : item.atraso > 30 ? "secondary" : "outline"}>
                                  {item.atraso}d
                                </Badge>
                              </TableCell>
                              <TableCell className="font-mono">R$ {item.valorAtualizado.toLocaleString()}</TableCell>
                              <TableCell className="font-mono text-sm">{item.telefone}</TableCell>
                              <TableCell>
                                <Badge variant="outline">{item.scoreWhatsapp}</Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant={item.blocklist === "sim" ? "destructive" : "default"}>
                                  {item.blocklist === "sim" ? "Bloqueado" : "Ativo"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant={item.blocklist === "sim" || item.isBlocked ? "destructive" : "default"}>
                                  {item.blocklist === "sim" || item.isBlocked ? (
                                    <>
                                      <AlertTriangle className="w-3 h-3 mr-1" />
                                      Sim
                                    </>
                                  ) : "Não"}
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