import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileSpreadsheet, AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import * as XLSX from 'xlsx';
import { parse } from 'papaparse';
import { createDateKeyInSaoPaulo } from '@/lib/timezone-utils';
import { useBatchProcessor } from '@/hooks/useBatchProcessor';
import ProgressBar from '@/components/ProgressBar';

interface ImportedData {
  date: string;
  days_late: number;
  messages_sent: number;
  messages_delivered: number;
  messages_read: number;
  button_clicks: Record<string, number>;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

const MessageReturnImport = ({ onImportSuccess }: { onImportSuccess: () => void }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [processedData, setProcessedData] = useState<ImportedData[]>([]);
  const [progressData, setProgressData] = useState({
    progress: 0,
    total: 0,
    processed: 0,
    stage: '',
    isVisible: false
  });

  const { upsertDataBatch } = useBatchProcessor({
    batchSize: 500,
    onProgress: (processed, total, stage) => {
      setProgressData({
        progress: (processed / total) * 100,
        total,
        processed,
        stage,
        isVisible: total > 100 // Mostrar progresso para arquivos com mais de 100 registros
      });
    },
    onError: (error, batchIndex) => {
      console.error(`Erro no lote ${batchIndex}:`, error);
    }
  });

  const normalizeHeader = (header: string): string => {
    return header
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove acentos
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
  };

  const mapHeaderToField = (header: string): string | null => {
    const normalized = normalizeHeader(header);
    
    const headerMap: Record<string, string> = {
      'data': 'date',
      'dia_de_atraso': 'days_late',
      'dias_de_atraso': 'days_late',
      'dia_atraso': 'days_late',
      'dias_atraso': 'days_late',
      'mensagens_enviadas': 'messages_sent',
      'mensagens_entregues': 'messages_delivered',
      'mensagens_lidas': 'messages_read',
      'clique_converse_com_especialista': 'clique_converse_especialista',
      'clique_receber_2_via': 'clique_receber_2_via',
      'converse_com_especialista': 'clique_converse_especialista',
      'receber_2_via': 'clique_receber_2_via',
      'falar_com_especialista': 'clique_converse_especialista',
      'solicitar_2_via': 'clique_receber_2_via'
    };

    return headerMap[normalized] || null;
  };

  const parseDate = (dateValue: any): Date | null => {
    if (!dateValue) return null;

    // Se for um número (Excel serial date)
    if (typeof dateValue === 'number') {
      const excelEpoch = new Date(1900, 0, 1);
      const days = dateValue - 2; // Excel conta 1/1/1900 como dia 1, mas há um bug do ano 1900
      return new Date(excelEpoch.getTime() + days * 24 * 60 * 60 * 1000);
    }

    // Se for string, tentar vários formatos
    if (typeof dateValue === 'string') {
      // Formato dd/mm/yyyy
      const ddmmyyyy = dateValue.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (ddmmyyyy) {
        const [, day, month, year] = ddmmyyyy;
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      }

      // Formato yyyy-mm-dd
      const yyyymmdd = dateValue.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (yyyymmdd) {
        const [, year, month, day] = yyyymmdd;
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      }

      // Tentar parse direto
      const parsed = new Date(dateValue);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }

    return null;
  };

  const validateData = (data: any[]): { valid: ImportedData[], errors: ValidationError[] } => {
    const validData: ImportedData[] = [];
    const errors: ValidationError[] = [];

    data.forEach((row, index) => {
      const rowNum = index + 2; // +2 porque começamos da linha 2 (linha 1 é cabeçalho)
      const validatedRow: Partial<ImportedData> = {};

      // Validar data
      const dateValue = row.date;
      const parsedDate = parseDate(dateValue);
      if (!parsedDate) {
        errors.push({
          row: rowNum,
          field: 'Data',
          message: 'Data inválida ou em formato não reconhecido'
        });
      } else {
        validatedRow.date = createDateKeyInSaoPaulo(parsedDate);
      }

      // Validar dias de atraso
      const daysLate = parseInt(row.days_late);
      if (isNaN(daysLate) || daysLate < 0) {
        errors.push({
          row: rowNum,
          field: 'Dia de atraso',
          message: 'Deve ser um número inteiro positivo'
        });
      } else {
        validatedRow.days_late = daysLate;
      }

      // Validar mensagens enviadas
      const messagesSent = parseInt(row.messages_sent);
      if (isNaN(messagesSent) || messagesSent < 0) {
        errors.push({
          row: rowNum,
          field: 'Mensagens enviadas',
          message: 'Deve ser um número inteiro positivo'
        });
      } else {
        validatedRow.messages_sent = messagesSent;
      }

      // Validar mensagens entregues
      const messagesDelivered = parseInt(row.messages_delivered);
      if (isNaN(messagesDelivered) || messagesDelivered < 0) {
        errors.push({
          row: rowNum,
          field: 'Mensagens entregues',
          message: 'Deve ser um número inteiro positivo'
        });
      } else {
        validatedRow.messages_delivered = messagesDelivered;
      }

      // Validar mensagens lidas
      const messagesRead = parseInt(row.messages_read);
      if (isNaN(messagesRead) || messagesRead < 0) {
        errors.push({
          row: rowNum,
          field: 'Mensagens lidas',
          message: 'Deve ser um número inteiro positivo'
        });
      } else {
        validatedRow.messages_read = messagesRead;
      }

      // Processar cliques em botões
      const buttonClicks: Record<string, number> = {};
      
      if (row.clique_converse_especialista !== undefined) {
        const clicks = parseInt(row.clique_converse_especialista);
        if (isNaN(clicks) || clicks < 0) {
          errors.push({
            row: rowNum,
            field: 'Clique: Converse com especialista',
            message: 'Deve ser um número inteiro positivo'
          });
        } else {
          buttonClicks['Converse com especialista'] = clicks;
        }
      }

      if (row.clique_receber_2_via !== undefined) {
        const clicks = parseInt(row.clique_receber_2_via);
        if (isNaN(clicks) || clicks < 0) {
          errors.push({
            row: rowNum,
            field: 'Clique: Receber 2ª via',
            message: 'Deve ser um número inteiro positivo'
          });
        } else {
          buttonClicks['Receber 2ª via'] = clicks;
        }
      }

      validatedRow.button_clicks = buttonClicks;

      // Se não há erros para esta linha, adicionar aos dados válidos
      if (validatedRow.date && validatedRow.days_late !== undefined && 
          validatedRow.messages_sent !== undefined && validatedRow.messages_delivered !== undefined && 
          validatedRow.messages_read !== undefined) {
        validData.push(validatedRow as ImportedData);
      }
    });

    return { valid: validData, errors };
  };

  const processExcelFile = async (file: File): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

          if (jsonData.length < 2) {
            reject(new Error('Planilha deve conter pelo menos uma linha de cabeçalho e uma linha de dados'));
            return;
          }

          const headers = (jsonData[0] as string[]).map(h => h?.toString() || '');
          const rows = jsonData.slice(1) as any[][];

          // Mapear cabeçalhos
          const mappedData = rows.map(row => {
            const mappedRow: any = {};
            headers.forEach((header, index) => {
              const mappedField = mapHeaderToField(header);
              if (mappedField && row[index] !== undefined && row[index] !== null && row[index] !== '') {
                mappedRow[mappedField] = row[index];
              }
            });
            return mappedRow;
          }).filter(row => Object.keys(row).length > 0); // Filtrar linhas vazias

          resolve(mappedData);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
      reader.readAsArrayBuffer(file);
    });
  };

  const processCsvFile = async (file: File): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      parse(file, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => mapHeaderToField(header) || header,
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error(`Erro no CSV: ${results.errors[0].message}`));
            return;
          }
          resolve(results.data);
        },
        error: (error) => reject(error)
      });
    });
  };

  const saveToDatabase = async (data: ImportedData[]) => {
    const records = data.map(item => ({
      date: item.date,
      days_late: item.days_late,
      messages_sent: item.messages_sent,
      messages_delivered: item.messages_delivered,
      messages_read: item.messages_read,
      messages_error: Math.max(0, item.messages_sent - item.messages_delivered),
      button_clicks: Object.entries(item.button_clicks).map(([name, count]) => `${name}: ${count}`),
      source: 'planilha'
    }));

    console.log(`🔄 Importando ${records.length} registros de retorno de mensagens`);
    
    // Usar processamento em lote para grandes volumes
    const result = await upsertDataBatch(
      'manual_indicators',
      records,
      ['date', 'days_late'],
      'Salvando dados de retorno'
    );

    if (!result.success) {
      throw new Error(`Falha na importação: ${result.errors.length} lotes falharam`);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setFileName(file.name);
    setValidationErrors([]);
    setProcessedData([]);

    try {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      let rawData: any[];

      if (fileExtension === 'csv') {
        rawData = await processCsvFile(file);
      } else if (['xlsx', 'xls'].includes(fileExtension || '')) {
        rawData = await processExcelFile(file);
      } else {
        throw new Error('Formato de arquivo não suportado. Use CSV ou Excel (.xlsx/.xls)');
      }

      const { valid, errors } = validateData(rawData);
      
      if (errors.length > 0) {
        setValidationErrors(errors);
        toast({
          title: 'Erro de validação',
          description: `Encontrados ${errors.length} erro(s) na planilha`,
          variant: 'destructive',
        });
        return;
      }

      if (valid.length === 0) {
        throw new Error('Nenhum dado válido encontrado na planilha');
      }

      await saveToDatabase(valid);
      setProcessedData(valid);

      toast({
        title: 'Sucesso',
        description: `${valid.length} registro(s) importado(s) com sucesso`,
      });

      onImportSuccess();
      
      // Limpar form
      event.target.value = '';
      setFileName('');

    } catch (error: any) {
      console.error('Erro na importação:', error);
      toast({
        title: 'Erro na importação',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5" />
          Importar Retorno de Mensagens
        </CardTitle>
        <CardDescription>
          Faça upload de uma planilha CSV ou Excel com os dados de retorno das mensagens
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="file-upload">Selecionar arquivo</Label>
          <div className="mt-1">
            <Input
              id="file-upload"
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              disabled={isUploading}
              className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
          </div>
          {fileName && (
            <p className="text-sm text-muted-foreground mt-2">
              Arquivo selecionado: {fileName}
            </p>
          )}
        </div>

        {isUploading && (
          <div className="flex items-center gap-2 text-sm">
            <Upload className="h-4 w-4 animate-spin" />
            Processando arquivo...
          </div>
        )}

        {/* Barra de Progresso */}
        <ProgressBar 
          progress={progressData.progress}
          total={progressData.total}
          processed={progressData.processed}
          stage={progressData.stage}
          fileName={fileName}
          isVisible={progressData.isVisible}
        />

        {validationErrors.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              <span className="font-medium">Erros encontrados:</span>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {validationErrors.map((error, index) => (
                <div key={index} className="text-sm bg-destructive/10 p-2 rounded">
                  <strong>Linha {error.row}, campo "{error.field}":</strong> {error.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {processedData.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-4 w-4" />
              <span className="font-medium">Importação concluída com sucesso!</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {processedData.length} registro(s) processado(s) e salvo(s) na base de dados.
            </p>
          </div>
        )}

        <div className="text-xs text-muted-foreground space-y-1">
          <p><strong>Colunas obrigatórias:</strong></p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Data (formato dd/mm/aaaa)</li>
            <li>Dia de atraso (número inteiro)</li>
            <li>Mensagens enviadas (número inteiro)</li>
            <li>Mensagens entregues (número inteiro)</li>
            <li>Mensagens lidas (número inteiro)</li>
            <li>Clique: Converse com especialista (número inteiro, opcional)</li>
            <li>Clique: Receber 2ª via (número inteiro, opcional)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default MessageReturnImport;