import { SidebarProvider } from "@/components/ui/sidebar";
import { ModuleSidebar } from "@/components/ModuleSidebar";
import { ClipboardList, Home, LayoutDashboard, FileText, FolderKanban } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";

interface GestaoDemandasLayoutProps {
  children: React.ReactNode;
}

const menuGroups = [
  {
    label: "Principal",
    items: [
      { title: "Início", url: "/", icon: Home },
      { title: "Dashboard", url: "/gestao-demandas", icon: LayoutDashboard },
      { title: "Demandas", url: "/gestao-demandas/demandas", icon: FileText },
      { title: "Projetos", url: "/gestao-demandas/projetos", icon: FolderKanban },
    ],
  },
];

function GestaoDemandasLayoutContent({ children }: GestaoDemandasLayoutProps) {
  return (
    <div className="flex h-screen w-full">
      <ModuleSidebar
        moduleTitle="Gestão de Demandas"
        moduleIcon={ClipboardList}
        menuGroups={menuGroups}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center gap-2 border-b px-4 py-3">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold">Gestão de Demandas</h1>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export function GestaoDemandasLayout({ children }: GestaoDemandasLayoutProps) {
  return (
    <SidebarProvider>
      <GestaoDemandasLayoutContent>{children}</GestaoDemandasLayoutContent>
    </SidebarProvider>
  );
}
