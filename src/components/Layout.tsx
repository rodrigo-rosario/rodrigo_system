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

interface LayoutProps {
  children: React.ReactNode;
}

const LayoutContent = ({ children }: LayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, signOut, loading } = useAuth();
  const isHomePage = location.pathname === "/";
  const isAuthPage = location.pathname === "/auth";
  const { toggleSidebar } = useSidebar();

  // Mostrar loading enquanto verifica autenticação
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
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
    return (
      <div className="min-h-screen w-full">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex w-full bg-gradient-hero">
      {/* Só mostrar sidebar se não estiver na página inicial */}
      {!isHomePage && <AppSidebar />}
      
      <div className="flex-1 flex flex-col">
        {/* Modern Header with Glass Effect */}
        <header className="h-16 border-b border-border/50 bg-card/80 backdrop-blur-xl flex items-center justify-between px-6 shadow-custom-sm">
          <div className="flex items-center gap-4">
            {/* Só mostrar SidebarTrigger se não estiver na página inicial */}
            {!isHomePage && (
              <SidebarTrigger className="p-2.5 hover:bg-white/10 rounded-2xl transition-all duration-300 hover:scale-105 bg-white/5 text-muted-foreground hover:text-foreground backdrop-blur-sm border border-white/10 shadow-sm">
                <Menu className="w-4 h-4" />
              </SidebarTrigger>
            )}
            <div className="flex flex-col">
              <h1 className="text-lg font-semibold text-foreground">Sistema de Cobrança</h1>
              <p className="text-xs text-muted-foreground font-medium">Gestão WhatsApp</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Data de atualização */}
            <div className="text-right">
              <UpdateDateTime />
            </div>
            
            {/* User Dropdown */}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 p-2 h-auto">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={profile?.avatar_url || ''} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left hidden sm:block">
                      <p className="text-sm font-medium text-foreground">
                        {profile?.full_name || user.email}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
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
              </DropdownMenu>
            )}
            
            <div className="flex items-center bg-white/10 rounded-full p-2 backdrop-blur-sm border border-white/20">
              <img 
                src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" 
                alt="Cayena" 
                className="h-8 w-auto object-contain"
              />
            </div>
          </div>
        </header>

        {/* Navigation Buttons */}
        {!isHomePage && (
          <div className="px-6 pt-3 pb-2">
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={toggleSidebar}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground hover:bg-white/5 backdrop-blur-sm border-0 transition-all duration-300 hover:scale-105 px-3 py-1.5 rounded-xl"
              >
                <Menu className="h-3.5 w-3.5" />
                <span className="text-xs font-medium">Menu</span>
              </Button>
              <div className="w-px h-4 bg-border/30"></div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate("/")}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground hover:bg-white/5 backdrop-blur-sm border-0 transition-all duration-300 hover:scale-105 px-3 py-1.5 rounded-xl"
              >
                <Home className="h-3.5 w-3.5" />
                <span className="text-xs font-medium">Início</span>
              </Button>
            </div>
          </div>
        )}

        {/* Main Content with Modern Layout */}
        <main className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export const Layout = ({ children }: LayoutProps) => (
  <SidebarProvider defaultOpen={false}>
    <LayoutContent>{children}</LayoutContent>
    <Toaster />
  </SidebarProvider>
);