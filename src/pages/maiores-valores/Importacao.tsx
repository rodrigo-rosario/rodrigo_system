import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileUp, Upload, Download, ArrowLeft, FileText, CheckCircle, AlertCircle, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useMaioresValores } from "@/contexts/MaioresValoresContext";
import { useNavigate } from "react-router-dom";

import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import Papa from "papaparse";

export default function MaioresValoresImportacao() {
  const { user } = useAuth();
  const { fetchData, clearAllData } = useMaioresValores();
  const navigate = useNavigate();
  const [tipoBase, setTipoBase] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedData, setProcessedData] = useState<any[]>([]);
  const [validationResults, setValidationResults] = useState<{
    valid: number;
    invalid: number;
    errors: string[];
  } | null>(null);
  
  if (!user) {
    return null;
  }

  const modelos = {
    cayena: {
      nome: "Base de Clientes Cayena",
      colunas: ["CPF/CNPJ", "CLIENTE", "NOTA FISCAL", "VENCIMENTO", "VALOR"],
      descricao: "Modelo para importação de dados da base Cayena"
    },
    outros: {
      nome: "Base de Outros Clientes", 
      colunas: ["CPF/CNPJ", "CLIENTE", "NOTA FISCAL PARCELA", "VENCIMENTO", "VALOR"],
      descricao: "Modelo para importação de outros tipos de base"
    }
  };

  const handleDownloadTemplate = (tipo: 'cayena' | 'outros') => {
    const modelo = modelos[tipo];
    const csvContent = modelo.colunas.join(',') + '\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_${tipo}_maiores_valores.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setProcessedData([]);
      setValidationResults(null);
    }
  };

  const validateData = (data: any[], tipo: 'cayena' | 'outros') => {
    const errors: string[] = [];
    let validCount = 0;
    let invalidCount = 0;

    const validatedData = data.map((row, index) => {
      const rowErrors: string[] = [];
      const lineNumber = index + 2; // +2 porque começa na linha 2 (após cabeçalho)

      // Validar CPF/CNPJ
      if (!row['CPF/CNPJ'] || row['CPF/CNPJ'].toString().trim() === '') {
        rowErrors.push(`Linha ${lineNumber}: CPF/CNPJ não pode estar vazio`);
      }

      // Validar Cliente
      if (!row['CLIENTE'] || row['CLIENTE'].toString().trim() === '') {
        rowErrors.push(`Linha ${lineNumber}: Nome do cliente não pode estar vazio`);
      }

      // Validar Nota Fiscal
      const notaFiscalField = tipo === 'cayena' ? 'NOTA FISCAL' : 'NOTA FISCAL PARCELA';
      if (!row[notaFiscalField] || row[notaFiscalField].toString().trim() === '') {
        rowErrors.push(`Linha ${lineNumber}: ${notaFiscalField} não pode estar vazia`);
      }

      // Validar Vencimento
      if (!row['VENCIMENTO'] || row['VENCIMENTO'].toString().trim() === '') {
        rowErrors.push(`Linha ${lineNumber}: Vencimento não pode estar vazio`);
      } else {
        // Validar formato de data
        const dateStr = row['VENCIMENTO'].toString();
        const dateRegex = /^\d{1,2}\/\d{1,2}\/\d{4}$/;
        if (!dateRegex.test(dateStr)) {
          rowErrors.push(`Linha ${lineNumber}: Vencimento deve estar no formato DD/MM/AAAA`);
        }
      }

      // Validar Valor
      if (!row['VALOR'] || row['VALOR'].toString().trim() === '') {
        rowErrors.push(`Linha ${lineNumber}: Valor não pode estar vazio`);
      } else {
        const valor = parseFloat(row['VALOR'].toString().replace(',', '.'));
        if (isNaN(valor) || valor <= 0) {
          rowErrors.push(`Linha ${lineNumber}: Valor deve ser um número válido maior que zero`);
        }
      }

      if (rowErrors.length > 0) {
        errors.push(...rowErrors);
        invalidCount++;
        return null;
      } else {
        validCount++;
        return {
          ...row,
          tipo_base: tipo,
          linha: lineNumber
        };
      }
    }).filter(Boolean);

    return {
      validatedData,
      results: {
        valid: validCount,
        invalid: invalidCount,
        errors
      }
    };
  };

  const processFile = async () => {
    if (!selectedFile || !tipoBase) {
      toast({
        title: "Erro",
        description: "Selecione um arquivo e o tipo de base primeiro",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      const text = await selectedFile.text();
      
      Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const { validatedData, results: validation } = validateData(results.data, tipoBase as 'cayena' | 'outros');
          
          setProcessedData(validatedData);
          setValidationResults(validation);
          setIsProcessing(false);

          if (validation.invalid > 0) {
            toast({
              title: "Arquivo processado com erros",
              description: `${validation.valid} registros válidos, ${validation.invalid} com erros`,
              variant: "destructive"
            });
          } else {
            toast({
              title: "Arquivo processado com sucesso",
              description: `${validation.valid} registros válidos encontrados`,
            });
          }
        },
        error: () => {
          setIsProcessing(false);
          toast({
            title: "Erro ao processar arquivo",
            description: "Verifique se o arquivo está no formato correto",
            variant: "destructive"
          });
        }
      });
    } catch (error) {
      setIsProcessing(false);
      toast({
        title: "Erro ao ler arquivo",
        description: "Não foi possível ler o arquivo selecionado",
        variant: "destructive"
      });
    }
  };

  const saveToDatabase = async () => {
    if (processedData.length === 0) {
      toast({
        title: "Nenhum dado para salvar",
        description: "Processe um arquivo primeiro",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      const dataToInsert = processedData.map(row => {
        const notaFiscalField = tipoBase === 'cayena' ? 'NOTA FISCAL' : 'NOTA FISCAL PARCELA';
        
        // Converter data DD/MM/AAAA para YYYY-MM-DD
        const [day, month, year] = row['VENCIMENTO'].split('/');
        const vencimento = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        
        return {
          cpf_cnpj: row['CPF/CNPJ'].toString().trim(),
          cliente: row['CLIENTE'].toString().trim(),
          nota_fiscal: row[notaFiscalField].toString().trim(),
          parcela: tipoBase === 'outros' ? row[notaFiscalField].toString().trim() : null,
          vencimento,
          valor: parseFloat(row['VALOR'].toString().replace(',', '.')),
          risco_total: parseFloat(row['VALOR'].toString().replace(',', '.')), // Usar valor como risco_total por padrão
          tipo_base: tipoBase,
          imported_by: null  // DADOS GLOBAIS - não vinculados a usuário específico
        };
      });

      const { error } = await supabase
        .from('maiores_valores_data')
        .insert(dataToInsert);

      if (error) {
        throw error;
      }

      setIsProcessing(false);
      
      // 🔄 ATUALIZAR DADOS GLOBALMENTE - forçar refetch em todos os contextos
      await fetchData();
      
      toast({
        title: "Dados salvos com sucesso",
        description: `${dataToInsert.length} registros foram importados globalmente`,
      });

      // Limpar formulário
      setSelectedFile(null);
      setProcessedData([]);
      setValidationResults(null);
      setTipoBase("");

    } catch (error: any) {
      setIsProcessing(false);
      toast({
        title: "Erro ao salvar dados",
        description: error.message || "Erro desconhecido",
        variant: "destructive"
      });
    }
  };

  const handleClearData = async () => {
    if (!confirm('Tem certeza que deseja limpar todos os dados importados? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      await clearAllData();
      toast({
        title: "Dados limpos com sucesso",
        description: "Todos os dados do módulo Maiores Valores foram removidos",
      });
    } catch (error: any) {
      toast({
        title: "Erro ao limpar dados",
        description: error.message || "Erro desconhecido",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Importação de Dados - Maiores Valores
          </h1>
          <p className="text-muted-foreground">
            Importe dados específicos para análise de maiores valores
          </p>
        </div>
        <Button 
          variant="destructive"
          onClick={handleClearData}
          className="flex items-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Limpar Dados
        </Button>
      </div>

      {/* Seleção do Tipo de Base */}
      <Card>
        <CardHeader>
          <CardTitle>Selecione o Tipo de Base</CardTitle>
          <CardDescription>
            Escolha o modelo de importação adequado para seus dados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={tipoBase} onValueChange={setTipoBase}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione o tipo de base" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cayena">Base de Clientes Cayena</SelectItem>
              <SelectItem value="outros">Base de Outros Clientes</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Área de Upload e Templates */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileUp className="w-5 h-5" />
              Importar Planilha
            </CardTitle>
            <CardDescription>
              Faça upload de planilhas Excel ou CSV com dados de clientes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!tipoBase ? (
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                <FileText className="w-8 h-8 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Selecione primeiro o tipo de base para continuar
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium mb-2">Modelo Selecionado: {modelos[tipoBase as keyof typeof modelos].nome}</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    {modelos[tipoBase as keyof typeof modelos].descricao}
                  </p>
                  <div className="text-xs font-mono bg-background p-2 rounded border">
                    {modelos[tipoBase as keyof typeof modelos].colunas.join(' | ')}
                  </div>
                </div>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                  <Upload className="w-8 h-8 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-4">
                    {selectedFile ? `Arquivo selecionado: ${selectedFile.name}` : "Arraste arquivos aqui ou clique para selecionar"}
                  </p>
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload">
                    <Button asChild className="cursor-pointer">
                      <span>{selectedFile ? "Trocar Arquivo" : "Selecionar Arquivo"}</span>
                    </Button>
                  </label>
                </div>
                
                {/* Botões de Ação */}
                {selectedFile && (
                  <div className="flex gap-2">
                    <Button 
                      onClick={processFile} 
                      disabled={isProcessing}
                      className="flex-1"
                    >
                      {isProcessing ? "Processando..." : "Processar Arquivo"}
                    </Button>
                    {processedData.length > 0 && (
                      <Button 
                        onClick={saveToDatabase} 
                        disabled={isProcessing}
                        variant="success"
                        className="flex-1"
                      >
                        {isProcessing ? "Salvando..." : "Salvar no Banco"}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              Templates de Importação
            </CardTitle>
            <CardDescription>
              Baixe os modelos específicos para cada tipo de base
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {Object.entries(modelos).map(([key, modelo]) => (
                <div key={key} className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-1">{modelo.nome}</h4>
                  <p className="text-sm text-muted-foreground mb-3">{modelo.descricao}</p>
                  <div className="text-xs font-mono bg-muted p-2 rounded mb-3">
                    {modelo.colunas.join(' | ')}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleDownloadTemplate(key as 'cayena' | 'outros')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Template {modelo.nome}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Instruções */}
      <Card>
        <CardHeader>
          <CardTitle>Instruções de Importação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Base de Clientes Cayena</h4>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                <li>• CPF/CNPJ: Documento do cliente (apenas números)</li>
                <li>• CLIENTE: Nome completo do cliente</li>
                <li>• NOTA FISCAL: Número da nota fiscal</li>
                <li>• VENCIMENTO: Data no formato DD/MM/AAAA</li>
                <li>• VALOR: Valor em formato numérico (ex: 1500.50)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Base de Outros Clientes</h4>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                <li>• CPF/CNPJ: Documento do cliente (apenas números)</li>
                <li>• CLIENTE: Nome completo do cliente</li>
                <li>• NOTA FISCAL PARCELA: Número da nota fiscal com parcela</li>
                <li>• VENCIMENTO: Data no formato DD/MM/AAAA</li>
                <li>• VALOR: Valor em formato numérico (ex: 1500.50)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resultados da Validação */}
      {validationResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {validationResults.invalid > 0 ? (
                <AlertCircle className="w-5 h-5 text-destructive" />
              ) : (
                <CheckCircle className="w-5 h-5 text-success" />
              )}
              Resultados da Validação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 p-3 bg-success/10 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-success" />
                  <span className="font-medium">{validationResults.valid} registros válidos</span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-destructive" />
                  <span className="font-medium">{validationResults.invalid} registros com erro</span>
                </div>
              </div>

              {validationResults.errors.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2 text-destructive">Erros encontrados:</h4>
                  <div className="max-h-48 overflow-y-auto bg-destructive/5 p-3 rounded-lg">
                    {validationResults.errors.map((error, index) => (
                      <p key={index} className="text-sm text-destructive mb-1">
                        {error}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}