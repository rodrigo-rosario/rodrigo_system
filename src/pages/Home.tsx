import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { BarChart3, DollarSign } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Se não estiver autenticado, será redirecionado pelo Layout
  if (!user) {
    return null;
  }

  const handleGestaoAcoes = () => {
    navigate('/gestao-acoes');
  };

  const handleMaioresValores = () => {
    navigate('/maiores-valores');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">
            Sistema de Gestão
          </h1>
          <p className="text-xl text-muted-foreground">
            Escolha uma das opções abaixo para continuar
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Gestão de Ações */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handleGestaoAcoes}>
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <BarChart3 className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Gestão de Ações</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">
                Acesse o dashboard analítico completo com dados de disparos, entregas, leituras e performance do sistema.
              </p>
              <Button onClick={handleGestaoAcoes} className="w-full" size="lg">
                Acessar Dashboard
              </Button>
            </CardContent>
          </Card>

          {/* Gestão de Maiores Valores */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handleMaioresValores}>
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4 w-16 h-16 bg-success/10 rounded-full flex items-center justify-center">
                <DollarSign className="w-8 h-8 text-success" />
              </div>
              <CardTitle className="text-2xl">Gestão de Maiores Valores</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">
                Gerencie clientes com maiores valores, importação de dados e relatórios específicos.
              </p>
              <Button onClick={handleMaioresValores} variant="success" className="w-full" size="lg">
                Acessar Gestão
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}