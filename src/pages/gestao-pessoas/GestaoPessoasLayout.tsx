import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Users, Calendar, Sun, Settings, Home, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface GestaoPessoasLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { path: '/', label: 'Início', icon: Home },
  { path: '/gestao-pessoas', label: 'Pessoas', icon: Users },
  { path: '/gestao-pessoas/ferias', label: 'Férias', icon: Calendar },
  { path: '/gestao-pessoas/day-off', label: 'Day Off', icon: Sun },
  { path: '/gestao-pessoas/aniversarios', label: 'Aniversários', icon: Calendar },
  { path: '/gestao-pessoas/configuracoes', label: 'Configurações', icon: Settings },
];

export function GestaoPessoasLayout({ children }: GestaoPessoasLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/gestao-pessoas') {
      return location.pathname === path || location.pathname.startsWith('/gestao-pessoas/pessoa');
    }
    return location.pathname === path;
  };

  // Função para fechar menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarOpen && !(event.target as Element).closest('[data-sidebar]')) {
        setSidebarOpen(false);
      }
    };

    if (sidebarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [sidebarOpen]);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Overlay para fechar menu ao clicar fora */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-10 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Padronizado com o menu principal */}
      <div 
        data-sidebar
        className={cn(
          "transition-all duration-300 bg-card/95 backdrop-blur-xl border-r border-border/50 shadow-glass relative z-20",
          sidebarOpen ? "w-72" : "w-14",
          "flex-shrink-0"
        )}
      >
        {/* Modern Header - Igual ao menu principal */}
        <div className="p-6 border-b border-border/20 bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-custom-lg transform transition-all duration-300 hover:scale-105 p-1.5">
                  <Users className="w-9 h-9 text-primary" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-card shadow-sm animate-pulse"></div>
              </div>
              {sidebarOpen && <div className="space-y-1">
                  <h2 className="font-bold text-lg text-foreground tracking-tight">Gestão de Pessoas</h2>
                </div>}
            </div>
            {sidebarOpen && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-white/10 rounded-xl transition-all duration-300 hover:scale-105 bg-white/5 text-muted-foreground hover:text-foreground backdrop-blur-sm border border-white/10 shadow-sm"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Navigation - Igual ao menu principal */}
        <div className="px-6 py-4">
          {!sidebarOpen && <div className="text-xs uppercase font-semibold text-muted-foreground/70 mb-2 opacity-0">Menu</div>}
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isItemActive = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    `group flex items-center gap-4 px-5 py-4 rounded-2xl 
                    transition-all duration-500 ease-out
                    relative overflow-hidden
                    backdrop-blur-sm`,
                    isItemActive 
                      ? "bg-gradient-primary text-white shadow-custom-lg transform scale-[1.02] before:absolute before:inset-0 before:bg-white/10 before:rounded-2xl" 
                      : "text-muted-foreground hover:text-foreground hover:bg-gradient-to-r hover:from-accent/40 hover:to-accent/20 hover:scale-[1.01] hover:shadow-custom-sm",
                    sidebarOpen ? '' : 'justify-center'
                  )}
                >
                  <div className="relative z-10 flex items-center gap-4 w-full">
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {sidebarOpen && <div className="flex flex-col flex-1">
                        <span className="text-sm font-medium">{item.label}</span>
                      </div>}
                  </div>
                  
                  {/* Enhanced active indicator */}
                  {isItemActive && <div className="absolute right-3 flex items-center gap-1">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      <div className="w-1 h-1 bg-white/70 rounded-full" />
                    </div>}
                  
                  {/* Hover effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/5 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Modern Footer - Igual ao menu principal */}
        {sidebarOpen && <div className="mt-auto p-6 border-t border-border/20 space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-muted/50 to-muted/30 backdrop-blur-sm">
              <div className="w-8 h-8 bg-gradient-primary rounded-xl flex items-center justify-center">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">Gestão de Pessoas</p>
                <p className="text-xs text-muted-foreground">Ativo</p>
              </div>
              <div className="ml-auto w-2 h-2 bg-success rounded-full animate-pulse" />
            </div>
          </div>}
      </div>

      {/* Main content - Fully responsive */}
      <div className="flex-1 overflow-auto min-w-0">
        <div className="padding-responsive-sm">
          {children}
        </div>
      </div>
    </div>
  );
}