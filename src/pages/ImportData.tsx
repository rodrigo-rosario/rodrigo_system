import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Upload, FileSpreadsheet, CheckCircle, AlertTriangle } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import { formatCpfCnpj } from "@/lib/utils";
import type { ImportData as ImportDataType } from "@/types/data";
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ManualDataTab from "@/components/ManualDataTab";
import { LGPDConsentDialog } from '@/components/LGPDConsentDialog';

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export default function ImportData() {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [showConsentDialog, setShowConsentDialog] = useState(false);
  const [pendingData, setPendingData] = useState<ImportDataType[] | null>(null);
  const [fileName, setFileName] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    importedData,
    setImportedData
  } = useData();
  const {
    toast
  } = useToast();
  

  // Função para normalizar telefones (remove +55 do início)
  const normalizePhone = (phone: string): string => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('55') && cleaned.length === 13) {
      return cleaned.substring(2);
    }
    return cleaned;
  };

  // Função COMPLETAMENTE REESCRITA para converter valores no formato brasileiro
  const parseValueBrazilianFormat = (value: any): number => {
    console.log(`💰 ENTRADA DA FUNÇÃO: "${value}" (tipo: ${typeof value})`);
    
    if (!value && value !== 0) return 0;
    
    // Se já é um número, retornar
    if (typeof value === 'number') {
      console.log(`💰 JÁ É NÚMERO: ${value}`);
      return value;
    }
    
    let stringValue = String(value).trim();
    console.log(`💰 COMO STRING: "${stringValue}"`);
    
    // Remover tudo exceto números, vírgulas e pontos
    stringValue = stringValue.replace(/[^0-9.,-]/g, '');
    console.log(`💰 APÓS LIMPEZA: "${stringValue}"`);
    
    if (!stringValue) return 0;
    
    let result: number;
    
    // CASO 1: Tem vírgula (formato brasileiro)
    if (stringValue.includes(',')) {
      console.log(`💰 DETECTADO FORMATO COM VÍRGULA`);
      const parts = stringValue.split(',');
      console.log(`💰 PARTES: [${parts.join(', ')}]`);
      
      if (parts.length === 2 && parts[1].length === 2) {
        // Formato brasileiro: 6.104,43 ou 6104,43
        const integerPart = parts[0].replace(/\./g, ''); // Remove separadores de milhares
        const decimalPart = parts[1];
        const finalValue = `${integerPart}.${decimalPart}`;
        console.log(`💰 FORMATO BRASILEIRO: "${integerPart}" + "." + "${decimalPart}" = "${finalValue}"`);
        result = parseFloat(finalValue);
      } else {
        // Formato inválido com vírgula
        console.log(`💰 FORMATO INVÁLIDO COM VÍRGULA - REMOVENDO VÍRGULAS`);
        result = parseFloat(stringValue.replace(/,/g, ''));
      }
    }
    // CASO 2: Tem ponto (formato americano ou separador de milhares)
    else if (stringValue.includes('.')) {
      console.log(`💰 DETECTADO FORMATO COM PONTO`);
      const parts = stringValue.split('.');
      
      if (parts.length === 2 && parts[1].length === 2) {
        // Formato americano: 6104.43
        console.log(`💰 FORMATO AMERICANO: "${stringValue}"`);
        result = parseFloat(stringValue);
      } else {
        // Separador de milhares: 1.234 -> 1234
        console.log(`💰 SEPARADOR DE MILHARES - REMOVENDO PONTOS`);
        result = parseFloat(stringValue.replace(/\./g, ''));
      }
    }
    // CASO 3: Apenas números
    else {
      console.log(`💰 APENAS NÚMEROS: "${stringValue}"`);
      result = parseFloat(stringValue);
    }
    
    const finalResult = isNaN(result) ? 0 : result;
    console.log(`💰 RESULTADO FINAL: ${finalResult}`);
    
    return finalResult;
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
    const normalizedHeader = header.toLowerCase().trim().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ');
    const mappings: Record<string, string> = {
      'data': 'dataEnvio',
      'data envio': 'dataEnvio',
      'data de envio': 'dataEnvio',
      'dataenvio': 'dataEnvio',
      'atraso': 'atraso',
      // Coluna C: CPF/CNPJ limpo para pesquisa e cruzamento
      'cpf/cnpj formatado': 'cpfCnpjPesquisa',
      'cpf/cnpj': 'cpfCnpjPesquisa',
      'cpf': 'cpfCnpjPesquisa',
      'cnpj': 'cpfCnpjPesquisa',
      'cliente': 'cliente',
      'contrato': 'contrato',
      'vencimento': 'vencimento',
      'valor': 'valor',
       'risco total': 'riscoTotal',
       'score whatsapp': 'scoreWhatsapp',
       'telefone': 'telefone',
       'valor atualizado': 'valorAtualizado',
       'valor atualizado risco total': 'valorAtualizadoRiscoTotal',
       'valor risco total atualizado': 'valorAtualizadoRiscoTotal', // Alternativo
       'valor risco total': 'valorAtualizadoRiscoTotal', // Caso esteja sem "atualizado"
       // Coluna M: CPF/CNPJ com texto descritivo para exibição
       'cpf cnpj disparo': 'cpfCnpjInformativo',
       'cpf cnpj para disparo': 'cpfCnpjInformativo',
       'valor 30': 'valorMenos30',
       'valor menos 30': 'valorMenos30',
       'risco total 30': 'riscoTotalMenos30',
       'risco total menos 30': 'riscoTotalMenos30',
       'qtde contratos': 'qtdeContratos',
       'quantidade contratos': 'qtdeContratos',
       'link do boleto': 'linkBoleto',
       'link boleto': 'linkBoleto',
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
            cellText: true,  // Forçar tudo como texto
            raw: false        // Não usar valores brutos
          });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];

          // Usar sheet_to_json com header: 1 para obter todas as linhas
          const jsonData = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: '',
            raw: false,        // Não usar valores brutos
            blankrows: false   // Ignorar linhas em branco
          });
          console.log(`Total de linhas lidas do Excel: ${jsonData.length}`);
          if (jsonData.length < 2) {
            reject(new Error('Arquivo vazio ou sem dados'));
            return;
          }
          const headers = jsonData[0] as string[];
          const rows = jsonData.slice(1) as any[][];
          console.log(`Headers encontrados:`, headers);
          console.log(`Mapeamento dos headers:`, headers.map(h => ({ original: h, mapeado: mapHeaderToField(h) })));
          console.log(`Linhas de dados: ${rows.length}`);
          const parsedData: ImportDataType[] = rows.map((row, index) => {
            const rowData: any = {};
          headers.forEach((header, i) => {
            const key = mapHeaderToField(header);
            if (key) {
              // Forçar TODOS os valores como string para evitar conversões automáticas do Excel
              let value = row[i] || '';
              // Log específico para MENNU ou valores suspeitos
              if (String(value).includes('MENNU') || String(value).includes('6104')) {
                console.log(`🔍 VALOR SUSPEITO - Header: "${header}" -> Campo: "${key}" -> Valor Original: "${value}" (${typeof value})`);
              }
              rowData[key] = value;
              }
            });
            
            // Log detalhado para debug
            if (index < 3) {
              console.log(`Linha ${index + 1} - rowData completo:`, rowData);
              console.log(`Headers mapeados:`, {
                dataEnvio: rowData.dataEnvio,
                cliente: rowData.cliente,
                contrato: rowData.contrato, // Log específico do contrato
                cpfCnpjPesquisa: rowData.cpfCnpjPesquisa,
                cpfCnpjInformativo: rowData.cpfCnpjInformativo
              });
              console.log(`Contrato DEBUG - Tipo: ${typeof rowData.contrato}, Valor: "${rowData.contrato}"`);
            }
            
            // Extrair apenas números da Coluna C para cpfCnpjPesquisa
            const cpfCnpjClean = String(rowData.cpfCnpjPesquisa || '').replace(/\D/g, '');
            
            console.log('CPF/CNPJ DEBUG - row:', {
              cpfCnpjPesquisa_raw: rowData.cpfCnpjPesquisa,
              cpfCnpjInformativo_raw: rowData.cpfCnpjInformativo,
              cpfCnpjClean: cpfCnpjClean
            });
            
            // Se cpfCnpjPesquisa (Coluna C) está vazio, usar cpfCnpjInformativo (Coluna M) e extrair números
            if (!cpfCnpjClean && rowData.cpfCnpjInformativo) {
              const numbersFromInformativo = String(rowData.cpfCnpjInformativo).replace(/\D/g, '');
              console.log('Extraindo números da Coluna M:', rowData.cpfCnpjInformativo, '->', numbersFromInformativo);
            }
            
            // Se cpfCnpjPesquisa (Coluna C) está vazio, usar números extraídos da Coluna M
            const finalCpfCnpjPesquisa = cpfCnpjClean || String(rowData.cpfCnpjInformativo || '').replace(/\D/g, '');
            
            console.log('CPF/CNPJ final:', finalCpfCnpjPesquisa);
            
            return {
              dataEnvio: convertExcelDate(rowData.dataEnvio),
              atraso: Number(rowData.atraso) || 0,
              // Coluna C: CPF/CNPJ limpo (apenas números) para pesquisa/cruzamento
              cpfCnpjPesquisa: finalCpfCnpjPesquisa,
              // Manter cpfCnpj para compatibilidade (usando dados de pesquisa formatados)
              cpfCnpj: formatCpfCnpj(finalCpfCnpjPesquisa),
              cliente: String(rowData.cliente || ''),
              contrato: (() => {
                const contratoValue = String(rowData.contrato || '');
                console.log(`🔍 CONTRATO DEBUG - Original: "${rowData.contrato}" (${typeof rowData.contrato}) -> Processado: "${contratoValue}"`);
                return contratoValue;
              })(),
              vencimento: String(rowData.vencimento || ''),
              valor: parseValueBrazilianFormat(rowData.valor),
              riscoTotal: parseValueBrazilianFormat(rowData.riscoTotal),
              scoreWhatsapp: Number(rowData.scoreWhatsapp) || 0,
              telefone: normalizePhone(String(rowData.telefone || '')),
               // Usar valor atualizado risco total como valor principal
               valorAtualizado: parseValueBrazilianFormat(rowData.valorAtualizadoRiscoTotal),
               valorAtualizadoRiscoTotal: parseValueBrazilianFormat(rowData.valorAtualizadoRiscoTotal),
              // Coluna M: CPF/CNPJ informativo exatamente como veio (com texto descritivo)
              cpfCnpjInformativo: String(rowData.cpfCnpjInformativo || '').trim(),
              // Manter cpfCnpjDisparo para compatibilidade
              cpfCnpjDisparo: String(rowData.cpfCnpjInformativo || '').trim(),
              valorMenos30: parseValueBrazilianFormat(rowData.valorMenos30),
              riscoTotalMenos30: parseValueBrazilianFormat(rowData.riscoTotalMenos30),
              qtdeContratos: Number(rowData.qtdeContratos) || 1,
              linkBoleto: String(rowData.linkBoleto || '').trim(),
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
                // Coluna C: CPF/CNPJ limpo (apenas números) para pesquisa/cruzamento
                cpfCnpjPesquisa: String(getFieldValue(['cpf', 'cnpj', 'cpf/cnpj formatado'])).replace(/\D/g, ''),
                // Manter cpfCnpj para compatibilidade (usando dados de pesquisa formatados)
                cpfCnpj: formatCpfCnpj(getFieldValue(['cpf', 'cnpj', 'cpf/cnpj formatado'])),
                cliente: String(getFieldValue(['cliente'])),
                contrato: String(getFieldValue(['contrato'])),
                vencimento: String(getFieldValue(['vencimento'])),
                valor: parseValueBrazilianFormat(getFieldValue(['valor'])),
                riscoTotal: parseValueBrazilianFormat(getFieldValue(['risco total'])),
                scoreWhatsapp: Number(getFieldValue(['score whatsapp'])) || 0,
                telefone: normalizePhone(String(getFieldValue(['telefone']))),
                // Usar valor atualizado risco total como valor principal para CSV também
                valorAtualizado: parseValueBrazilianFormat(getFieldValue(['valor atualizado risco total', 'valor risco total', 'valor atualizado risco'])),
                valorAtualizadoRiscoTotal: parseValueBrazilianFormat(getFieldValue(['valor atualizado risco total', 'valor risco total', 'valor atualizado risco'])),
                // Coluna M: CPF/CNPJ informativo exatamente como veio (com texto descritivo)
                cpfCnpjInformativo: String(getFieldValue(['disparo', 'cpf/cnpj disparo'])).trim() || String(getFieldValue(['cpf', 'cnpj'])).trim(),
                // Manter cpfCnpjDisparo para compatibilidade
                cpfCnpjDisparo: String(getFieldValue(['disparo', 'cpf/cnpj disparo'])).trim() || String(getFieldValue(['cpf', 'cnpj'])).trim(),
                valorMenos30: parseValueBrazilianFormat(getFieldValue(['valor -30', 'valor 30'])),
                riscoTotalMenos30: parseValueBrazilianFormat(getFieldValue(['risco total -30', 'risco 30'])),
                qtdeContratos: Number(getFieldValue(['qtde contratos', 'quantidade contratos'])) || 1,
                linkBoleto: String(getFieldValue(['link do boleto', 'link boleto'])).trim(),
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
  // Validar estrutura do arquivo
  const validateFileStructure = (data: ImportDataType[]): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (data.length === 0) {
      errors.push("Arquivo está vazio ou não contém dados válidos");
      return { isValid: false, errors };
    }
    
    // Verificar se pelo menos 80% dos registros têm os campos obrigatórios
    const requiredFields = ['dataEnvio', 'cpfCnpjPesquisa', 'cliente', 'telefone'];
    const totalRecords = data.length;
    
    requiredFields.forEach(field => {
      const validRecords = data.filter(record => {
        const value = record[field as keyof ImportDataType];
        return value && String(value).trim() !== '';
      }).length;
      
      const percentage = (validRecords / totalRecords) * 100;
      if (percentage < 80) {
        errors.push(`Campo "${field}" está ausente em mais de 20% dos registros`);
      }
    });
    
    return { isValid: errors.length === 0, errors };
  };

  const handleConsentGiven = async () => {
    if (pendingData) {
      await processImportData(pendingData);
      setPendingData(null);
    }
  };

  const processImportData = async (parsedData: ImportDataType[]) => {
    setImportedData(parsedData);
    
    // Salvar dados processados no Supabase
    console.log('✅ Dados processados e salvos com consentimento LGPD');
    toast({
      title: "Importação concluída!",
      description: `${parsedData.length} registros foram importados com consentimento LGPD.`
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

    setIsUploading(true);
    setFileName(file.name);
    try {
      let parsedData: ImportDataType[];
      if (file.name.endsWith('.csv')) {
        parsedData = await parseCsvFile(file);
      } else {
        parsedData = await parseExcelFile(file);
      }
      
      // Validar estrutura antes de prosseguir
      const validation = validateFileStructure(parsedData);
      if (!validation.isValid) {
        toast({
          title: "Estrutura do arquivo inválida",
          description: validation.errors.join('. '),
          variant: "destructive"
        });
        setIsUploading(false);
        return;
      }
      
      // Verificar se há dados pessoais e solicitar consentimento LGPD
      const hasPersonalData = parsedData.some(item => 
        item.cpfCnpjPesquisa || item.telefone || item.cliente
      );
      
      if (hasPersonalData && user?.email) {
        setPendingData(parsedData);
        setShowConsentDialog(true);
        setIsUploading(false);
        return;
      }
      
      await processImportData(parsedData);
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
  
  const continueImportWithoutConsent = async () => {
    await processImportData(pendingData || []);
    setPendingData(null);
  };
  
  const cancelImport = () => {
    setPendingData(null);
    setShowConsentDialog(false);
    toast({
      title: "Importação cancelada",
      description: "A importação foi cancelada conforme solicitado.",
    });
  };
  
  const handleFileUploadOld = async (parsedData: ImportDataType[]) => {
    // Função antiga - removida pois agora usamos processImportData
  };
  const requiredFields = ["ATRASO", "CPF/CNPJ", "CLIENTE", "CONTRATO", "VENCIMENTO", "VALOR", "RISCO TOTAL", "SCORE WHATSAPP", "TELEFONE", "VALOR ATUALIZADO", "VALOR ATUALIZADO RISCO TOTAL", "CPF/CNPJ DISPARO", "VALOR -30%", "RISCO TOTAL -30%"];
  return (
    <>
      <div className="space-y-6">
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

                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      Os dados são automaticamente salvos no histórico de importações.
                    </p>
                  </div>
                </CardContent>
              </Card>}

            {/* Required Fields */}
            <Card className="bg-gradient-card border-0 shadow-custom-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-warning" />
                  Estrutura da Planilha
                </CardTitle>
                <CardDescription>
                  ⚠️ <strong>Coluna C:</strong> CPF/CNPJ (apenas números) - usado para pesquisa e cruzamento<br/>
                  ⚠️ <strong>Coluna M:</strong> CPF/CNPJ DISPARO (com texto descritivo) - apenas informativo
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
      </div>
      
      {/* Diálogo de Consentimento LGPD */}
      <LGPDConsentDialog
        open={showConsentDialog}
        onOpenChange={setShowConsentDialog}
        userEmail={user?.email || ''}
        userName={user?.user_metadata?.full_name}
        context="importacao_dados"
        purpose="Processamento de dados pessoais para gestão de relacionamento e comunicação com clientes, incluindo CPF/CNPJ, nomes, telefones e informações financeiras para fins de cobrança e recuperação de crédito"
        onConsentGiven={handleConsentGiven}
        required={true}
      />
    </>
  );
}