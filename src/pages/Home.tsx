import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, DollarSign, Settings, Users, Search, Upload, Target, Calendar, FileText, MessageSquare, Send, Phone } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Se não estiver autenticado, será redirecionado pelo Layout
  if (!user) {
    return null;
  }

  // Verificar se é usuário Cayena
  const isCayenaUser = user?.email?.includes('@cayena.com');

  const modules = [
    {
      title: "Gestão de Ações",
      description: "Dashboard analítico completo com métricas de disparos, entregas, leituras e performance",
      icon: BarChart3,
      color: "from-blue-500 to-blue-600",
      bgColor: "from-blue-50 to-blue-100/50",
      hoverBg: "hover:from-blue-100 hover:to-blue-200/50",
      features: ["Analytics avançados", "Estratégias inteligentes", "Templates personalizados"],
      path: "/gestao-acoes"
    },
    {
      title: "Maiores Valores",
      description: "Gestão especializada para clientes de alto valor com relatórios detalhados",
      icon: DollarSign,
      color: "from-pink-500 to-pink-600", 
      bgColor: "from-pink-50 to-pink-100/50",
      hoverBg: "hover:from-pink-100 hover:to-pink-200/50",
      features: ["Clientes prioritários", "Histórico de pareceres", "Relatórios executivos"],
      path: "/maiores-valores"
    },
    // Módulo Gestão de Pessoas - apenas para usuários @cayena.com
    ...(isCayenaUser ? [{
      title: "Gestão de Pessoas",
      description: "Sistema completo de gestão de recursos humanos e controle de férias",
      icon: Users,
      color: "from-emerald-500 to-emerald-600",
      bgColor: "from-emerald-50 to-emerald-100/50", 
      hoverBg: "hover:from-emerald-100 hover:to-emerald-200/50",
      features: ["Fichas completas", "Controle de férias", "Gestão de day-off"],
      path: "/gestao-pessoas"
    }] : [])
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      {/* Logo Cayena */}
      <div className="flex justify-center items-center mb-12">
        <img 
          src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" 
          alt="Cayena" 
          className="h-16 w-auto object-contain mx-auto" 
        />
      </div>

      <div className="max-w-6xl w-full space-y-12">
        {/* Header Elegante */}
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold text-gray-800 tracking-tight">
              Sistema de Cobrança Inteligente
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Plataforma integrada para gestão inteligente de cobrança e relacionamento com clientes
            </p>
          </div>
        </div>

        {/* Cards dos Módulos */}
        <div className={`grid gap-8 max-w-6xl mx-auto ${modules.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
          {modules.map((module) => (
            <Card 
              key={module.title}
              className={`group hover:shadow-2xl transition-all duration-500 cursor-pointer border-0 bg-gradient-to-br ${module.bgColor} ${module.hoverBg} backdrop-blur-sm`} 
              onClick={() => navigate(module.path)}
            >
              <CardHeader className="text-center pb-6 pt-8">
                <div className="mx-auto mb-6 relative">
                  <div className={`absolute inset-0 bg-gradient-to-br ${module.color} rounded-2xl blur-lg opacity-20 group-hover:opacity-30 transition-opacity duration-300`}></div>
                  <div className={`relative w-20 h-20 bg-gradient-to-br ${module.color} rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300`}>
                    <module.icon className="w-10 h-10 text-white" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-gray-800 group-hover:text-primary transition-colors">
                  {module.title}
                </CardTitle>
              </CardHeader>
              
              <CardContent className="text-center space-y-6 pb-8">
                <p className="text-gray-600 leading-relaxed px-4">
                  {module.description}
                </p>
                
                {/* Features */}
                <div className="space-y-2 text-sm text-gray-500">
                  {module.features.map((feature, index) => (
                    <div key={index} className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <Button 
                  onClick={() => navigate(module.path)}
                  className={`w-full bg-gradient-to-r ${module.color} hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105`}
                  size="lg"
                >
                  Acessar {module.title}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Acesso Rápido às Funcionalidades */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">
            Acesso Rápido
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Upload, label: "Importar", path: "/import" },
              { icon: Search, label: "Pesquisar", path: "/search" },
              { icon: Phone, label: "Higienização", path: "/hygiene" },
              { icon: Send, label: "Disparo", path: "/dispatch" },
              { icon: Target, label: "Estratégias", path: "/strategies" },
              { icon: MessageSquare, label: "Templates", path: "/templates" },
              { icon: FileText, label: "Relatórios", path: "/reports" },
              { icon: BarChart3, label: "Analytics", path: "/analytics" }
            ].map((item) => (
              <Button
                key={item.label}
                variant="outline"
                className="h-20 flex flex-col gap-2 hover:bg-accent/50 transition-all duration-300 hover:scale-105"
                onClick={() => navigate(item.path)}
              >
                <item.icon className="w-6 h-6" />
                <span className="text-xs">{item.label}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}