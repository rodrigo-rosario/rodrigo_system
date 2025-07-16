import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DollarSign, BarChart3, History, FileUp, FileText, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface MaioresValoresLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { path: '/', label: 'Início', icon: Home },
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
      {/* Sidebar - Responsive */}
      <div className={cn(
        "transition-all duration-300 bg-card border-r border-border",
        sidebarOpen ? "w-64" : "w-16",
        "flex-shrink-0"
      )}>
        <div className="padding-responsive-sm">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-primary rounded-lg flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </div>
              <h2 className={cn(
                "font-bold text-responsive-base transition-opacity text-wrap-responsive",
                !sidebarOpen && "opacity-0"
              )}>
                Maiores Valores
              </h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-responsive-sm p-1.5 sm:p-2"
            >
              {sidebarOpen ? '←' : '→'}
            </Button>
          </div>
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