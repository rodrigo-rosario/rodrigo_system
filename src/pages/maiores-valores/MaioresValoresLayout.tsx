import { useState, useEffect } from 'react';
import { DollarSign, BarChart3, History, FileUp, FileText, Home } from 'lucide-react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { ModuleSidebar } from '@/components/ModuleSidebar';
import { Menu } from 'lucide-react';

interface MaioresValoresLayoutProps {
  children: React.ReactNode;
}

const menuGroups = [
  {
    label: "Principal",
    items: [
      { title: "Início", url: "/", icon: Home },
      { title: "Dashboard", url: "/maiores-valores", icon: BarChart3 },
    ]
  },
  {
    label: "Análise & Dados",
    items: [
      { title: "Relatórios", url: "/maiores-valores/relatorios", icon: FileText },
      { title: "Histórico", url: "/maiores-valores/historico", icon: History },
      { title: "Importar Dados", url: "/maiores-valores/importacao", icon: FileUp },
    ]
  }
];

const MaioresValoresLayoutContent = ({ children }: MaioresValoresLayoutProps) => {
  return (
    <div className="min-h-screen flex w-full bg-gradient-hero">
      <ModuleSidebar 
        moduleTitle="Maiores Valores"
        moduleIcon={DollarSign}
        menuGroups={menuGroups}
        footerInfo={{
          title: "Maiores Valores",
          status: "Ativo"
        }}
      />
      
      <div className="flex-1 flex flex-col">
        {/* Modern Header with Glass Effect - Fully Responsive */}
        <header className="h-14 sm:h-16 border-b border-border/50 bg-card/80 backdrop-blur-xl flex items-center justify-between px-3 sm:px-6 shadow-custom-sm">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
            <SidebarTrigger className="p-2 sm:p-2.5 hover:bg-white/10 rounded-xl sm:rounded-2xl transition-all duration-300 hover:scale-105 bg-white/5 text-muted-foreground hover:text-foreground backdrop-blur-sm border border-white/10 shadow-sm">
              <Menu className="w-4 h-4" />
            </SidebarTrigger>
            <div className="flex flex-col min-w-0">
              <h1 className="text-responsive-base font-semibold text-foreground truncate">Maiores Valores</h1>
            </div>
          </div>
          
          <div className="flex items-center bg-white/10 rounded-full p-1.5 sm:p-2 backdrop-blur-sm border border-white/20">
            <img src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" alt="Cayena" className="h-6 sm:h-8 w-auto object-contain" />
          </div>
        </header>

        {/* Main Content with Modern Layout - Fully Responsive */}
        <main className="flex-1 overflow-auto">
          <div className="padding-responsive-sm">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export function MaioresValoresLayout({ children }: MaioresValoresLayoutProps) {
  return (
    <SidebarProvider defaultOpen={false}>
      <MaioresValoresLayoutContent>{children}</MaioresValoresLayoutContent>
    </SidebarProvider>
  );
}