import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DollarSign, BarChart3, History, FileUp, FileText, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface MaioresValoresLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { path: '/maiores-valores', label: 'Dashboard', icon: BarChart3 },
  { path: '/maiores-valores/relatorios', label: 'Relatórios', icon: FileText },
  { path: '/maiores-valores/historico', label: 'Histórico', icon: History },
  { path: '/maiores-valores/importacao', label: 'Importar Dados', icon: FileUp },
];

export function MaioresValoresLayout({ children }: MaioresValoresLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/maiores-valores') {
      return location.pathname === path;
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
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-white" />
            </div>
            <h2 className={cn(
              "font-bold text-lg transition-opacity",
              !sidebarOpen && "opacity-0"
            )}>
              Maiores Valores
            </h2>
          </div>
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