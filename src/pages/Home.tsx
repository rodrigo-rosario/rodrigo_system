import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, DollarSign, Users, ArrowRight, Sparkles } from "lucide-react";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "@/hooks/use-toast";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { canViewMaioresValores, canViewGestaoPessoas } = usePermissions();
  
  if (!user) {
    return null;
  }

  const isCayenaUser = user?.email?.includes('@cayena.com');

  const handleModuleClick = (path: string, title: string) => {
    if (path === "/maiores-valores" && !canViewMaioresValores) {
      toast({
        title: "Sem permissão de acesso",
        description: `Você não tem permissão para acessar ${title}.`,
        variant: "destructive"
      });
      return;
    }
    
    if (path === "/gestao-pessoas" && !canViewGestaoPessoas) {
      toast({
        title: "Sem permissão de acesso",
        description: `Você não tem permissão para acessar ${title}.`,
        variant: "destructive"
      });
      return;
    }
    
    navigate(path);
  };

  const modules = [
    {
      title: "Gestão de Ações",
      description: "Dashboard analítico com métricas de performance e estratégias inteligentes",
      icon: BarChart3,
      path: "/gestao-acoes",
      gradient: "from-violet-600 to-indigo-600"
    },
    {
      title: "Gestão de Maiores Valores",
      description: "Gestão especializada para clientes de alto valor com relatórios executivos",
      icon: DollarSign,
      path: "/maiores-valores",
      gradient: "from-emerald-600 to-teal-600"
    },
    ...(isCayenaUser ? [{
      title: "Gestão de Pessoas",
      description: "Sistema completo de gestão de recursos humanos e controle",
      icon: Users,
      path: "/gestao-pessoas",
      gradient: "from-rose-600 to-pink-600"
    }] : [])
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f1f5f9' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          opacity: 0.5
        }}></div>
        
        <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-16">
          {/* Logo no canto esquerdo */}
          <div className="absolute top-6 left-6">
            <img 
              src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" 
              alt="Cayena" 
              className="h-12 w-auto object-contain drop-shadow-lg" 
            />
          </div>

          {/* Main Heading */}
          <div className="text-center space-y-8 animate-fade-in [animation-delay:200ms] pt-12">
            <h1 className="text-4xl md:text-5xl font-semibold text-slate-700">
              Sistema Inteligente de Cobrança
            </h1>
            
            <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-light">
              Plataforma integrada para gestão inteligente de clientes, operações e pessoas.
            </p>
          </div>
        </div>
      </div>

      {/* Modules Section */}
      <div className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-8">
          {modules.map((module, index) => (
            <Card 
              key={module.title}
              className="group relative overflow-hidden border-0 bg-white/70 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-700 cursor-pointer animate-fade-in hover:scale-[1.02]"
              style={{ animationDelay: `${400 + index * 200}ms` }}
              onClick={() => handleModuleClick(module.path, module.title)}
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${module.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-700`}></div>
              
              <CardContent className="relative p-8 text-center space-y-6">
                {/* Icon */}
                <div className="relative mx-auto w-16 h-16">
                  <div className={`absolute inset-0 bg-gradient-to-br ${module.gradient} rounded-2xl blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-500`}></div>
                  <div className={`relative w-full h-full bg-gradient-to-br ${module.gradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                    <module.icon className="w-8 h-8 text-white" />
                  </div>
                </div>
                
                {/* Content */}
                <div className="space-y-4">
                  <h3 className="text-2xl font-semibold text-slate-800 group-hover:text-slate-900 transition-colors">
                    {module.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed font-light">
                    {module.description}
                  </p>
                </div>
                
                {/* CTA */}
                <div className="flex items-center justify-center text-slate-500 group-hover:text-slate-700 transition-colors pt-4">
                  <span className="text-sm font-medium mr-2">Acessar módulo</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Access */}
        <div className="mt-20 text-center animate-fade-in" style={{ animationDelay: '1000ms' }}>
          <div className="space-y-8">
            <h2 className="text-3xl font-semibold text-slate-800">
              Acesso Direto
            </h2>
            
            <div className="flex flex-wrap justify-center gap-4 max-w-3xl mx-auto">
              {[
                { label: "Analytics", path: "/analytics" },
                { label: "Relatórios", path: "/reports" },
                { label: "Estratégias", path: "/strategies" },
                { label: "Planejamento", path: "/planning" }
              ].map((item, index) => (
                <Button
                  key={item.label}
                  variant="ghost"
                  className="group px-6 py-3 text-slate-600 hover:text-slate-800 hover:bg-white/60 backdrop-blur-sm border border-transparent hover:border-white/30 transition-all duration-300 animate-fade-in"
                  style={{ animationDelay: `${1200 + index * 100}ms` }}
                  onClick={() => navigate(item.path)}
                >
                  <span className="relative">
                    {item.label}
                    <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-violet-600 to-indigo-600 group-hover:w-full transition-all duration-300"></div>
                  </span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}