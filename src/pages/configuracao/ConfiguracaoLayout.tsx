import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Settings, Clock, Shield, List, Database, Users, ChevronRight, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  {
    id: "data-atualizacao",
    title: "Data de Atualização",
    description: "Configure data e hora do sistema",
    icon: Clock,
    path: "/configuracao/data-atualizacao",
    color: "from-blue-500 to-blue-600"
  },
  {
    id: "api-lemit",
    title: "API Lemit",
    description: "Configurar credenciais da API",
    icon: Shield,
    path: "/configuracao/api-lemit",
    color: "from-orange-500 to-orange-600"
  },
  {
    id: "block-list",
    title: "Block List",
    description: "Gerenciar telefones bloqueados",
    icon: List,
    path: "/configuracao/block-list",
    color: "from-red-500 to-red-600"
  },
  {
    id: "registro-dados",
    title: "Histórico de Importações",
    description: "Visualizar registros de dados",
    icon: Database,
    path: "/configuracao/registro-dados",
    color: "from-indigo-500 to-indigo-600"
  },
  {
    id: "gestao-acesso",
    title: "Gestão de Acesso",
    description: "Gerenciar permissões de usuários",
    icon: Users,
    path: "/configuracao/gestao-acesso",
    color: "from-purple-500 to-purple-600"
  },
  {
    id: "logs",
    title: "Logs do Sistema",
    description: "Histórico de ações realizadas",
    icon: Activity,
    path: "/configuracao/logs",
    color: "from-green-500 to-green-600"
  }
];

export default function ConfiguracaoLayout() {
  const location = useLocation();
  const isMainPage = location.pathname === '/configuracao';
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  if (isMainPage) {
    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-4 bg-gradient-to-r from-primary to-secondary rounded-xl">
            <Settings className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
            <p className="text-muted-foreground text-lg">
              Gerencie as configurações e dados do sistema
            </p>
          </div>
        </div>

        {/* Menu de Configurações */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {menuItems.map((item) => (
            <Link key={item.id} to={item.path}>
              <Card 
                className={cn(
                  "group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
                  "bg-gradient-card border-0 shadow-custom-sm overflow-hidden",
                  hoveredItem === item.id && "scale-105"
                )}
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "p-3 rounded-xl shadow-lg bg-gradient-to-r",
                        item.color,
                        "group-hover:scale-110 transition-transform duration-300"
                      )}>
                        <item.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                          {item.description}
                        </p>
                        
                        {/* Status badges */}
                        {item.id === 'api-lemit' && localStorage.getItem('lemit_api_key') && localStorage.getItem('lemit_user_id') && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                            Configurado
                          </Badge>
                        )}
                        {item.id === 'data-atualizacao' && (localStorage.getItem('updateDate') || localStorage.getItem('updateTime')) && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-200">
                            Configurado
                          </Badge>
                        )}
                        {item.id === 'block-list' && localStorage.getItem('blockedContacts') && JSON.parse(localStorage.getItem('blockedContacts') || '[]').length > 0 && (
                          <Badge variant="secondary" className="bg-red-100 text-red-700 border-red-200">
                            {JSON.parse(localStorage.getItem('blockedContacts') || '[]').length} bloqueados
                          </Badge>
                        )}
                        {item.id === 'registro-dados' && localStorage.getItem('importRecords') && JSON.parse(localStorage.getItem('importRecords') || '[]').length > 0 && (
                          <Badge variant="secondary" className="bg-indigo-100 text-indigo-700 border-indigo-200">
                            {JSON.parse(localStorage.getItem('importRecords') || '[]').length} registros
                          </Badge>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Informações adicionais */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200 dark:border-blue-800">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                <Settings className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-blue-700 dark:text-blue-400 mb-2">
                  Sobre as Configurações
                </h3>
                <p className="text-blue-600 dark:text-blue-300 text-sm leading-relaxed">
                  Configure o sistema de acordo com suas necessidades. Cada seção permite 
                  personalizar diferentes aspectos da aplicação, desde a data de atualização 
                  até o gerenciamento de telefones bloqueados e integração com APIs externas.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex gap-6 min-h-screen">
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0">
        <Card className="bg-gradient-card border-0 shadow-custom-sm sticky top-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground">Configurações</h2>
                <p className="text-xs text-muted-foreground">Gerenciar sistema</p>
              </div>
            </div>

            <nav className="space-y-2">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.id} to={item.path}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      className={cn(
                        "w-full justify-start gap-3 h-auto p-3",
                        !isActive && "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <div className={cn(
                        "p-1.5 rounded-md",
                        isActive 
                          ? "bg-primary-foreground/20" 
                          : "bg-muted"
                      )}>
                        <item.icon className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-sm">{item.title}</div>
                        <div className="text-xs opacity-70">{item.description}</div>
                      </div>
                    </Button>
                  </Link>
                );
              })}
            </nav>

            {/* Voltar */}
            <div className="mt-6 pt-6 border-t">
              <Link to="/configuracao">
                <Button variant="outline" className="w-full" size="sm">
                  ← Voltar ao Menu
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conteúdo */}
      <div className="flex-1 min-w-0">
        <Outlet />
      </div>
    </div>
  );
}