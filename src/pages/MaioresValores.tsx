import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FileUp, FileText, ArrowLeft } from "lucide-react";

export default function MaioresValores() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Se não estiver autenticado, será redirecionado pelo Layout
  if (!user) {
    return null;
  }

  const handleImportacaoClientes = () => {
    navigate('/import');
  };

  const handleRelatorios = () => {
    navigate('/reports');
  };

  const handleVoltar = () => {
    navigate('/');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={handleVoltar} className="flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Gestão de Maiores Valores
          </h1>
          <p className="text-muted-foreground">
            Gerencie clientes com maiores valores, importações e relatórios
          </p>
        </div>
      </div>

      {/* Cards de opções */}
      <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
        {/* Importação de Clientes */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handleImportacaoClientes}>
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-4 w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <FileUp className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-xl">Importação de Clientes</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              Importe dados de clientes através de planilhas Excel ou CSV para análise de maiores valores.
            </p>
            <Button onClick={handleImportacaoClientes} className="w-full">
              Importar Dados
            </Button>
          </CardContent>
        </Card>

        {/* Relatórios */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handleRelatorios}>
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-4 w-12 h-12 bg-success/10 rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6 text-success" />
            </div>
            <CardTitle className="text-xl">Relatórios</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              Gere relatórios detalhados sobre maiores valores, performance e análises estratégicas.
            </p>
            <Button onClick={handleRelatorios} variant="success" className="w-full">
              Gerar Relatórios
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}