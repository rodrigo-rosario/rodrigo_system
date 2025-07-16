import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Users, Calendar, Sun, Settings, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface GestaoPessoasLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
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
      {/* Sidebar */}
      <div className={cn(
        "transition-all duration-300 bg-card border-r border-border",
        sidebarOpen ? "w-64" : "w-16"
      )}>
        <div className="p-4">
          <h2 className={cn(
            "font-bold text-lg text-center transition-opacity",
            !sidebarOpen && "opacity-0"
          )}>
            Gestão de Pessoas
          </h2>
        </div>

        <nav className="space-y-2 px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                  isActive(item.path)
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-2 right-2 space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="w-full justify-start text-xs"
          >
            <Home className="h-4 w-4 mr-2" />
            {sidebarOpen && 'Início'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full"
          >
            {sidebarOpen ? '←' : '→'}
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}