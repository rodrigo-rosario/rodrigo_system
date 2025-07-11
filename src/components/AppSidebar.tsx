import { NavLink, useLocation } from "react-router-dom";
import {
  BarChart3,
  Database,
  FileText,
  Home,
  MessageSquare,
  Phone,
  Settings,
  Upload
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const menuItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Importar Dados", url: "/import", icon: Upload },
  { title: "Base de Dados", url: "/data", icon: Database },
  { title: "Mensagens", url: "/messages", icon: MessageSquare },
  { title: "Higienização", url: "/hygiene", icon: Phone },
  { title: "Relatórios", url: "/reports", icon: FileText },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const collapsed = state === "collapsed";
  
  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <Sidebar className={collapsed ? "w-16" : "w-72"} collapsible="icon">
      <SidebarContent className="bg-card/95 backdrop-blur-xl border-r border-border/50 shadow-glass">
        {/* Modern Header */}
        <div className="p-6 border-b border-border/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-custom-md">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div>
                <h2 className="font-semibold text-base text-foreground">WhatsApp</h2>
                <p className="text-xs text-muted-foreground font-medium">Cobrança Sistema</p>
              </div>
            )}
          </div>
        </div>

        <SidebarGroup className="px-4 py-6">
          <SidebarGroupLabel className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {!collapsed && "Navegação"}
          </SidebarGroupLabel>
          <SidebarGroupContent className="mt-4">
            <SidebarMenu className="space-y-2">
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={({ isActive: navIsActive }) =>
                        `flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group relative overflow-hidden ${
                          navIsActive || isActive(item.url)
                            ? "bg-gradient-primary text-white shadow-custom-md transform scale-[1.02]"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent/60 hover:scale-[1.01]"
                        }`
                      }
                    >
                      <item.icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 ${
                        !collapsed ? 'group-hover:scale-110' : ''
                      }`} />
                      {!collapsed && (
                        <span className="text-sm font-medium tracking-wide">{item.title}</span>
                      )}
                      
                      {/* Modern active indicator */}
                      {(location.pathname === item.url || (item.url !== "/" && location.pathname.startsWith(item.url))) && (
                        <div className="absolute right-2 w-2 h-2 bg-white rounded-full opacity-90" />
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}