import { NavLink, useLocation } from "react-router-dom";
import { LucideIcon, X } from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MenuItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

interface ModuleSidebarProps {
  moduleTitle: string;
  moduleIcon: LucideIcon;
  menuGroups: MenuGroup[];
  footerInfo?: {
    title: string;
    status: string;
  };
  footerContent?: React.ReactNode;
}

export function ModuleSidebar({ 
  moduleTitle, 
  moduleIcon: ModuleIcon, 
  menuGroups,
  footerInfo,
  footerContent
}: ModuleSidebarProps) {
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
    <Sidebar className={collapsed ? "w-14" : "w-72"} collapsible="offcanvas">
      <SidebarContent className="bg-card/95 backdrop-blur-xl border-r border-border/50 shadow-glass transition-all duration-300">
        {/* Modern Header - Igual ao módulo Ações */}
        <div className="p-6 border-b border-border/20 bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-custom-lg transform transition-all duration-300 hover:scale-105 p-1.5">
                  <ModuleIcon className="w-9 h-9 text-primary" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-card shadow-sm animate-pulse"></div>
              </div>
              {!collapsed && (
                <div className="space-y-1">
                  <h2 className="font-bold text-lg text-foreground tracking-tight">{moduleTitle}</h2>
                </div>
              )}
            </div>
            {!collapsed && (
              <SidebarTrigger className="p-2 hover:bg-white/10 rounded-xl transition-all duration-300 hover:scale-105 bg-white/5 text-muted-foreground hover:text-foreground backdrop-blur-sm border border-white/10 shadow-sm">
                <X className="w-4 h-4" />
              </SidebarTrigger>
            )}
          </div>
        </div>

        {/* Navigation - Igual ao módulo Ações */}
        {menuGroups.map((group, groupIndex) => (
          <SidebarGroup key={group.label} className="px-6 py-4">
            {!collapsed && (
              <SidebarGroupLabel className="text-xs uppercase font-semibold text-muted-foreground/70 mb-2">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {group.items.map((item) => {
                  const isItemActive = isActive(item.url);
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild>
                        <NavLink
                          to={item.url}
                          className={cn(
                            `group flex items-center gap-4 px-5 py-4 rounded-2xl 
                            transition-all duration-500 ease-out
                            relative overflow-hidden
                            backdrop-blur-sm`,
                            isItemActive 
                              ? "bg-gradient-primary text-white shadow-custom-lg transform scale-[1.02] before:absolute before:inset-0 before:bg-white/10 before:rounded-2xl" 
                              : "text-muted-foreground hover:text-foreground hover:bg-gradient-to-r hover:from-accent/40 hover:to-accent/20 hover:scale-[1.01] hover:shadow-custom-sm",
                            collapsed ? 'justify-center' : ''
                          )}
                        >
                          <div className="relative z-10 flex items-center gap-4 w-full">
                            <item.icon className="w-5 h-5 flex-shrink-0" />
                            {!collapsed && (
                              <div className="flex flex-col flex-1">
                                <span className="text-sm font-medium">{item.title}</span>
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
            {/* Separator between groups (except last) */}
            {groupIndex < menuGroups.length - 1 && !collapsed && (
              <div className="mt-4 mx-4 h-px bg-border/30" />
            )}
          </SidebarGroup>
        ))}
        
        {/* Modern Footer - Igual ao módulo Ações */}
        {!collapsed && footerInfo && (
          <div className="mt-auto p-6 border-t border-border/20 space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-muted/50 to-muted/30 backdrop-blur-sm">
              <div className="w-8 h-8 bg-gradient-primary rounded-xl flex items-center justify-center">
                <ModuleIcon className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">{footerInfo.title}</p>
                <p className="text-xs text-muted-foreground">{footerInfo.status}</p>
              </div>
              <div className="ml-auto w-2 h-2 bg-success rounded-full animate-pulse" />
            </div>
          </div>
        )}
        
        {/* Custom Footer Content */}
        {!collapsed && footerContent && (
          <div className="mt-auto p-4 border-t border-border/20">
            {footerContent}
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}