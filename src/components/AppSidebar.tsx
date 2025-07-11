import { NavLink, useLocation } from "react-router-dom";
import { BarChart3, Database, FileText, Home, MessageSquare, Phone, Settings, Upload } from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";

const menuItems = [{
  title: "Dashboard",
  url: "/",
  icon: Home
}, {
  title: "Importar Dados",
  url: "/import",
  icon: Upload
}, {
  title: "Base de Dados",
  url: "/data",
  icon: Database
}, {
  title: "Mensagens",
  url: "/messages",
  icon: MessageSquare
}, {
  title: "Higienização",
  url: "/hygiene",
  icon: Phone
}, {
  title: "Relatórios",
  url: "/reports",
  icon: FileText
}, {
  title: "Analytics",
  url: "/analytics",
  icon: BarChart3
}];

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
    <Sidebar className={collapsed ? "w-0 overflow-hidden" : "w-72"} collapsible="icon">
      <SidebarContent className="bg-card/95 backdrop-blur-xl border-r border-border/50 shadow-glass">
        {/* Modern Header */}
        <div className="p-6 border-b border-border/20">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-custom-lg transform transition-all duration-300 hover:scale-105 p-1.5">
                <img 
                  src="/lovable-uploads/fe61eb0a-0c6c-4229-8f47-1116c30d7c57.png" 
                  alt="WhatsApp" 
                  className="w-9 h-9 object-contain"
                />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-card shadow-sm animate-pulse"></div>
            </div>
            {!collapsed && (
              <div className="space-y-1">
                <h2 className="font-bold text-lg text-foreground tracking-tight">WhatsApp</h2>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Cobrança Sistema</p>
              </div>
            )}
          </div>
        </div>

        <SidebarGroup className="px-6 py-8">
          <SidebarGroupLabel className="px-0 py-3 text-xs font-bold text-muted-foreground/80 uppercase tracking-[0.1em] mb-2">
            {!collapsed && "Menu Principal"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {menuItems.map((item, index) => {
                const isItemActive = isActive(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink 
                        to={item.url} 
                        className={`
                          group flex items-center gap-4 px-5 py-4 rounded-2xl 
                          transition-all duration-500 ease-out
                          relative overflow-hidden
                          backdrop-blur-sm
                          ${isItemActive ? 
                            "bg-gradient-primary text-white shadow-custom-lg transform scale-[1.02] before:absolute before:inset-0 before:bg-white/10 before:rounded-2xl" : 
                            "text-muted-foreground hover:text-foreground hover:bg-gradient-to-r hover:from-accent/40 hover:to-accent/20 hover:scale-[1.01] hover:shadow-custom-sm"}
                          ${collapsed ? 'justify-center' : ''}
                        `}
                      >
                        <div className="relative z-10 flex items-center gap-4 w-full">
                          <div className={`
                            p-2 rounded-xl transition-all duration-300
                            ${isItemActive ? 
                              'bg-white/20 shadow-inner' : 
                              'group-hover:bg-primary/10 group-hover:shadow-sm'}
                          `}>
                            <item.icon className="w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                          </div>
                          {!collapsed && (
                            <div className="flex flex-col flex-1">
                              <span className={`text-sm font-semibold tracking-wide transition-colors duration-300 ${isItemActive ? 'text-white' : 'text-foreground group-hover:text-primary'}`}>
                                {item.title}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        {/* Enhanced active indicator */}
                        {isItemActive && (
                          <div className="absolute right-3 flex items-center gap-1">
                            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                            <div className="w-1 h-1 bg-white/70 rounded-full" />
                          </div>
                        )}
                        
                        {/* Hover effect */}
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/5 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        {/* Modern Footer */}
        {!collapsed && (
          <div className="mt-auto p-6 border-t border-border/20">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-muted/50 to-muted/30 backdrop-blur-sm">
              <div className="w-8 h-8 bg-gradient-primary rounded-xl flex items-center justify-center">
                <Settings className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">Sistema Ativo</p>
                <p className="text-xs text-muted-foreground">Online</p>
              </div>
              <div className="ml-auto w-2 h-2 bg-success rounded-full animate-pulse" />
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}