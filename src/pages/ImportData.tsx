import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  AlertTriangle,
  Download,
  Trash2,
  ArrowLeft,
  Home,
  Undo2,
  Filter,
  Calendar
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import { formatCpfCnpj } from "@/lib/utils";
import type { ImportData as ImportDataType } from "@/types/data";
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { useNavigate } from "react-router-dom";

export default function ImportData() {
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [importType, setImportType] = useState<"disparos" | "retorno">("disparos");
  const [localReturnData, setLocalReturnData] = useState<any[]>([]);
  const [filterValue, setFilterValue] = useState("");
  const [filterClient, setFilterClient] = useState("");
  const [filterStatus, setFilterStatus] = useState("todos");
  const [dateFrom, setDateFrom] = useState<Date | null>(null);
  const [dateTo, setDateTo] = useState<Date | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { importedData, setImportedData, processData, clearData, messagesSent, setMessagesSent, returnData, setReturnData, crossReferenceData } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Função para normalizar telefones (remove +55 do início)
  const normalizePhone = (phone: string): string => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('55') && cleaned.length === 13) {
      return cleaned.substring(2);
    }
    return cleaned;
  };

  const mapHeaderToField = (header: string): string | null => {
    const normalizedHeader = header.toLowerCase().trim();
    
    if (importType === "disparos") {
      const mappings: Record<string, string> = {
        'data envio': 'dataEnvio',
        'data de envio': 'dataEnvio',
        'dataenvio': 'dataEnvio',
        'atraso': 'atraso',
        'cpf/cnpj': 'cpfCnpj',
        'cpf': 'cpfCnpj',
        'cnpj': 'cpfCnpj',
        'cliente': 'cliente',
        'contrato': 'contrato',
        'vencimento': 'vencimento',
        'valor': 'valor',
        'risco total': 'riscoTotal',
        'score whatsapp': 'scoreWhatsapp',
        'telefone': 'telefone',
        'valor atualizado': 'valorAtualizado',
        'valor atualizado risco total': 'valorAtualizadoRiscoTotal',
        'cpf/cnpj disparo': 'cpfCnpjDisparo',
        'valor -30%': 'valorMenos30',
        'risco total -30%': 'riscoTotalMenos30',
        'blocklist': 'blocklist'
      };
      return mappings[normalizedHeader] || null;
    } else {
      // Mapeamento para dados de retorno (nova estrutura)
      const mappings: Record<string, string> = {
        'hsm nome do template': 'template',
        'número de telefone do solicitante': 'telefone',
        'numero de telefone do solicitante': 'telefone',
        'telefone': 'telefone',
        'hsm status': 'status',
        'status': 'status',
        'hsm data': 'data',
        'data': 'data',
        'hsm hora': 'hora',
        'hora': 'hora',
        'tickets disparo ativo': 'tickets'
      };
      return mappings[normalizedHeader] || null;
    }
  };

  const parseExcelFile = (file: File): Promise<ImportDataType[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { 
            type: 'array',
            cellDates: false,
            cellText: false
          });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          
          // Usar sheet_to_json com header: 1 para obter todas as linhas
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
            header: 1,
            defval: '',
            raw: false,
            dateNF: 'yyyy-mm-dd'
          });
          
          console.log(`Total de linhas lidas do Excel: ${jsonData.length}`);
          
          if (jsonData.length < 2) {
            reject(new Error('Arquivo vazio ou sem dados'));
            return;
          }

          const headers = jsonData[0] as string[];
          const rows = jsonData.slice(1) as any[][];
          
          console.log(`Headers encontrados: ${headers.join(', ')}`);
          console.log(`Linhas de dados: ${rows.length}`);
          
          if (importType === "retorno") {
            // Para retorno, carregar os dados e aguardar processamento manual
            processReturnData(rows, headers);
            resolve([]);
            return;
          }

          const parsedData: ImportDataType[] = rows
            .filter(row => {
              // Filtrar apenas linhas que não são completamente vazias
              return row.some(cell => 
                cell !== null && cell !== undefined && String(cell).trim() !== ''
              );
            })
            .map((row) => {
              const rowData: any = {};
              headers.forEach((header, i) => {
                const key = mapHeaderToField(header);
                if (key) {
                  rowData[key] = row[i] || '';
                }
              });
              
              return {
                dataEnvio: String(rowData.dataEnvio || new Date().toISOString()),
                atraso: Number(rowData.atraso) || 0,
                cpfCnpj: formatCpfCnpj(rowData.cpfCnpj || ''),
                cliente: String(rowData.cliente || ''),
                contrato: String(rowData.contrato || ''),
                vencimento: String(rowData.vencimento || ''),
                valor: Number(String(rowData.valor || '').replace(/[^0-9.-]/g, '')) || 0,
                riscoTotal: Number(String(rowData.riscoTotal || '').replace(/[^0-9.-]/g, '')) || 0,
                scoreWhatsapp: Number(rowData.scoreWhatsapp) || 0,
                telefone: normalizePhone(String(rowData.telefone || '')),
                valorAtualizado: Number(String(rowData.valorAtualizado || '').replace(/[^0-9.-]/g, '')) || 0,
                valorAtualizadoRiscoTotal: Number(String(rowData.valorAtualizadoRiscoTotal || '').replace(/[^0-9.-]/g, '')) || 0,
                cpfCnpjDisparo: formatCpfCnpj(rowData.cpfCnpjDisparo || ''),
                valorMenos30: Number(String(rowData.valorMenos30 || '').replace(/[^0-9.-]/g, '')) || 0,
                riscoTotalMenos30: Number(String(rowData.riscoTotalMenos30 || '').replace(/[^0-9.-]/g, '')) || 0,
                blocklist: String(rowData.blocklist || 'não').toLowerCase()
              };
            });

          console.log(`Linhas processadas com sucesso: ${parsedData.length}`);
          resolve(parsedData);
        } catch (error) {
          console.error('Erro no parseExcelFile:', error);
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
      reader.readAsArrayBuffer(file);
    });
  };

  const parseCsvFile = (file: File): Promise<ImportDataType[]> => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: 'greedy',
        dynamicTyping: false,
        worker: false,
        fastMode: false,
        complete: (results) => {
          console.log(`Total de linhas lidas do CSV: ${results.data.length}`);
          if (results.errors.length > 0) {
            console.log('Erros durante a leitura:', results.errors);
          }
          
          try {
            if (importType === "retorno") {
              // Para retorno, carregar os dados e aguardar processamento manual
              processReturnDataCsv(results.data);
              resolve([]);
              return;
            }

            const parsedData: ImportDataType[] = results.data
              .filter((row: any) => {
                // Filtrar linhas que não são completamente vazias
                return Object.values(row).some(value => 
                  value !== null && value !== undefined && String(value).trim() !== ''
                );
              })
              .map((row: any) => {
              const getFieldValue = (keywords: string[]) => {
                const key = Object.keys(row).find(k => 
                  keywords.some(keyword => k.toLowerCase().includes(keyword))
                );
                return row[key] || '';
              };

              return {
                dataEnvio: String(getFieldValue(['data envio', 'data de envio'])) || new Date().toISOString(),
                atraso: Number(getFieldValue(['atraso'])) || 0,
                cpfCnpj: formatCpfCnpj(getFieldValue(['cpf', 'cnpj'])),
                cliente: String(getFieldValue(['cliente'])),
                contrato: String(getFieldValue(['contrato'])),
                vencimento: String(getFieldValue(['vencimento'])),
                valor: Number(getFieldValue(['valor']).toString().replace(/[^0-9.-]/g, '')) || 0,
                riscoTotal: Number(getFieldValue(['risco total']).toString().replace(/[^0-9.-]/g, '')) || 0,
                scoreWhatsapp: Number(getFieldValue(['score whatsapp'])) || 0,
                telefone: normalizePhone(String(getFieldValue(['telefone']))),
                valorAtualizado: Number(getFieldValue(['valor atualizado']).toString().replace(/[^0-9.-]/g, '')) || 0,
                valorAtualizadoRiscoTotal: Number(getFieldValue(['valor atualizado risco']).toString().replace(/[^0-9.-]/g, '')) || 0,
                cpfCnpjDisparo: formatCpfCnpj(getFieldValue(['disparo'])) || formatCpfCnpj(getFieldValue(['cpf', 'cnpj'])),
                valorMenos30: Number(getFieldValue(['valor -30', 'valor 30']).toString().replace(/[^0-9.-]/g, '')) || 0,
                riscoTotalMenos30: Number(getFieldValue(['risco total -30', 'risco 30']).toString().replace(/[^0-9.-]/g, '')) || 0,
                blocklist: String(getFieldValue(['blocklist', 'bloqueio'])).toLowerCase() || 'não'
              };
            });

            resolve(parsedData);
          } catch (error) {
            reject(error);
          }
        },
        error: (error) => reject(error)
      });
    });
  };

  // Função para processar dados de retorno (Excel)
  const processReturnData = (rows: any[][], headers: string[]) => {
    const returnDataProcessed = rows
      .filter(row => row.some(cell => cell !== null && cell !== undefined && String(cell).trim() !== ''))
      .map(row => {
        const rowData: any = {};
        headers.forEach((header, i) => {
          const key = mapHeaderToField(header);
          if (key) {
            rowData[key] = row[i] || '';
          }
        });
        return {
          telefone: normalizePhone(String(rowData.telefone || '')),
          status: String(rowData.status || ''),
          data: String(rowData.data || ''),
          hora: String(rowData.hora || ''),
          template: String(rowData.template || ''),
          tickets: String(rowData.tickets || '')
        };
      });

    console.log(`Dados de retorno carregados (Excel): ${returnDataProcessed.length} registros`);
    setLocalReturnData(returnDataProcessed);
    
    toast({
      title: "Arquivo carregado!",
      description: `${returnDataProcessed.length} registros de retorno foram carregados. Clique em "Processar Retorno" para atualizar os status.`,
    });
  };

  // Função para processar dados de retorno (CSV)
  const processReturnDataCsv = (data: any[]) => {
    const returnDataProcessed = data
      .filter((row: any) => Object.values(row).some(value => 
        value !== null && value !== undefined && String(value).trim() !== ''
      ))
      .map((row: any) => {
        const rowData: any = {};
        Object.keys(row).forEach(header => {
          const key = mapHeaderToField(header);
          if (key) {
            rowData[key] = row[header] || '';
          }
        });
        return {
          telefone: normalizePhone(String(rowData.telefone || '')),
          status: String(rowData.status || ''),
          data: String(rowData.data || ''),
          hora: String(rowData.hora || ''),
          template: String(rowData.template || ''),
          tickets: String(rowData.tickets || '')
        };
      });

    console.log(`Dados de retorno carregados (CSV): ${returnDataProcessed.length} registros`);
    setLocalReturnData(returnDataProcessed);
    
    toast({
      title: "Arquivo carregado!",
      description: `${returnDataProcessed.length} registros de retorno foram carregados. Clique em "Processar Retorno" para atualizar os status.`,
    });
  };

  // Função para atualizar status das mensagens
  const updateMessageStatus = (returnData: any[]) => {
    console.log('Tentando atualizar status para:', returnData.length, 'registros');
    console.log('Messages sent disponíveis:', messagesSent.length);
    
    if (messagesSent.length === 0) {
      toast({
        title: "Erro",
        description: "Nenhuma base de disparos foi encontrada. Importe primeiro a base de disparos.",
        variant: "destructive",
      });
      return;
    }
    const updatedMessages = messagesSent.map(message => {
      const returnRecord = returnData.find(ret => 
        normalizePhone(ret.telefone) === normalizePhone(message.telefone)
      );
      
      if (returnRecord) {
        const statusMap: Record<string, 'Enviado' | 'Entregue' | 'Falha'> = {
          'delivered': 'Entregue',
          'entregue': 'Entregue',
          'sent': 'Enviado',
          'enviado': 'Enviado',
          'failed': 'Falha',
          'falha': 'Falha',
          'error': 'Falha'
        };
        
        const newStatus = statusMap[returnRecord.status.toLowerCase()] || 'Enviado';
        
        return {
          ...message,
          status: newStatus,
          dataEnvio: returnRecord.data + ' ' + returnRecord.hora || message.dataEnvio
        };
      }
      
      return message;
    });

    setMessagesSent(updatedMessages);
    
    const totalUpdated = updatedMessages.filter((msg, index) => 
      msg.status !== messagesSent[index]?.status
    ).length;

    toast({
      title: "Status atualizado!",
      description: `${totalUpdated} mensagens tiveram seu status atualizado com base no arquivo de retorno.`,
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      toast({
        title: "Formato inválido",
        description: "Por favor, selecione um arquivo CSV ou Excel (.xlsx, .xls)",
        variant: "destructive",
      });
      return;
    }

    if (importType === "retorno" && messagesSent.length === 0) {
      toast({
        title: "Erro de importação",
        description: "Primeiro você deve importar a base de disparos e processá-la antes de importar o retorno.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setFileName(file.name);

    try {
      let parsedData: ImportDataType[];

      if (file.name.endsWith('.csv')) {
        parsedData = await parseCsvFile(file);
      } else {
        parsedData = await parseExcelFile(file);
      }

      if (importType === "disparos") {
        setImportedData(parsedData);
        toast({
          title: "Importação concluída!",
          description: `${parsedData.length} registros foram importados com sucesso.`,
        });
      } else {
        // Para retorno, apenas exibir mensagem de sucesso pois o processamento já foi feito
        toast({
          title: "Retorno processado!",
          description: "Status das mensagens foram atualizados com sucesso.",
        });
      }

    } catch (error) {
      console.error('Erro na importação:', error);
      toast({
        title: "Erro na importação",
        description: "Ocorreu um erro ao processar o arquivo. Verifique o formato e tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleProcessData = () => {
    processData();
    toast({
      title: "Dados processados!",
      description: "Base de mensagens foi gerada automaticamente.",
    });
  };

  const handleProcessReturn = () => {
    if (localReturnData.length === 0) {
      toast({
        title: "Erro",
        description: "Nenhum dado de retorno carregado para processar.",
        variant: "destructive",
      });
      return;
    }
    
    if (messagesSent.length === 0) {
      toast({
        title: "Atenção",
        description: "Processe primeiro a base de disparos para poder cruzar os dados.",
        variant: "destructive",
      });
      return;
    }
    
    // Salvar dados no contexto global e fazer cruzamento automaticamente
    setReturnData(localReturnData);
    
    // Fazer cruzamento automático após salvar os dados
    setTimeout(() => {
      crossReferenceData();
      toast({
        title: "Cruzamento realizado!",
        description: "Dados de retorno processados e status atualizados automaticamente.",
      });
    }, 100);
  };

  const handleClearData = () => {
    clearData();
    setFileName("");
    setLocalReturnData([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast({
      title: "Dados limpos",
      description: "Todos os dados foram removidos do sistema.",
    });
  };

  const downloadTemplate = () => {
    const headers = [
      "DATA DE ENVIO", "ATRASO", "CPF/CNPJ", "CLIENTE", "CONTRATO", "VENCIMENTO", 
      "VALOR", "RISCO TOTAL", "SCORE WHATSAPP", "TELEFONE", 
      "VALOR ATUALIZADO", "VALOR ATUALIZADO RISCO TOTAL", 
      "CPF/CNPJ DISPARO", "VALOR -30%", "RISCO TOTAL -30%"
    ];
    
    const csvContent = headers.join(",") + "\n" + 
      "45849,30,12345678901,João Silva,CNT001234,45750,1500.00,2000.00,3,11999887766,1650.00,2200.00,12345678901,1050.00,1400.00";
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "template_importacao.csv";
    link.click();
  };

  const handleReverseData = () => {
    if (messagesSent.length > 0) {
      setMessagesSent([]);
      toast({
        title: "Estorno realizado",
        description: "Base de disparos foi estornada com sucesso.",
      });
    } else {
      toast({
        title: "Nenhuma base para estornar",
        description: "Não há base de disparos processada para estornar.",
        variant: "destructive",
      });
    }
  };

  const requiredFields = importType === "disparos" ? [
    "ATRASO", "CPF/CNPJ", "CLIENTE", "CONTRATO", "VENCIMENTO", 
    "VALOR", "RISCO TOTAL", "SCORE WHATSAPP", "TELEFONE", 
    "VALOR ATUALIZADO", "VALOR ATUALIZADO RISCO TOTAL", 
    "CPF/CNPJ DISPARO", "VALOR -30%", "RISCO TOTAL -30%"
  ] : [
    "HSM NOME DO TEMPLATE", "NÚMERO DE TELEFONE DO SOLICITANTE", 
    "HSM STATUS", "HSM DATA", "HSM HORA", "TICKETS DISPARO ATIVO"
  ];

  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Home
          </Button>
        </div>
        
      </div>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Importação de Dados
        </h1>
        <p className="text-muted-foreground">
          Faça upload da planilha diária com os dados de cobrança
        </p>
      </div>

      {/* Filtros */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
          <CardDescription>
            Filtre os dados importados conforme necessário
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="filter-value">Valor mínimo</Label>
              <Input
                id="filter-value"
                type="number"
                placeholder="R$ 0,00"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="filter-client">Cliente</Label>
              <Input
                id="filter-client"
                placeholder="Nome do cliente"
                value={filterClient}
                onChange={(e) => setFilterClient(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="filter-status">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="bloqueado">Bloqueados</SelectItem>
                  <SelectItem value="ativo">Ativos</SelectItem>
                  <SelectItem value="sem-telefone">Sem telefone</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Período</Label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={dateFrom ? dateFrom.toISOString().split('T')[0] : ''}
                  onChange={(e) => setDateFrom(e.target.value ? new Date(e.target.value) : null)}
                  placeholder="De"
                />
                <Input
                  type="date"
                  value={dateTo ? dateTo.toISOString().split('T')[0] : ''}
                  onChange={(e) => setDateTo(e.target.value ? new Date(e.target.value) : null)}
                  placeholder="Até"
                />
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFilterValue("");
                setFilterClient("");
                setFilterStatus("todos");
                setDateFrom(null);
                setDateTo(null);
              }}
            >
              Limpar filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Upload Area */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload de Planilha
          </CardTitle>
          <CardDescription>
            Selecione um arquivo CSV ou Excel com os dados
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="import-type">Tipo de importação</Label>
            <Select value={importType} onValueChange={(value: "disparos" | "retorno") => setImportType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="disparos">Base de disparos</SelectItem>
                <SelectItem value="retorno">Retorno de disparos (status)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="file-upload">Arquivo de dados</Label>
            <Input
              id="file-upload"
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              disabled={isUploading}
              ref={fileInputRef}
              className="cursor-pointer"
            />
          </div>
          
          {fileName && (
            <div className="flex items-center gap-2 p-3 bg-success-light rounded-lg">
              <FileSpreadsheet className="h-4 w-4 text-success" />
              <span className="text-sm font-medium">{fileName}</span>
               <Badge variant="secondary" className="ml-auto">
                 {importType === "disparos" ? importedData.length : localReturnData.length} registros
               </Badge>
            </div>
          )}

          {isUploading && (
            <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <span className="text-sm">Processando arquivo...</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Summary */}
      {(fileName || importedData.length > 0 || localReturnData.length > 0) && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              {importType === "disparos" ? "Dados Importados" : "Retorno Processado"}
            </CardTitle>
            <CardDescription>
              {importType === "disparos" 
                ? "Resumo dos dados carregados no sistema"
                : "Status das mensagens atualizadas com base no arquivo de retorno"
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {importType === "disparos" ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <p className="text-2xl font-bold text-primary">{importedData.length}</p>
                  <p className="text-sm text-muted-foreground">Total de registros</p>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <p className="text-2xl font-bold text-success">
                    {importedData.filter(d => d.telefone && d.telefone.trim() !== '').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Com telefone</p>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <p className="text-2xl font-bold text-warning">
                    {(() => {
                      // Buscar contacts bloqueados do localStorage
                      const blockedContacts = JSON.parse(localStorage.getItem('blockedContacts') || '[]');
                      const blockedNumbers = new Set(blockedContacts.map((contact: any) => normalizePhone(contact.telefone || '')));
                      
                      // Contar registros bloqueados (por blocklist=sim OU telefone na block list)
                      return importedData.filter(d => 
                        d.blocklist === "sim" || 
                        blockedNumbers.has(normalizePhone(d.telefone || ''))
                      ).length;
                    })()}
                  </p>
                  <p className="text-sm text-muted-foreground">Bloqueados</p>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <p className="text-2xl font-bold text-foreground">
                    R$ {importedData.reduce((sum, item) => sum + item.valor, 0).toLocaleString('pt-BR', {
                      minimumFractionDigits: 2
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground">Valor total</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <p className="text-2xl font-bold text-primary">{localReturnData.length}</p>
                  <p className="text-sm text-muted-foreground">Registros carregados</p>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <p className="text-2xl font-bold text-success">
                    {localReturnData.filter(r => {
                      const status = r.status.toLowerCase();
                      return status === 'delivered' || status === 'entregue';
                    }).length}
                  </p>
                  <p className="text-sm text-muted-foreground">Entregues</p>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <p className="text-2xl font-bold text-destructive">
                    {localReturnData.filter(r => {
                      const status = r.status.toLowerCase();
                      return status === 'failed' || status === 'falha' || status === 'error';
                    }).length}
                  </p>
                  <p className="text-sm text-muted-foreground">Falhas</p>
                </div>
              </div>
            )}

            <Separator />

            <div className="flex flex-col sm:flex-row gap-3">
              {importType === "disparos" && (
                <Button 
                  onClick={handleProcessData}
                  className="flex-1"
                  disabled={importedData.length === 0}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Processar Base de Mensagens
                </Button>
              )}
              {importType === "retorno" && (
                <Button 
                  onClick={handleProcessReturn}
                  className="flex-1"
                  disabled={localReturnData.length === 0}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Processar Retorno
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={handleClearData}
                className={importType === "disparos" ? "flex-1 sm:flex-initial" : "flex-1"}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Limpar Dados
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Required Fields */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning" />
            Campos Obrigatórios
          </CardTitle>
          <CardDescription>
            Certifique-se de que sua planilha contém todos os campos necessários
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {requiredFields.map((field, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-background/30 rounded">
                <CheckCircle className="h-3 w-3 text-success" />
                <span className="text-sm font-mono">{field}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}