import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Download, Eye, FileText } from "lucide-react";
import { useData } from "@/contexts/DataContext";

interface PreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  day: string;
  parameters: string[];
}

export function DispatchPreviewModal({ open, onOpenChange, day, parameters }: PreviewModalProps) {
  const { messagesSent, importedData } = useData();

  // Função para limpar e normalizar nomes de clientes
  const cleanClientName = (nome: string): string => {
    if (!nome) return '';
    
    return nome
      // Remover vírgulas
      .replace(/,/g, '')
      // Remover acentos
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      // Remover pontuações (mantém apenas letras, números e espaços)
      .replace(/[^\w\s]/g, '')
      // Remover espaços duplicados e aparar
      .replace(/\s+/g, ' ')
      .trim()
      // Converter para caixa alta
      .toUpperCase();
  };

  // Filtrar dados por dia
  const getFilteredData = () => {
    if (day === "1-15-boleto") {
      // Para 1-15-boleto: filtrar apenas dados importados com link do boleto válido
      return importedData.filter(record => {
        const hasContract = record.qtdeContratos === 1;
        const linkBoleto = String(record.linkBoleto || '').trim();
        const hasValidLink = linkBoleto !== '' && linkBoleto !== 'undefined' && linkBoleto !== 'null';
        const inRange = record.atraso >= 1 && record.atraso <= 15;
        
        return hasContract && hasValidLink && inRange;
      }).map(record => ({
        // Converter para formato MessageSent para compatibilidade
        id: record.cpfCnpjDisparo + record.contrato,
        cliente: record.cliente,
        cpfCnpjDisparo: record.cpfCnpjDisparo,
        contrato: record.contrato,
        telefone: record.telefone,
        scoreWhatsapp: record.scoreWhatsapp,
        atraso: record.atraso,
        valorAtualizado: record.valorAtualizado,
        dataEnvio: record.dataEnvio,
        status: 'Enviado' as const
      }));
    } else if (day.includes("-")) {
      const [start, end] = day.replace("d", "").split("-").map(Number);
      return messagesSent.filter(msg => {
        const atraso = parseInt(msg.atraso?.toString() || "0");
        return atraso >= start && atraso <= end;
      });
    } else {
      const dayNumber = parseInt(day.replace("d", ""));
      return messagesSent.filter(msg => parseInt(msg.atraso?.toString() || "0") === dayNumber);
    }
  };

  const filteredData = getFilteredData();

  // Função para obter valor de parâmetro
  const getParameterValue = (msg: any, param: string) => {
    switch (param) {
      case "Telefone":
        return msg.telefone || "";
      case "Nome":
        return cleanClientName(msg.cliente || ""); // NORMALIZAÇÃO COMPLETA
      case "Vencimento":
        const importedRecord = importedData.find(record => 
          record.cpfCnpjDisparo === msg.cpfCnpjDisparo && 
          record.contrato === msg.contrato
        );
        if (importedRecord?.vencimento) {
          if (typeof importedRecord.vencimento === 'string' && /^\d{5,}$/.test(importedRecord.vencimento)) {
            const excelEpoch = new Date(1900, 0, 1);
            const daysOffset = parseInt(importedRecord.vencimento) - 2;
            const date = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
            return isNaN(date.getTime()) ? "" : date.toLocaleDateString('pt-BR');
          } else if (typeof importedRecord.vencimento === 'string') {
            const dateStr = importedRecord.vencimento.trim();
            let date;
            
            if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) {
              const [day, month, year] = dateStr.split('/');
              date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            } else if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(dateStr)) {
              date = new Date(dateStr);
            } else {
              date = new Date(dateStr);
            }
            
            return isNaN(date.getTime()) ? "" : date.toLocaleDateString('pt-BR');
          }
        }
        return "";
      case "Risco Total":
        const importedRecordRisk = importedData.find(record => 
          record.cpfCnpjDisparo === msg.cpfCnpjDisparo && 
          record.contrato === msg.contrato
        );
        return importedRecordRisk?.riscoTotal || "";
      case "CPF/CNPJ DISPARO":
        return msg.cpfCnpjDisparo || "";
      case "Valor":
        return msg.valorAtualizado || "";
      case "Link do Boleto":
        const importedRecordBoleto = importedData.find(record => 
          record.cpfCnpjDisparo === msg.cpfCnpjDisparo && 
          record.contrato === msg.contrato
        );
        return importedRecordBoleto?.linkBoleto || "";
      default:
        return "";
    }
  };

  // Função para baixar CSV
  const downloadCSV = () => {
    const headers = parameters;
    const csvContent = [
      headers.join(","),
      ...filteredData.map(msg => {
        return parameters.map(param => getParameterValue(msg, param)).join(",");
      })
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `disparo_${day}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Prévia do Arquivo - {day.toUpperCase()}
          </DialogTitle>
          <DialogDescription>
            Visualize os dados que serão exportados para o arquivo CSV
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Estatísticas */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span className="text-sm font-medium">Total de registros:</span>
                <Badge variant="default">{filteredData.length}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Parâmetros:</span>
                <div className="flex gap-1">
                  {parameters.map((param, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {param}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <Button onClick={downloadCSV} className="bg-green-600 hover:bg-green-700">
              <Download className="w-4 h-4 mr-2" />
              Baixar CSV
            </Button>
          </div>

          {/* Prévia dos dados */}
          {filteredData.length > 0 ? (
            <ScrollArea className="h-[400px] border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    {parameters.map((param, index) => (
                      <TableHead key={index} className="font-semibold">
                        {param}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.slice(0, 100).map((msg, index) => (
                    <TableRow key={index} className="hover:bg-muted/50">
                      {parameters.map((param, paramIndex) => (
                        <TableCell key={paramIndex} className="text-sm">
                          {getParameterValue(msg, param)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                  {filteredData.length > 100 && (
                    <TableRow>
                      <TableCell 
                        colSpan={parameters.length} 
                        className="text-center text-muted-foreground italic py-4"
                      >
                        + {filteredData.length - 100} registros adicionais...
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Nenhum dado encontrado para {day}</p>
            </div>
          )}

          {/* Rodapé */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Fechar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}