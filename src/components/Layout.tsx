import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Toaster } from "@/components/ui/toaster";
import { Menu } from "lucide-react";
import DateFilterButton from "./DateFilterButton";
import CrossReferenceButton from "./CrossReferenceButton";
import { useLocation } from "react-router-dom";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const showCrossReference = !['/import', '/search'].includes(location.pathname);

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="min-h-screen flex w-full bg-gradient-hero">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Modern Header with Glass Effect */}
          <header className="h-16 border-b border-border/50 bg-card/80 backdrop-blur-xl flex items-center justify-between px-6 shadow-custom-sm">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="p-2 hover:bg-accent rounded-xl transition-all duration-300 hover:scale-105 bg-gradient-primary text-white shadow-custom-md lg:hidden">
                <Menu className="w-5 h-5" />
              </SidebarTrigger>
              <div className="flex flex-col">
                <h1 className="text-lg font-semibold text-foreground">Sistema de Cobrança</h1>
                <p className="text-xs text-muted-foreground font-medium">Gestão WhatsApp</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <DateFilterButton />
              
              <div className="flex items-center bg-white/10 rounded-full p-2 backdrop-blur-sm border border-white/20">
                <img 
                  src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" 
                  alt="Cayena" 
                  className="h-8 w-auto object-contain"
                />
              </div>
            </div>
          </header>

          {/* Main Content with Modern Layout */}
          <main className="flex-1 overflow-auto">
            <div className="p-6 max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>
        
        {/* Botão de cruzamento de dados */}
        {showCrossReference && (
          <CrossReferenceButton />
        )}
      </div>
      <Toaster />
    </SidebarProvider>
  );
};