import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Users, Calendar, Sun, Settings, Home } from 'lucide-react';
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

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar - Responsive */}
      <div className={cn(
        "transition-all duration-300 bg-card border-r border-border",
        sidebarOpen ? "w-64" : "w-16",
        "flex-shrink-0"
      )}>
        <div className="padding-responsive-sm">
          <h2 className={cn(
            "font-bold text-responsive-base text-center transition-opacity text-wrap-responsive",
            !sidebarOpen && "opacity-0"
          )}>
            Gestão de Pessoas
          </h2>
        </div>

        <nav className="space-y-1 sm:space-y-2 px-1.5 sm:px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 rounded-lg transition-colors text-responsive-sm",
                  isActive(item.path)
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                {sidebarOpen && <span className="text-wrap-responsive">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-3 sm:bottom-4 left-1.5 sm:left-2 right-1.5 sm:right-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full text-responsive-sm"
          >
            {sidebarOpen ? '←' : '→'}
          </Button>
        </div>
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