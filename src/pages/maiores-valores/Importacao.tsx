import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileUp, Upload, Download, ArrowLeft, FileText } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function MaioresValoresImportacao() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tipoBase, setTipoBase] = useState<string>("");
  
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

  return (
    <div className="space-y-6">
      {/* Header com botão voltar */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/maiores-valores')} className="flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Importação de Dados - Maiores Valores
          </h1>
          <p className="text-muted-foreground">
            Importe dados específicos para análise de maiores valores
          </p>
        </div>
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
                    Arraste arquivos aqui ou clique para selecionar
                  </p>
                  <Button>Selecionar Arquivo</Button>
                </div>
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
    </div>
  );
}