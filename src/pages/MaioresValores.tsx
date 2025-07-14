import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useMaioresValores } from "@/contexts/MaioresValoresContext";
import { useUpdateDateTime } from "@/contexts/UpdateDateTimeContext";
import { useUserType } from "@/hooks/useUserType";
import { AccessRestricted } from "@/components/AccessRestricted";
import UpdateDateTime from "@/components/UpdateDateTime";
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
  BarChart3,
  History,
  RefreshCw
} from "lucide-react";
import NavigationButtons from "@/components/NavigationButtons";
import { useToast } from "@/hooks/use-toast";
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
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

const menuSections = [
  {
    title: "PRINCIPAL",
    items: [
      { 
        title: "Dashboard", 
        url: "/maiores-valores", 
        icon: Home,
        description: "Visão geral dos maiores valores"
      },
      { 
        title: "Relatório", 
        url: "/maiores-valores/relatorios", 
        icon: FileText,
        description: "Relatórios detalhados"
      },
      { 
        title: "Histórico", 
        url: "/maiores-valores/historico", 
        icon: History,
        description: "Histórico de pareceres por data"
      },
      { 
        title: "Importar Dados", 
        url: "/maiores-valores/importacao", 
        icon: FileUp,
        description: "Importação de dados de clientes"
      }
    ]
  }
];

function MaioresValoresSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useSidebar();
  const { setLastUpdateDateTime } = useUpdateDateTime();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";

  const isActive = (path: string) => {
    if (path === "/maiores-valores") {
      return currentPath === "/maiores-valores";
    }
    return currentPath.startsWith(path);
  };

  const handleUpdateDateTime = () => {
    setLastUpdateDateTime(new Date());
    import("@/hooks/use-toast").then(({ toast }) => {
      toast({
        title: "Data atualizada",
        description: "Data e hora de atualização definida com sucesso"
      });
    });
  };

  return (
    <Sidebar className={collapsed ? "w-14" : "w-72"} collapsible="offcanvas">
      <SidebarContent className={`bg-card/95 backdrop-blur-xl border-r border-border/50 shadow-glass transition-all duration-300`}>
        {/* Modern Header específico para Maiores Valores */}
        <div className="p-6 border-b border-border/20 bg-slate-50">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-custom-lg transform transition-all duration-300 hover:scale-105 p-1.5">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-card shadow-sm animate-pulse"></div>
            </div>
            {!collapsed && (
              <div className="space-y-1">
                <h2 className="font-bold text-lg text-foreground tracking-tight">Maiores Valores</h2>
              </div>
            )}
          </div>
        </div>

        {menuSections.map((section, groupIndex) => (
          <SidebarGroup key={section.title} className="px-6 py-4">
            <SidebarGroupLabel className="px-0 py-2 text-xs font-bold text-muted-foreground/80 uppercase tracking-[0.1em] mb-3">
              {!collapsed && section.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {section.items.map((item) => {
                  const isItemActive = isActive(item.url);
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild>
                        <div 
                          onClick={() => navigate(item.url)}
                          className={`
                            group flex items-center gap-4 px-5 py-4 rounded-2xl 
                            transition-all duration-500 ease-out cursor-pointer
                            relative overflow-hidden
                            backdrop-blur-sm
                            ${isItemActive ? 
                              "bg-gradient-primary text-white shadow-custom-lg transform scale-[1.02] before:absolute before:inset-0 before:bg-white/10 before:rounded-2xl" : 
                              "text-muted-foreground hover:text-foreground hover:bg-gradient-to-r hover:from-accent/40 hover:to-accent/20 hover:scale-[1.01] hover:shadow-custom-sm"
                            }
                            ${collapsed ? 'justify-center' : ''}
                          `}
                        >
                          <div className="relative z-10 flex items-center gap-4 w-full">
                            <item.icon className="w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                            {!collapsed && (
                              <div className="flex flex-col flex-1">
                                <span className={`text-sm font-semibold tracking-wide transition-colors duration-300 ${
                                  isItemActive ? 'text-white' : 'text-foreground group-hover:text-primary'
                                }`}>
                                  {item.title}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {/* Enhanced active indicator */}
                          {isItemActive && (
                            <div className="absolute right-3 flex items-center gap-1">
                              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                              <div className="w-1 h-1 bg-white/70 rounded-full" />
                            </div>
                          )}
                          
                          {/* Hover effect */}
                          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/5 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
            {/* Separator between groups (except last) */}
            {groupIndex < menuSections.length - 1 && !collapsed && (
              <div className="mt-4 mx-4 h-px bg-border/30" />
            )}
          </SidebarGroup>
        ))}
        
        {/* Modern Footer */}
        {!collapsed && (
          <div className="mt-auto p-6 border-t border-border/20 space-y-3">
            {/* Botão de Atualização de Data/Hora específico do módulo */}
            <Button 
              variant="outline" 
              className="w-full justify-start" 
              size="sm"
              onClick={handleUpdateDateTime}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar Data/Hora
            </Button>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-muted/50 to-muted/30 backdrop-blur-sm">
              <div className="w-8 h-8 bg-gradient-primary rounded-xl flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">Maiores Valores</p>
                <p className="text-xs text-muted-foreground">Ativo</p>
              </div>
              <div className="ml-auto w-2 h-2 bg-success rounded-full animate-pulse" />
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}

export default function MaioresValores() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocation();
  const { isCayenaUser, loading } = useUserType();
  
  // Se não estiver autenticado, será redirecionado pelo Layout
  if (!user) {
    return null;
  }

  // Mostrar loading enquanto verifica o tipo de usuário
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Se não for usuário Cayena, mostrar página de acesso restrito
  if (!isCayenaUser) {
    return (
      <AccessRestricted 
        title="Maiores Valores - Acesso Restrito"
        message="O módulo de Maiores Valores está disponível apenas para Usuários Cayena. Entre em contato com um administrador para obter acesso."
      />
    );
  }

  const handleVoltar = () => {
    navigate('/');
  };

  const isMainPage = location.pathname === '/maiores-valores';

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-white">
        <MaioresValoresSidebar />
        
        <main className="flex-1 p-6">
          <NavigationButtons customBack={() => navigate('/')} />
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="p-2.5 hover:bg-white/10 rounded-2xl transition-all duration-300 hover:scale-105 bg-white/5 text-muted-foreground hover:text-foreground backdrop-blur-sm border border-white/10 shadow-sm" />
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


// Componente do Dashboard usando dados reais do contexto
function MaioresValoresDashboardContent() {
  const { data, getStats } = useMaioresValores();
  
  // Calcular estatísticas reais
  const stats = getStats();
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards com dados reais */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total em Maiores Valores</CardTitle>
            <DollarSign className="w-4 h-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalImportado)}</div>
            <p className="text-xs text-muted-foreground">Valor total importado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clientes Únicos</CardTitle>
            <Users className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.clientesUnicos}</div>
            <p className="text-xs text-muted-foreground">Clientes cadastrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Médio</CardTitle>
            <TrendingUp className="w-4 h-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.valorMedio)}</div>
            <p className="text-xs text-muted-foreground">Por registro</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Registros</CardTitle>
            <BarChart3 className="w-4 h-4 text-info" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRegistros}</div>
            <p className="text-xs text-muted-foreground">Registros importados</p>
          </CardContent>
        </Card>
      </div>

      {/* Distribuição por tipo de base */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Tipo de Base</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Base Cayena</span>
                <span className="font-bold">{stats.distribucaoTipoBases.cayena} registros</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Outras Bases</span>
                <span className="font-bold">{stats.distribucaoTipoBases.outros} registros</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status do Sistema</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Dados Carregados</span>
                <span className="text-sm text-success font-medium">✓ Ativo</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Separação de Módulos</span>
                <span className="text-sm text-success font-medium">✓ Isolado</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Contexto Próprio</span>
                <span className="text-sm text-success font-medium">✓ Implementado</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}