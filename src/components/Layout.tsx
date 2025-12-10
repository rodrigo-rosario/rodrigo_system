import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Toaster } from "@/components/ui/toaster";
import { Menu, Home, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import DateFilterButton from "./DateFilterButton";
import UpdateDateTime from "./UpdateDateTime";
import { UserLevelBadge } from "./UserLevelBadge";
interface LayoutProps {
  children: React.ReactNode;
}
const LayoutContent = ({
  children
}: LayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    profile,
    signOut,
    loading
  } = useAuth();
  const isHomePage = location.pathname === "/";
  const isAuthPage = location.pathname === "/auth";
  const isMaioresValoresModule = location.pathname.startsWith("/maiores-valores");
  const isGestaoPessoasModule = location.pathname.startsWith("/gestao-pessoas");
  const isGestaoDemandasModule = location.pathname.startsWith("/gestao-demandas");
  const {
    toggleSidebar
  } = useSidebar();

  // Mostrar loading enquanto verifica autenticação
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>;
  }

  // Redirecionar para login se não estiver autenticado (exceto na página de auth)
  if (!user && !isAuthPage) {
    navigate('/auth');
    return null;
  }

  // Se estiver na página de auth e já logado, redirecionar para dashboard
  if (user && isAuthPage) {
    navigate('/');
    return null;
  }
  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  // Se estiver na página de auth, renderizar apenas o conteúdo sem layout
  if (isAuthPage) {
    return <div className="min-h-screen w-full">
        {children}
      </div>;
  }
  return <div className="min-h-screen flex w-full bg-gradient-hero">
      {/* Só mostrar sidebar se não estiver na página inicial, nem em módulos isolados */}
      {!isHomePage && !isGestaoPessoasModule && !isMaioresValoresModule && !isGestaoDemandasModule && <AppSidebar />}
      
      <div className="flex-1 flex flex-col">
        {/* Modern Header with Glass Effect - Fully Responsive */}
        <header className="h-14 sm:h-16 border-b border-border/50 bg-card/80 backdrop-blur-xl flex items-center justify-between px-3 sm:px-6 shadow-custom-sm">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
            {/* Só mostrar SidebarTrigger se não estiver na página inicial, nem em módulos com sidebars próprios */}
            {!isHomePage && !isGestaoPessoasModule && !isMaioresValoresModule && !isGestaoDemandasModule && <SidebarTrigger className="p-2 sm:p-2.5 hover:bg-white/10 rounded-xl sm:rounded-2xl transition-all duration-300 hover:scale-105 bg-white/5 text-muted-foreground hover:text-foreground backdrop-blur-sm border border-white/10 shadow-sm">
              <Menu className="w-4 h-4" />
            </SidebarTrigger>}
            <div className="flex flex-col min-w-0">
              <h1 className="text-responsive-base font-semibold text-foreground truncate">Gestão Time de Cobrança                              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Data de atualização - Hidden on mobile */}
            <div className="text-right hide-mobile">
              
            </div>
            
            {/* User Dropdown */}
            {user && <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 p-1.5 sm:p-2 h-auto">
                    <Avatar className="h-7 w-7 sm:h-8 sm:w-8">
                      <AvatarImage src={profile?.avatar_url || ''} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left hide-mobile">
                      <p className="text-sm font-medium text-foreground">
                        {profile?.full_name || user.email}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      <UserLevelBadge />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Meu Perfil</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sair</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>}
            
            <div className="flex items-center bg-white/10 rounded-full p-1.5 sm:p-2 backdrop-blur-sm border border-white/20">
              <img src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" alt="Cayena" className="h-6 sm:h-8 w-auto object-contain" />
            </div>
          </div>
        </header>

        {/* Main Content with Modern Layout - Fully Responsive */}
        <main className="flex-1 overflow-auto">
          {/* Se for o módulo gestão de pessoas ou maiores valores, renderizar sem padding para que o módulo tenha controle total */}
          {isGestaoPessoasModule || isMaioresValoresModule ? children : <div className="container-responsive padding-responsive-md">
              {children}
            </div>}
        </main>

        {/* Footer - Fully Responsive */}
        <footer className="border-t border-border/50 bg-card/80 backdrop-blur-xl">
          <div className="container-responsive py-3 sm:py-4">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-responsive-sm text-muted-foreground">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-center sm:text-left">
                <span className="text-wrap-responsive">
              </span>
                <span className="hide-mobile">
              </span>
                <span>
              </span>
                <span className="hide-mobile">
              </span>
                <span>Ambiente de Produção</span>
              </div>
              <div className="text-center sm:text-right">
                <span className="text-wrap-responsive">Desenvolvido por Paulo Brenner Souza</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>;
};
export const Layout = ({
  children
}: LayoutProps) => <SidebarProvider defaultOpen={false}>
    <LayoutContent>{children}</LayoutContent>
    <Toaster />
  </SidebarProvider>;