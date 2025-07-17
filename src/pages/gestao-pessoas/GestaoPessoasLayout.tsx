import { useState, useEffect } from 'react';
import { Users, Calendar, Sun, Settings, Home } from 'lucide-react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { ModuleSidebar } from '@/components/ModuleSidebar';
import { Menu } from 'lucide-react';

interface GestaoPessoasLayoutProps {
  children: React.ReactNode;
}

const menuGroups = [
  {
    label: "Principal",
    items: [
      { title: "Início", url: "/", icon: Home },
      { title: "Pessoas", url: "/gestao-pessoas", icon: Users },
    ]
  },
  {
    label: "Gestão de Tempo",
    items: [
      { title: "Férias", url: "/gestao-pessoas/ferias", icon: Calendar },
      { title: "Day Off", url: "/gestao-pessoas/day-off", icon: Sun },
      { title: "Aniversários", url: "/gestao-pessoas/aniversarios", icon: Calendar },
    ]
  },
  {
    label: "Sistema",
    items: [
      { title: "Configurações", url: "/gestao-pessoas/configuracoes", icon: Settings },
    ]
  }
];

const GestaoPessoasLayoutContent = ({ children }: GestaoPessoasLayoutProps) => {
  return (
    <div className="min-h-screen flex w-full bg-gradient-hero">
      <ModuleSidebar 
        moduleTitle="Gestão de Pessoas"
        moduleIcon={Users}
        menuGroups={menuGroups}
        footerInfo={{
          title: "Gestão de Pessoas",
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
              <h1 className="text-responsive-base font-semibold text-foreground truncate">Gestão de Pessoas</h1>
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

export function GestaoPessoasLayout({ children }: GestaoPessoasLayoutProps) {
  return (
    <SidebarProvider defaultOpen={false}>
      <GestaoPessoasLayoutContent>{children}</GestaoPessoasLayoutContent>
    </SidebarProvider>
  );
}