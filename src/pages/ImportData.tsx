import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  AlertTriangle,
  Download,
  Trash2
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import type { ImportData as ImportDataType } from "@/types/data";

export default function ImportData() {
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { importedData, setImportedData, processData, clearData } = useData();
  const { toast } = useToast();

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

    setIsUploading(true);
    setFileName(file.name);

    try {
      // Simular processamento do arquivo
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Gerar dados de exemplo baseados no arquivo
      const mockData: ImportDataType[] = Array.from({ length: 150 }, (_, i) => ({
        atraso: Math.floor(Math.random() * 180) + 1,
        cpfCnpj: `${String(Math.floor(Math.random() * 99999999999)).padStart(11, '0')}`,
        cliente: `Cliente ${i + 1}`,
        contrato: `CNT${String(i + 1).padStart(6, '0')}`,
        vencimento: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        valor: Math.floor(Math.random() * 10000) + 100,
        riscoTotal: Math.floor(Math.random() * 15000) + 100,
        scoreWhatsapp: Math.floor(Math.random() * 10) + 1,
        telefone: `11${String(Math.floor(Math.random() * 999999999)).padStart(9, '0')}`,
        valorAtualizado: Math.floor(Math.random() * 12000) + 100,
        valorAtualizadoRiscoTotal: Math.floor(Math.random() * 18000) + 100,
        cpfCnpjDisparo: `${String(Math.floor(Math.random() * 99999999999)).padStart(11, '0')}`,
        valorMenos30: Math.floor(Math.random() * 8000) + 70,
        riscoTotalMenos30: Math.floor(Math.random() * 12000) + 70,
        blocklist: Math.random() > 0.9 ? "sim" : "não"
      }));

      setImportedData(mockData);
      
      toast({
        title: "Importação concluída!",
        description: `${mockData.length} registros foram importados com sucesso.`,
      });

    } catch (error) {
      toast({
        title: "Erro na importação",
        description: "Ocorreu um erro ao processar o arquivo. Tente novamente.",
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

  const handleClearData = () => {
    clearData();
    setFileName("");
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
      "ATRASO", "CPF/CNPJ", "CLIENTE", "CONTRATO", "VENCIMENTO", 
      "VALOR", "RISCO TOTAL", "SCORE WHATSAPP", "TELEFONE", 
      "VALOR ATUALIZADO", "VALOR ATUALIZADO RISCO TOTAL", 
      "CPF/CNPJ DISPARO", "VALOR -30%", "RISCO TOTAL -30%", "BLOCKLIST"
    ];
    
    const csvContent = headers.join(",") + "\n" + 
      "30,12345678901,João Silva,CNT001234,2024-01-15,1500.00,2000.00,3,11999887766,1650.00,2200.00,12345678901,1050.00,1400.00,não";
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "template_importacao.csv";
    link.click();
  };

  const requiredFields = [
    "ATRASO", "CPF/CNPJ", "CLIENTE", "CONTRATO", "VENCIMENTO", 
    "VALOR", "RISCO TOTAL", "SCORE WHATSAPP", "TELEFONE", 
    "VALOR ATUALIZADO", "VALOR ATUALIZADO RISCO TOTAL", 
    "CPF/CNPJ DISPARO", "VALOR -30%", "RISCO TOTAL -30%"
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Importação de Dados
        </h1>
        <p className="text-muted-foreground">
          Faça upload da planilha diária com os dados de cobrança
        </p>
      </div>

      {/* Template Download */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Template de Importação
          </CardTitle>
          <CardDescription>
            Baixe o modelo de planilha com a estrutura correta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            variant="outline" 
            onClick={downloadTemplate}
            className="w-full sm:w-auto"
          >
            <Download className="h-4 w-4 mr-2" />
            Baixar Template CSV
          </Button>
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
                {importedData.length} registros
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
      {importedData.length > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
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
                  {importedData.filter(d => d.blocklist === "sim").length}
                </p>
                <p className="text-sm text-muted-foreground">Bloqueados</p>
              </div>
              <div className="text-center p-3 bg-background/50 rounded-lg">
                <p className="text-2xl font-bold text-foreground">
                  R$ {importedData.reduce((sum, item) => sum + item.valorAtualizado, 0).toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Valor total</p>
              </div>
            </div>

            <Separator />

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={handleProcessData}
                className="flex-1"
                disabled={importedData.length === 0}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Processar Base de Mensagens
              </Button>
              <Button 
                variant="outline" 
                onClick={handleClearData}
                className="flex-1 sm:flex-initial"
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