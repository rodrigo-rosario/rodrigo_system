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

const menuItems = [
  { 
    title: "Importação de Dados", 
    url: "/maiores-valores/importacao", 
    icon: FileUp,
    description: "Importe dados de clientes para análise de maiores valores"
  },
  { 
    title: "Relatórios Especializados", 
    url: "/maiores-valores/relatorios", 
    icon: FileText,
    description: "Relatórios específicos de maiores valores e análises"
  },
  { 
    title: "Top Clientes", 
    url: "/maiores-valores/top-clientes", 
    icon: Users,
    description: "Ranking dos clientes com maiores valores em aberto"
  },
  { 
    title: "Análise de Valores", 
    url: "/maiores-valores/analise", 
    icon: TrendingUp,
    description: "Análise detalhada de concentração de valores"
  },
  { 
    title: "Dashboard Executivo", 
    url: "/maiores-valores/dashboard", 
    icon: BarChart3,
    description: "Visão executiva dos maiores valores"
  },
  { 
    title: "Configurações", 
    url: "/maiores-valores/configuracoes", 
    icon: Settings,
    description: "Configure parâmetros e filtros de maiores valores"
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
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-semibold flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Maiores Valores
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className={`h-auto p-4 ${isActive(item.url) ? 'bg-primary/10 text-primary' : 'hover:bg-muted/50'}`}
                  >
                    <div 
                      onClick={() => navigate(item.url)}
                      className="cursor-pointer space-y-1"
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="w-5 h-5" />
                        <span className="font-medium">{item.title}</span>
                      </div>
                      <p className="text-sm text-muted-foreground pl-8">
                        {item.description}
                      </p>
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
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
              {menuItems.slice(0, 4).map((item) => (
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