import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, DollarSign, Users, ArrowRight, Sparkles, Play } from "lucide-react";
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
      color: "hsl(var(--primary))",
      bgColor: "hsl(var(--primary) / 0.05)"
    },
    {
      title: "Gestão de Maiores Valores",
      description: "Gestão especializada para clientes de alto valor com relatórios executivos",
      icon: DollarSign,
      path: "/maiores-valores",
      color: "hsl(var(--success))",
      bgColor: "hsl(var(--success) / 0.05)"
    },
    {
      title: "Gestão de Pessoas",
      description: "Sistema completo de gestão de recursos humanos e controle",
      icon: Users,
      path: "/gestao-pessoas",
      color: "hsl(var(--danger))",
      bgColor: "hsl(var(--danger) / 0.05)"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <img 
            src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" 
            alt="Cayena" 
            className="h-8 w-auto object-contain" 
          />
          <div className="flex items-center space-x-8">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              Analytics
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              Relatórios
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              Estratégias
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-muted/20"></div>
        
        {/* Floating geometric shapes */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-48 h-48 bg-success/10 rounded-full blur-3xl animate-pulse [animation-delay:2s]"></div>
        <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-danger/10 rounded-full blur-2xl animate-pulse [animation-delay:4s]"></div>

        <div className="relative max-w-6xl mx-auto px-6 text-center">
          <div className="space-y-8 animate-fade-in">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary mb-6">
              <Sparkles className="w-4 h-4 mr-2" />
              Sistema Inteligente de Cobrança
            </div>
            
            <h1 className="text-5xl md:text-7xl font-light text-foreground leading-tight tracking-tight">
              Gestão
              <span className="block text-primary font-medium">Inteligente</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-light">
              Plataforma integrada que revoluciona a gestão de clientes, operações e pessoas com tecnologia de ponta.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button 
                size="lg" 
                className="px-8 py-4 text-base font-medium bg-primary hover:bg-primary-hover shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={() => handleModuleClick("/gestao-acoes", "Gestão de Ações")}
              >
                Começar agora
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              
              <Button 
                variant="ghost" 
                size="lg" 
                className="px-8 py-4 text-base font-medium hover:bg-muted/50 group"
              >
                <Play className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                Ver demonstração
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-light text-foreground mb-4">
              Módulos Especializados
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Acesse ferramentas poderosas criadas especificamente para cada área do seu negócio.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {modules.map((module, index) => (
              <Card 
                key={module.title}
                className="group relative overflow-hidden border border-border/50 bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-500 cursor-pointer animate-fade-in hover:-translate-y-2 hover:shadow-2xl"
                style={{ 
                  animationDelay: `${200 + index * 150}ms`,
                  backgroundColor: module.bgColor 
                }}
                onClick={() => handleModuleClick(module.path, module.title)}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <CardContent className="relative p-8 space-y-6">
                  <div className="flex items-center justify-between">
                    <div 
                      className="p-4 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500"
                      style={{ backgroundColor: module.color }}
                    >
                      <module.icon className="w-8 h-8 text-white" />
                    </div>
                    <ArrowRight className="w-6 h-6 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all duration-300" />
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="text-2xl font-medium text-foreground group-hover:text-primary transition-colors duration-300">
                      {module.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {module.description}
                    </p>
                  </div>
                  
                  <div className="pt-4">
                    <span className="text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      Acessar módulo →
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Access Section */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="space-y-12">
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-light text-foreground">
                Acesso Rápido
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Navegue diretamente para as ferramentas que você mais utiliza.
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {[
                { label: "Analytics", path: "/analytics", icon: BarChart3 },
                { label: "Relatórios", path: "/reports", icon: DollarSign },
                { label: "Estratégias", path: "/strategies", icon: Sparkles },
                { label: "Planejamento", path: "/planning", icon: Users }
              ].map((item, index) => (
                <Button
                  key={item.label}
                  variant="outline"
                  className="group h-20 flex-col space-y-2 bg-card/50 hover:bg-card border-border/50 hover:border-primary/30 backdrop-blur-sm transition-all duration-300 animate-fade-in hover:-translate-y-1"
                  style={{ animationDelay: `${600 + index * 100}ms` }}
                  onClick={() => navigate(item.path)}
                >
                  <item.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                    {item.label}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50 bg-muted/20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm text-muted-foreground">
            © 2024 Cayena. Sistema Inteligente de Cobrança.
          </p>
        </div>
      </footer>
    </div>
  );
}