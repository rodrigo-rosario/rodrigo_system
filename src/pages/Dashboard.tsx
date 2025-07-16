import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { BarChart3, DollarSign } from "lucide-react";

export default function Dashboard() {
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
    <div className="min-h-screen bg-white flex flex-col items-center justify-center padding-responsive-md">
      {/* Logo Cayena - Fora da moldura principal */}
      <div className="flex justify-center items-center mb-8 sm:mb-12">
        <img 
          src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" 
          alt="Cayena" 
          className="img-responsive-contain h-12 sm:h-16 max-w-xs" 
        />
      </div>

      <div className="container-responsive spacing-responsive-lg">
        {/* Header Elegante */}
        <div className="text-center spacing-responsive-md">
          <div className="spacing-responsive-sm">
            <p className="text-responsive-lg text-gray-600 container-sm leading-relaxed text-wrap-responsive">
              Plataforma integrada para gestão inteligente de clientes, operações e pessoas.
            </p>
          </div>
        </div>

        {/* Cards dos Módulos */}
        <div className="grid-responsive-2 gap-6 sm:gap-8 container-lg">
          {/* Gestão de Ações */}
          <Card className="card-responsive group hover:shadow-2xl transition-all duration-500 cursor-pointer border-0 bg-gradient-to-br from-blue-50 to-blue-100/50 hover:from-blue-100 hover:to-blue-200/50 backdrop-blur-sm" onClick={handleGestaoAcoes}>
            <CardHeader className="text-center padding-responsive-sm pb-4 sm:pb-6">
              <div className="mx-auto mb-4 sm:mb-6 relative">
                <div className="absolute inset-0 bg-blue-500 rounded-2xl blur-lg opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                  <BarChart3 className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                </div>
              </div>
              <CardTitle className="text-responsive-xl font-bold text-gray-800 group-hover:text-blue-700 transition-colors">
                Gestão de Ações
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center spacing-responsive-sm pb-6 sm:pb-8">
              <p className="text-gray-600 leading-relaxed px-2 sm:px-4 text-responsive-sm text-wrap-responsive">
                Dashboard analítico completo com métricas de disparos, entregas, leituras e performance do sistema WhatsApp.
              </p>
              
              {/* Features */}
              <div className="spacing-responsive-sm text-responsive-sm text-gray-500">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0"></div>
                  <span>Analytics avançados</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0"></div>
                  <span>Estratégias inteligentes</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0"></div>
                  <span>Templates personalizados</span>
                </div>
              </div>

              <Button 
                onClick={handleGestaoAcoes} 
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-responsive-sm" 
                size="lg"
              >
                Acessar Gestão de Ações
              </Button>
            </CardContent>
          </Card>

          {/* Gestão de Maiores Valores */}
          <Card className="card-responsive group hover:shadow-2xl transition-all duration-500 cursor-pointer border-0 bg-gradient-to-br from-pink-50 to-pink-100/50 hover:from-pink-100 hover:to-pink-200/50 backdrop-blur-sm" onClick={handleMaioresValores}>
            <CardHeader className="text-center padding-responsive-sm pb-4 sm:pb-6">
              <div className="mx-auto mb-4 sm:mb-6 relative">
                <div className="absolute inset-0 bg-pink-500 rounded-2xl blur-lg opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                  <DollarSign className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                </div>
              </div>
              <CardTitle className="text-responsive-xl font-bold text-gray-800 group-hover:text-pink-700 transition-colors">
                Maiores Valores
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center spacing-responsive-sm pb-6 sm:pb-8">
              <p className="text-gray-600 leading-relaxed px-2 sm:px-4 text-responsive-sm text-wrap-responsive">
                Gestão especializada para clientes de alto valor com relatórios detalhados e histórico de pareceres.
              </p>
              
              {/* Features */}
              <div className="spacing-responsive-sm text-responsive-sm text-gray-500">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-pink-400 rounded-full flex-shrink-0"></div>
                  <span>Clientes prioritários</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-pink-400 rounded-full flex-shrink-0"></div>
                  <span>Histórico de pareceres</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-pink-400 rounded-full flex-shrink-0"></div>
                  <span>Relatórios executivos</span>
                </div>
              </div>

              <Button 
                onClick={handleMaioresValores} 
                className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-responsive-sm" 
                size="lg"
              >
                Acessar Maiores Valores
              </Button>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}