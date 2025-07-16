import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Upload, FileSpreadsheet, CheckCircle, AlertTriangle, Download, Trash2, ArrowLeft, Home, Undo2, Filter, Calendar } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import { formatCpfCnpj } from "@/lib/utils";
import type { ImportData as ImportDataType } from "@/types/data";
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ManualDataTab from "@/components/ManualDataTab";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import { supabase } from "@/integrations/supabase/client";
export default function ImportData() {
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [filterClient, setFilterClient] = useState("");
  const [filterStatus, setFilterStatus] = useState("todos");
  const [dateFrom, setDateFrom] = useState<Date | null>(null);
  const [dateTo, setDateTo] = useState<Date | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    importedData,
    setImportedData,
    processData,
    clearData,
    messagesSent,
    setMessagesSent
  } = useData();
  const {
    toast
  } = useToast();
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

  // Função para converter data do Excel
  const convertExcelDate = (value: any): string => {
    console.log('=== CONVERTENDO DATA ===');
    console.log('Valor original:', value, 'Tipo:', typeof value);
    if (!value) {
      console.log('Valor vazio, retornando string vazia');
      return '';
    }

    // Se for um número (serial do Excel)
    if (typeof value === 'number') {
      console.log('Convertendo número Excel:', value);
      // Converter serial do Excel para data
      const excelEpoch = new Date(1900, 0, 1);
      // Ajustar para o bug do Excel (1900 não é bissexto mas o Excel considera)
      const adjustedValue = value > 59 ? value - 1 : value;
      const date = new Date(excelEpoch.getTime() + (adjustedValue - 1) * 24 * 60 * 60 * 1000);
      console.log('Data convertida de número Excel:', date.toISOString(), 'Ano:', date.getFullYear());
      return date.toISOString();
    }

    // Se for string, tentar converter
    if (typeof value === 'string') {
      const trimmedValue = value.trim();

      // Se parece com um número serial
      if (/^\d+(\.\d+)?$/.test(trimmedValue)) {
        console.log('String numérica encontrada:', trimmedValue);
        const excelSerial = parseFloat(trimmedValue);
        const excelEpoch = new Date(1900, 0, 1);
        const adjustedValue = excelSerial > 59 ? excelSerial - 1 : excelSerial;
        const date = new Date(excelEpoch.getTime() + (adjustedValue - 1) * 24 * 60 * 60 * 1000);
        console.log('Data convertida de string numérica:', date.toISOString(), 'Ano:', date.getFullYear());
        return date.toISOString();
      }

      // Tentar formatos brasileiros dd/mm/yyyy PRIMEIRO (prioridade)
      const brDateMatch = trimmedValue.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (brDateMatch) {
        const [, day, month, year] = brDateMatch;
        const brDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        if (!isNaN(brDate.getTime())) {
          console.log('Data brasileira convertida:', trimmedValue, '->', brDate.toISOString(), 'Ano:', brDate.getFullYear());
          return brDate.toISOString();
        }
      }

      // Tentar formato yyyy-mm-dd
      const isoDateMatch = trimmedValue.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (isoDateMatch) {
        const [, year, month, day] = isoDateMatch;
        const isoDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        if (!isNaN(isoDate.getTime())) {
          console.log('Data ISO convertida:', trimmedValue, '->', isoDate.toISOString(), 'Ano:', isoDate.getFullYear());
          return isoDate.toISOString();
        }
      }

      // Tentar parsear como data normal (ÚLTIMO RECURSO)
      const parsedDate = new Date(trimmedValue);
      if (!isNaN(parsedDate.getTime())) {
        console.log('Data parseada normalmente:', trimmedValue, '->', parsedDate.toISOString(), 'Ano:', parsedDate.getFullYear());
        return parsedDate.toISOString();
      }
      console.log('String não pôde ser convertida:', trimmedValue);
      return trimmedValue; // Retorna o valor original se não conseguir converter
    }

    // Para outros tipos, retornar string
    console.log('Tipo não suportado, retornando string:', String(value));
    return String(value);
  };
  const mapHeaderToField = (header: string): string | null => {
    const normalizedHeader = header.toLowerCase().trim();
    const mappings: Record<string, string> = {
      'data': 'dataEnvio',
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
  };
  const parseExcelFile = (file: File): Promise<ImportDataType[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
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
          const parsedData: ImportDataType[] = rows.map((row, index) => {
            const rowData: any = {};
            headers.forEach((header, i) => {
              const key = mapHeaderToField(header);
              if (key) {
                rowData[key] = row[i] || '';
              }
            });
            
            // Log detalhado para debug
            if (index < 3) {
              console.log(`Linha ${index + 1}:`, {
                dataEnvio: rowData.dataEnvio,
                cliente: rowData.cliente,
                cpfCnpj: rowData.cpfCnpj
              });
            }
            
            return {
              dataEnvio: convertExcelDate(rowData.dataEnvio),
              atraso: Number(rowData.atraso) || 0,
              cpfCnpj: formatCpfCnpj(rowData.cpfCnpj || ''),
              cliente: String(rowData.cliente || ''),
              contrato: String(rowData.contrato || ''),
              vencimento: String(rowData.vencimento || ''),
              valor: Number(String(rowData.valor || '').replace(/[^0-9.-]/g, '')) || 0,
              riscoTotal: Number(String(rowData.riscoTotal || '').replace(/[^0-9.-]/g, '')) || 0,
              scoreWhatsapp: Number(rowData.scoreWhatsapp) || 0,
              telefone: normalizePhone(String(rowData.telefone || '')),
              // Usar risco total (coluna H) como valor principal
              valorAtualizado: Number(String(rowData.riscoTotal || '').replace(/[^0-9.-]/g, '')) || 0,
              valorAtualizadoRiscoTotal: Number(String(rowData.valorAtualizadoRiscoTotal || '').replace(/[^0-9.-]/g, '')) || 0,
              cpfCnpjDisparo: formatCpfCnpj(rowData.cpfCnpjDisparo || ''),
              valorMenos30: Number(String(rowData.valorMenos30 || '').replace(/[^0-9.-]/g, '')) || 0,
              riscoTotalMenos30: Number(String(rowData.riscoTotalMenos30 || '').replace(/[^0-9.-]/g, '')) || 0,
              blocklist: String(rowData.blocklist || 'não').toLowerCase()
            };
          });
          console.log(`✅ Registros processados com sucesso: ${parsedData.length} (de ${rows.length} linhas)`);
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
        complete: results => {
          console.log(`Total de linhas lidas do CSV: ${results.data.length}`);
          if (results.errors.length > 0) {
            console.log('Erros durante a leitura:', results.errors);
          }
          try {
            const parsedData: ImportDataType[] = results.data.map((row: any, index: number) => {
              const getFieldValue = (keywords: string[]) => {
                const key = Object.keys(row).find(k => keywords.some(keyword => k.toLowerCase().includes(keyword)));
                return row[key] || '';
              };
              
              // Log detalhado para debug das primeiras linhas
              if (index < 3) {
                console.log(`CSV Linha ${index + 1}:`, {
                  dataEnvio: getFieldValue(['data', 'data envio', 'data de envio']),
                  cliente: getFieldValue(['cliente']),
                  cpfCnpj: getFieldValue(['cpf', 'cnpj'])
                });
              }
              
              return {
                dataEnvio: convertExcelDate(getFieldValue(['data', 'data envio', 'data de envio'])),
                atraso: Number(getFieldValue(['atraso'])) || 0,
                cpfCnpj: formatCpfCnpj(getFieldValue(['cpf', 'cnpj'])),
                cliente: String(getFieldValue(['cliente'])),
                contrato: String(getFieldValue(['contrato'])),
                vencimento: String(getFieldValue(['vencimento'])),
                valor: Number(getFieldValue(['valor']).toString().replace(/[^0-9.-]/g, '')) || 0,
                riscoTotal: Number(getFieldValue(['risco total']).toString().replace(/[^0-9.-]/g, '')) || 0,
                scoreWhatsapp: Number(getFieldValue(['score whatsapp'])) || 0,
                telefone: normalizePhone(String(getFieldValue(['telefone']))),
                // Usar risco total como valor principal para CSV também
                valorAtualizado: Number(getFieldValue(['risco total']).toString().replace(/[^0-9.-]/g, '')) || 0,
                valorAtualizadoRiscoTotal: Number(getFieldValue(['valor atualizado risco']).toString().replace(/[^0-9.-]/g, '')) || 0,
                cpfCnpjDisparo: formatCpfCnpj(getFieldValue(['disparo'])) || formatCpfCnpj(getFieldValue(['cpf', 'cnpj'])),
                valorMenos30: Number(getFieldValue(['valor -30', 'valor 30']).toString().replace(/[^0-9.-]/g, '')) || 0,
                riscoTotalMenos30: Number(getFieldValue(['risco total -30', 'risco 30']).toString().replace(/[^0-9.-]/g, '')) || 0,
                blocklist: String(getFieldValue(['blocklist', 'bloqueio'])).toLowerCase() || 'não'
              };
            });
            console.log(`✅ CSV processado com sucesso: ${parsedData.length} registros (de ${results.data.length} linhas lidas)`);
            resolve(parsedData);
          } catch (error) {
            reject(error);
          }
        },
        error: error => reject(error)
      });
    });
  };
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      toast({
        title: "Formato inválido",
        description: "Por favor, selecione um arquivo CSV ou Excel (.xlsx, .xls)",
        variant: "destructive"
      });
      return;
    }

    // Verificar se já existem dados importados no banco
    try {
      const { count } = await supabase
        .from('imported_data_records')
        .select('*', { count: 'exact', head: true });
        
      if (count && count > 0) {
        toast({
          title: "Base já contém dados",
          description: "A base precisa ser limpa antes de importar novos dados. Use o botão 'Limpar Dados' primeiro.",
          variant: "destructive"
        });
        return;
      }
    } catch (error) {
      console.error('Erro ao verificar dados existentes:', error);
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
      setImportedData(parsedData);
      
      // Salvar dados no banco automaticamente após importação
      try {
        const dataToInsert = parsedData.map(item => ({
          data_envio: item.dataEnvio,
          atraso: item.atraso,
          cpf_cnpj: item.cpfCnpj,
          cliente: item.cliente,
          contrato: item.contrato,
          vencimento: item.vencimento,
          valor: item.valor,
          risco_total: item.riscoTotal,
          score_whatsapp: item.scoreWhatsapp,
          telefone: item.telefone,
          valor_atualizado: item.valorAtualizado,
          valor_atualizado_risco_total: item.valorAtualizadoRiscoTotal,
          cpf_cnpj_disparo: item.cpfCnpjDisparo,
          valor_menos30: item.valorMenos30,
          risco_total_menos30: item.riscoTotalMenos30,
          blocklist: item.blocklist,
          is_blocked: item.blocklist?.toLowerCase() === 'sim'
        }));

        const { error: insertError } = await supabase
          .from('imported_data_records')
          .insert(dataToInsert);

        if (insertError) {
          console.error('Erro ao salvar dados:', insertError);
          toast({
            title: "Erro ao salvar dados",
            description: "Os dados foram importados mas não foram salvos no banco.",
            variant: "destructive"
          });
        } else {
          console.log('Dados salvos automaticamente no banco');
        }
      } catch (error) {
        console.error('Erro ao salvar dados automaticamente:', error);
      }
      
      toast({
        title: "Importação concluída!",
        description: `${parsedData.length} registros foram importados e salvos automaticamente.`
      });
    } catch (error) {
      console.error('Erro na importação:', error);
      toast({
        title: "Erro na importação",
        description: "Ocorreu um erro ao processar o arquivo. Verifique o formato e tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };
  const handleProcessData = async () => {
    // Verificar se já existem mensagens processadas no banco
    try {
      const {
        data: existingMessages
      } = await supabase.from('messages_sent_records').select('id', {
        count: 'exact',
        head: true
      });
      if (existingMessages && existingMessages.length > 0) {
        toast({
          title: "Base já processada",
          description: "A base já foi processada. Use 'Limpar Dados' para reprocessar.",
          variant: "destructive"
        });
        return;
      }
    } catch (error) {
      console.error('Erro ao verificar mensagens existentes:', error);
    }
    
    processData();
    
    // Salvar snapshot histórico automaticamente após processamento
    try {
      const { data: snapshotId, error: snapshotError } = await supabase.rpc('salvar_snapshot_historico');
      if (snapshotError) {
        console.error('Erro ao salvar snapshot histórico:', snapshotError);
      } else {
        console.log('Snapshot histórico salvo com ID:', snapshotId);
      }
    } catch (error) {
      console.error('Erro ao executar função de snapshot:', error);
    }
    
    toast({
      title: "Dados processados!",
      description: "Base de mensagens foi gerada automaticamente e snapshot histórico salvo."
    });
  };
  const handleClearData = () => {
    clearData();
    setFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast({
      title: "Dados limpos",
      description: "Todos os dados foram removidos do sistema."
    });
  };
  const downloadTemplate = () => {
    const headers = ["DATA DE ENVIO", "ATRASO", "CPF/CNPJ", "CLIENTE", "CONTRATO", "VENCIMENTO", "VALOR", "RISCO TOTAL", "SCORE WHATSAPP", "TELEFONE", "VALOR ATUALIZADO", "VALOR ATUALIZADO RISCO TOTAL", "CPF/CNPJ DISPARO", "VALOR -30%", "RISCO TOTAL -30%"];
    const csvContent = headers.join(",") + "\n" + "45849,30,12345678901,João Silva,CNT001234,45750,1500.00,2000.00,3,11999887766,1650.00,2200.00,12345678901,1050.00,1400.00";
    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });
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
        description: "Base de disparos foi estornada com sucesso."
      });
    } else {
      toast({
        title: "Nenhuma base para estornar",
        description: "Não há base de disparos processada para estornar.",
        variant: "destructive"
      });
    }
  };
  const requiredFields = ["ATRASO", "CPF/CNPJ", "CLIENTE", "CONTRATO", "VENCIMENTO", "VALOR", "RISCO TOTAL", "SCORE WHATSAPP", "TELEFONE", "VALOR ATUALIZADO", "VALOR ATUALIZADO RISCO TOTAL", "CPF/CNPJ DISPARO", "VALOR -30%", "RISCO TOTAL -30%"];
  return <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Gestão de Dados</h1>
        <p className="text-muted-foreground">
          Importe planilhas ou cadastre dados manualmente
        </p>
      </div>

      {/* Tabs para dividir importação e dados manuais */}
      <Tabs defaultValue="import" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="import">Importar Planilhas</TabsTrigger>
          <TabsTrigger value="manual">Dados Manuais</TabsTrigger>
        </TabsList>
        
        <TabsContent value="import" className="space-y-6">
          {/* Upload Area */}
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload de Planilha
              </CardTitle>
              <CardDescription>
                Selecione um arquivo CSV ou Excel com os dados de disparos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file-upload">Arquivo de dados</Label>
                <Input id="file-upload" type="file" accept=".csv,.xlsx,.xls" onChange={handleFileUpload} disabled={isUploading} ref={fileInputRef} className="cursor-pointer" />
              </div>
              
              {fileName && <div className="flex items-center gap-2 p-3 bg-success-light rounded-lg">
                  <FileSpreadsheet className="h-4 w-4 text-success" />
                  <span className="text-sm font-medium">{fileName}</span>
                  <Badge variant="secondary" className="ml-auto">
                    {importedData.length} registros
                  </Badge>
                </div>}

              {isUploading && <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  <span className="text-sm">Processando arquivo...</span>
                </div>}
            </CardContent>
          </Card>

          {/* Data Summary */}
          {(fileName || importedData.length > 0) && <Card className="bg-gradient-card border-0 shadow-custom-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-success" />
                  Dados Importados
                </CardTitle>
                <CardDescription>
                  Resumo dos dados carregados no sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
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
                    return importedData.filter(d => d.blocklist === "sim" || blockedNumbers.has(normalizePhone(d.telefone || ''))).length;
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

                <Separator />

                <div className="flex flex-col sm:flex-row gap-3">
                  
                  
                  <Button variant="outline" onClick={() => setConfirmClearOpen(true)} className="flex-1 sm:flex-initial">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Limpar Dados
                  </Button>
                </div>
              </CardContent>
            </Card>}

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
                {requiredFields.map((field, index) => <div key={index} className="flex items-center gap-2 p-2 bg-background/30 rounded">
                    <CheckCircle className="h-3 w-3 text-success" />
                    <span className="text-sm font-mono">{field}</span>
                  </div>)}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manual">
          <ManualDataTab />
        </TabsContent>
      </Tabs>

      <ConfirmationDialog open={confirmClearOpen} onOpenChange={setConfirmClearOpen} onConfirm={handleClearData} title="Deseja excluir?" description="Todos os dados importados serão removidos permanentemente." />
    </div>;
}