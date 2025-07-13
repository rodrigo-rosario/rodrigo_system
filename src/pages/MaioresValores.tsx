import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { 
  FileUp, 
  FileText, 
  ArrowLeft, 
  DollarSign, 
  Users, 
  BarChart3,
  Settings,
  TrendingUp
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const menuSections = [
  {
    title: "INÍCIO",
    items: [
      { 
        title: "Início", 
        url: "/maiores-valores", 
        icon: DollarSign,
        description: "Página inicial de maiores valores"
      }
    ]
  },
  {
    title: "GESTÃO DE DADOS",
    items: [
      { 
        title: "Importar Dados", 
        url: "/maiores-valores/importacao", 
        icon: FileUp,
        description: "Importe dados de clientes para análise"
      },
      { 
        title: "Base de Dados", 
        url: "/maiores-valores/base-dados", 
        icon: Users,
        description: "Visualize a base de clientes"
      }
    ]
  },
  {
    title: "OPERAÇÕES",
    items: [
      { 
        title: "Dashboard", 
        url: "/maiores-valores/dashboard", 
        icon: BarChart3,
        description: "Visão executiva dos maiores valores"
      },
      { 
        title: "Top Clientes", 
        url: "/maiores-valores/top-clientes", 
        icon: TrendingUp,
        description: "Ranking dos maiores clientes"
      }
    ]
  },
  {
    title: "ESTRATÉGIA & ANÁLISE",
    items: [
      { 
        title: "Relatórios", 
        url: "/maiores-valores/relatorios", 
        icon: FileText,
        description: "Relatórios especializados"
      },
      { 
        title: "Configurações", 
        url: "/maiores-valores/configuracoes", 
        icon: Settings,
        description: "Configure parâmetros do sistema"
      }
    ]
  }
];

function MaioresValoresSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;

  return (
    <Sidebar className="w-80">
      <SidebarContent>
        {menuSections.map((section) => (
          <SidebarGroup key={section.title}>
            <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {section.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={`h-auto p-3 mb-1 ${isActive(item.url) ? 'bg-primary/10 text-primary border-r-2 border-primary' : 'hover:bg-muted/50'}`}
                    >
                      <div 
                        onClick={() => navigate(item.url)}
                        className="cursor-pointer flex items-center gap-3 w-full"
                      >
                        <item.icon className="w-4 h-4 flex-shrink-0" />
                        <span className="font-medium text-sm">{item.title}</span>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}

export default function MaioresValores() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocation();
  
  // Se não estiver autenticado, será redirecionado pelo Layout
  if (!user) {
    return null;
  }

  const handleVoltar = () => {
    navigate('/');
  };

  const isMainPage = location.pathname === '/maiores-valores';

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <MaioresValoresSidebar />
        
        <main className="flex-1 p-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <Button variant="ghost" onClick={handleVoltar} className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Voltar
              </Button>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Gestão de Maiores Valores
              </h1>
              <p className="text-muted-foreground">
                Gerencie clientes com maiores valores, importações e relatórios
              </p>
            </div>
          </div>

          {/* Conteúdo principal - só mostra os cards na página inicial */}
          {isMainPage && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuSections.flatMap(section => section.items)
                .filter(item => item.url !== '/maiores-valores')
                .slice(0, 5)
                .map((item) => (
                <Card 
                  key={item.title}
                  className="hover:shadow-lg transition-all duration-200 cursor-pointer hover:scale-105" 
                  onClick={() => navigate(item.url)}
                >
                  <CardHeader className="text-center pb-4">
                    <div className="mx-auto mb-4 w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <item.icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center space-y-4">
                    <p className="text-muted-foreground">
                      {item.description}
                    </p>
                    <Button className="w-full">
                      Acessar
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>
    </SidebarProvider>
  );
}