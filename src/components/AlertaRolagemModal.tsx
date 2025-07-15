import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import * as XLSX from 'xlsx';
import type { MessageSent, ImportData } from "@/types/data";

interface ClienteAtraso {
  cpfCnpj: string;
  cliente: string;
  vencimento: string;
  valor: number;
  telefone: string;
}

interface AlertaRolagemModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: MessageSent[];
  importedData: ImportData[];
}

export default function AlertaRolagemModal({ isOpen, onClose, data, importedData }: AlertaRolagemModalProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Filtrar clientes com exatamente 7 dias de atraso e agrupar por CPF/CNPJ
  const clientesAtraso = (() => {
    const clientesMap = new Map<string, ClienteAtraso>();
    
    data.forEach(item => {
      if (item.atraso === 7) {
        const key = item.cpfCnpjDisparo;
        
        // Buscar a data de vencimento correta nos dados importados
        const importedRecord = importedData.find(imp => 
          imp.cpfCnpjDisparo === item.cpfCnpjDisparo && 
          imp.cliente === item.cliente
        );
        
        if (!clientesMap.has(key)) {
          clientesMap.set(key, {
            cpfCnpj: item.cpfCnpjDisparo,
            cliente: item.cliente,
            vencimento: importedRecord?.vencimento 
              ? new Date(importedRecord.vencimento).toLocaleDateString('pt-BR')
              : new Date(item.dataEnvio).toLocaleDateString('pt-BR'),
            valor: item.valorAtualizado,
            telefone: item.telefone
          });
        } else {
          // Se já existe, somar o valor
          const existing = clientesMap.get(key)!;
          existing.valor += item.valorAtualizado;
        }
      }
    });
    
    return Array.from(clientesMap.values()).sort((a, b) => b.valor - a.valor);
  })();

  // Calcular paginação
  const totalPages = Math.ceil(clientesAtraso.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = clientesAtraso.slice(startIndex, endIndex);

  // Função para exportar para Excel
  const exportToExcel = () => {
    const exportData = clientesAtraso.map(cliente => ({
      'CPF/CNPJ': cliente.cpfCnpj,
      'Nome do Cliente': cliente.cliente,
      'Data de Vencimento': cliente.vencimento,
      'Valor em Aberto': cliente.valor,
      'Telefone': cliente.telefone
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Clientes Atraso 7 dias');
    
    // Ajustar largura das colunas
    const colWidths = [
      { wch: 18 }, // CPF/CNPJ
      { wch: 30 }, // Nome do Cliente
      { wch: 15 }, // Data de Vencimento
      { wch: 15 }, // Valor em Aberto
      { wch: 15 }  // Telefone
    ];
    ws['!cols'] = colWidths;

    XLSX.writeFile(wb, 'clientes_atraso_7dias.xlsx');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Alerta Rolagem - Clientes com 7 dias</span>
            <Button
              onClick={exportToExcel}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Exportar .xlsx
            </Button>
          </DialogTitle>
          <DialogDescription>
            {clientesAtraso.length} clientes únicos com exatamente 7 dias de atraso
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>CPF/CNPJ</TableHead>
                <TableHead>Nome do Cliente</TableHead>
                <TableHead>Data de Vencimento</TableHead>
                <TableHead className="text-right">Valor em Aberto</TableHead>
                <TableHead>Telefone</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentItems.map((cliente, index) => (
                <TableRow key={cliente.cpfCnpj}>
                  <TableCell className="font-mono text-sm">
                    {cliente.cpfCnpj}
                  </TableCell>
                  <TableCell>{cliente.cliente}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {cliente.vencimento}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    R$ {cliente.valor.toLocaleString('pt-BR', {
                      minimumFractionDigits: 2
                    })}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {cliente.telefone}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Paginação */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Anterior
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-8 h-8 p-0"
                  >
                    {page}
                  </Button>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Próxima
              </Button>
            </div>
          )}

          <div className="text-center text-sm text-muted-foreground">
            Página {currentPage} de {totalPages} • 
            Mostrando {startIndex + 1}-{Math.min(endIndex, clientesAtraso.length)} de {clientesAtraso.length} registros
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}