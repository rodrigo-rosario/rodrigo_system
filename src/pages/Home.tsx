import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { BarChart3, DollarSign } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function Home() {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const [canAccessMaioresValores, setCanAccessMaioresValores] = useState(false);
  
  // Se não estiver autenticado, será redirecionado pelo Layout
  if (!user) {
    return null;
  }

  useEffect(() => {
    const checkPermissions = async () => {
      if (!user) return;
      
      try {
        // Verificar se o usuário tem permissão específica para maiores valores
        const { data } = await supabase.rpc('current_user_has_permission', { 
          _permission: 'maiores_valores_gestao' 
        });
        setCanAccessMaioresValores(data || false);
      } catch (error) {
        console.error('Erro ao verificar permissões:', error);
        setCanAccessMaioresValores(false);
      }
    };

    checkPermissions();
  }, [user]);

  const handleGestaoAcoes = () => {
    navigate('/gestao-acoes');
  };

  const handleMaioresValores = () => {
    if (canAccessMaioresValores) {
      navigate('/maiores-valores');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-6">
      <div className="max-w-6xl w-full space-y-12">
        {/* Header Elegante */}
        <div className="text-center space-y-8">
          {/* Logo Cayena */}
          <div className="flex justify-center mb-8">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-green-400 rounded-full blur-lg opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
              <div className="relative bg-white/80 backdrop-blur-sm p-8 rounded-full shadow-2xl border border-white/50">
                <img 
                  src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" 
                  alt="Cayena" 
                  className="h-24 w-auto object-contain" 
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 bg-clip-text text-transparent">
              Sistema Cayena
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-green-500 mx-auto rounded-full"></div>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Plataforma integrada para gestão inteligente de cobrança e relacionamento com clientes
            </p>
          </div>
        </div>

        {/* Cards dos Módulos */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Gestão de Ações */}
          <Card className="group hover:shadow-2xl transition-all duration-500 cursor-pointer border-0 bg-gradient-to-br from-blue-50 to-blue-100/50 hover:from-blue-100 hover:to-blue-200/50 backdrop-blur-sm" onClick={handleGestaoAcoes}>
            <CardHeader className="text-center pb-6 pt-8">
              <div className="mx-auto mb-6 relative">
                <div className="absolute inset-0 bg-blue-500 rounded-2xl blur-lg opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                <div className="relative w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                  <BarChart3 className="w-10 h-10 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-gray-800 group-hover:text-blue-700 transition-colors">
                Gestão de Ações
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6 pb-8">
              <p className="text-gray-600 leading-relaxed px-4">
                Dashboard analítico completo com métricas de disparos, entregas, leituras e performance do sistema WhatsApp.
              </p>
              
              {/* Features */}
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>Analytics avançados</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>Estratégias inteligentes</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>Templates personalizados</span>
                </div>
              </div>

              <Button 
                onClick={handleGestaoAcoes} 
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105" 
                size="lg"
              >
                Acessar Gestão de Ações
              </Button>
            </CardContent>
          </Card>

          {/* Gestão de Maiores Valores */}
          <Card className="group hover:shadow-2xl transition-all duration-500 cursor-pointer border-0 bg-gradient-to-br from-green-50 to-green-100/50 hover:from-green-100 hover:to-green-200/50 backdrop-blur-sm" onClick={handleMaioresValores}>
            <CardHeader className="text-center pb-6 pt-8">
              <div className="mx-auto mb-6 relative">
                <div className="absolute inset-0 bg-green-500 rounded-2xl blur-lg opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                <div className="relative w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                  <DollarSign className="w-10 h-10 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-gray-800 group-hover:text-green-700 transition-colors">
                Maiores Valores
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6 pb-8">
              <p className="text-gray-600 leading-relaxed px-4">
                Gestão especializada para clientes de alto valor com relatórios detalhados e histórico de pareceres.
              </p>
              
              {/* Features */}
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Clientes prioritários</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Histórico de pareceres</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Relatórios executivos</span>
                </div>
              </div>

              <Button 
                onClick={handleMaioresValores} 
                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:from-gray-400 disabled:to-gray-500 disabled:hover:scale-100" 
                size="lg"
                disabled={!canAccessMaioresValores}
              >
                {canAccessMaioresValores ? "Acessar Maiores Valores" : "Acesso Restrito"}
              </Button>
              
              {!canAccessMaioresValores && (
                <p className="text-xs text-gray-400 mt-2">
                  Entre em contato com o administrador para obter acesso
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Footer com informações */}
        <div className="text-center space-y-4 pt-8">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
          <p className="text-sm text-gray-500">
            © 2024 Cayena - Soluções inteligentes para gestão de cobrança
          </p>
          <div className="flex justify-center items-center gap-4 text-xs text-gray-400">
            <span>v2.0.0</span>
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            <span>Ambiente de Produção</span>
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            <span>Suporte 24/7</span>
          </div>
        </div>
      </div>
    </div>
  );
}