import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUp, Upload, Download, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function MaioresValoresImportacao() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  if (!user) {
    return null;
  }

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
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
              <Upload className="w-8 h-8 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-4">
                Arraste arquivos aqui ou clique para selecionar
              </p>
              <Button>Selecionar Arquivo</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              Template de Importação
            </CardTitle>
            <CardDescription>
              Baixe o modelo padrão para importação de dados
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Use nosso template para garantir que seus dados sejam importados corretamente.
            </p>
            <Button variant="outline" className="w-full">
              Download Template
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}