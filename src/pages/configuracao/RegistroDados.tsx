import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Database, FileText, Calendar, Download, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';

interface ImportRecord {
  data: string;
  hora: string;
  arquivo: string;
  registros: number;
}

export default function RegistroDados() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [importRecords, setImportRecords] = useState<ImportRecord[]>(
    JSON.parse(localStorage.getItem('importRecords') || '[]')
  );
  
  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const totalPages = Math.ceil(importRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedRecords = importRecords.slice(startIndex, endIndex);

  const exportHistorico = () => {
    if (importRecords.length === 0) {
      toast({
        title: "Nenhum dado para exportar",
        description: "Não há registros de importação",
        variant: "destructive"
      });
      return;
    }

    const ws = XLSX.utils.json_to_sheet(importRecords);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Histórico de Importações");
    XLSX.writeFile(wb, `historico_importacoes_${new Date().toISOString().split('T')[0]}.xlsx`);

    toast({
      title: "Histórico exportado",
      description: "Arquivo de histórico de importações baixado"
    });
  };

  const clearHistorico = () => {
    setImportRecords([]);
    localStorage.removeItem('importRecords');
    setCurrentPage(1);
    
    toast({
      title: "Histórico limpo",
      description: "Todos os registros de importação foram removidos"
    });
  };

  const getTotalRegistros = () => {
    return importRecords.reduce((total, record) => total + record.registros, 0);
  };

  const getUltimaImportacao = () => {
    if (importRecords.length === 0) return null;
    
    // Ordenar por data/hora e pegar o mais recente
    const sorted = [...importRecords].sort((a, b) => {
      const dateA = new Date(`${a.data} ${a.hora}`);
      const dateB = new Date(`${b.data} ${b.hora}`);
      return dateB.getTime() - dateA.getTime();
    }).filter(record => {
      // Filtrar apenas registros com datas válidas
      const date = new Date(`${record.data} ${record.hora}`);
      return !isNaN(date.getTime());
    });
    
    return sorted.length > 0 ? sorted[0] : null;
  };

  const ultimaImportacao = getUltimaImportacao();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl shadow-lg">
          <Database className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Histórico de Importações</h1>
          <p className="text-muted-foreground">Visualize e gerencie o registro de dados importados</p>
        </div>
      </div>

      {/* Estatísticas */}
      {importRecords.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{importRecords.length}</p>
                  <p className="text-xs text-muted-foreground">Total de Importações</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Database className="h-8 w-8 text-warning" />
                <div>
                  <p className="text-2xl font-bold">{getTotalRegistros().toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Total de Registros</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Calendar className="h-8 w-8 text-success" />
                <div>
                  <p className="text-2xl font-bold">
                    {ultimaImportacao ? (() => {
                      try {
                        const date = new Date(`${ultimaImportacao.data} ${ultimaImportacao.hora}`);
                        return !isNaN(date.getTime()) ? format(date, 'dd/MM', { locale: ptBR }) : '-';
                      } catch {
                        return '-';
                      }
                    })() : '-'}
                  </p>
                  <p className="text-xs text-muted-foreground">Última Importação</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Ações */}
      {importRecords.length > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle>Gerenciar Histórico</CardTitle>
            <CardDescription>
              Exporte ou limpe o histórico de importações
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button onClick={exportHistorico} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exportar Histórico
              </Button>
              <Button onClick={clearHistorico} variant="destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Limpar Histórico
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de Registros */}
      {importRecords.length > 0 ? (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Registros de Importação</CardTitle>
                <CardDescription>
                  {importRecords.length} importações registradas
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="records-per-page" className="text-sm">Por página:</Label>
                <Select 
                  value={itemsPerPage.toString()} 
                  onValueChange={(value) => {
                    setItemsPerPage(Number(value));
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-20" id="records-per-page">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-auto border rounded-lg">
              <div className="grid grid-cols-4 gap-4 p-3 bg-muted rounded-t-lg font-semibold text-sm sticky top-0">
                <div>Data</div>
                <div>Hora</div>
                <div>Arquivo</div>
                <div>Registros</div>
              </div>
              {paginatedRecords.map((record, index) => (
                <div key={startIndex + index} className="grid grid-cols-4 gap-4 p-3 border-t hover:bg-muted/30 transition-colors">
                  <div className="font-medium">{record.data}</div>
                  <div className="text-muted-foreground">{record.hora}</div>
                  <div className="truncate" title={record.arquivo}>{record.arquivo}</div>
                  <div className="font-semibold text-primary">{record.registros.toLocaleString()}</div>
                </div>
              ))}
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Página {currentPage} de {totalPages} ({importRecords.length} total)
                </p>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => setCurrentPage(1)}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      >
                        Início
                      </PaginationPrevious>
                    </PaginationItem>
                    
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => setCurrentPage(totalPages)}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      >
                        Fim
                      </PaginationNext>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardContent className="text-center py-12">
            <Database className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma importação registrada</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Quando você importar dados na aplicação, eles aparecerão aqui
            </p>
            <Button variant="outline" onClick={() => navigate('/import')}>
              Ir para Importação
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}