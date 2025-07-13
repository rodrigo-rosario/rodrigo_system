import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { 
  FileUp, 
  FileText, 
  ArrowLeft, 
  Home, 
  Users, 
  Search,
  Droplets,
  Send,
  DollarSign,
  TrendingUp,
  BarChart3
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
        title: "Dashboard", 
        url: "/maiores-valores", 
        icon: Home,
        description: "Visão geral dos maiores valores"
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
        description: "Importação de dados de clientes"
      },
      { 
        title: "Base de Dados", 
        url: "/maiores-valores/base-dados", 
        icon: Users,
        description: "Visualizar base de clientes"
      },
      { 
        title: "Pesquisa Individual", 
        url: "/maiores-valores/pesquisa", 
        icon: Search,
        description: "Busca específica de clientes"
      }
    ]
  },
  {
    title: "OPERAÇÕES",
    items: [
      { 
        title: "Higienização", 
        url: "/maiores-valores/higienizacao", 
        icon: Droplets,
        description: "Limpeza e validação dos dados"
      },
      { 
        title: "Disparo", 
        url: "/maiores-valores/disparo", 
        icon: Send,
        description: "Envio de comunicações"
      }
    ]
  },
  {
    title: "ESTRATÉGIA & ANÁLISE",
    items: [
      { 
        title: "Estratégias", 
        url: "/maiores-valores/estrategias", 
        icon: TrendingUp,
        description: "Estratégias de cobrança"
      },
      { 
        title: "Relatórios", 
        url: "/maiores-valores/relatorios", 
        icon: FileText,
        description: "Relatórios detalhados"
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
    <Sidebar className="w-80 border-r border-border bg-background">
      <SidebarContent className="py-4">
        {menuSections.map((section) => (
          <SidebarGroup key={section.title} className="mb-6">
            <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-4">
              {section.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={`
                        h-11 px-4 mx-2 rounded-lg transition-all duration-200
                        ${isActive(item.url) 
                          ? 'bg-primary text-primary-foreground shadow-sm font-medium' 
                          : 'bg-transparent hover:bg-muted/70 text-foreground'
                        }
                      `}
                    >
                      <div 
                        onClick={() => navigate(item.url)}
                        className="cursor-pointer flex items-center gap-3 w-full"
                      >
                        <item.icon className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm">{item.title}</span>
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
      <div className="min-h-screen flex w-full bg-gradient-hero">
        <MaioresValoresSidebar />
        
        <main className="flex-1 p-6">
          {/* Header específico do módulo */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="p-2.5 hover:bg-white/10 rounded-2xl transition-all duration-300 hover:scale-105 bg-white/5 text-muted-foreground hover:text-foreground backdrop-blur-sm border border-white/10 shadow-sm" />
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

          {/* Conteúdo principal - Dashboard direto na página inicial */}
          {isMainPage ? (
            <MaioresValoresDashboardContent />
          ) : null}
        </main>
      </div>
    </SidebarProvider>
  );
}

// Componente do Dashboard (conteúdo movido do arquivo Dashboard.tsx)
function MaioresValoresDashboardContent() {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total em Maiores Valores</CardTitle>
            <DollarSign className="w-4 h-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 12.5M</div>
            <p className="text-xs text-muted-foreground">Valor total concentrado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top 10 Clientes</CardTitle>
            <Users className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 8.2M</div>
            <p className="text-xs text-muted-foreground">65% do total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Concentração</CardTitle>
            <TrendingUp className="w-4 h-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">65%</div>
            <p className="text-xs text-muted-foreground">Em 10 clientes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clientes Ativos</CardTitle>
            <BarChart3 className="w-4 h-4 text-info" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">Base atual</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico ou tabela principal aqui */}
      <Card>
        <CardHeader>
          <CardTitle>Dashboard de Maiores Valores</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Conteúdo principal do dashboard será implementado aqui
          </p>
        </CardContent>
      </Card>
    </div>
  );
}