import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Users, ArrowRight, ClipboardList } from "lucide-react";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "@/hooks/use-toast";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { canViewMaioresValores, canViewGestaoPessoas } = usePermissions();

  if (!user) {
    return null;
  }

  const handleModuleClick = (path: string, title: string) => {
    if (path === "/maiores-valores" && !canViewMaioresValores) {
      toast({
        title: "Sem permissão de acesso",
        description: `Você não tem permissão para acessar ${title}.`,
        variant: "destructive"
      });
      return;
    }
    if (path === "/gestao-pessoas" && !canViewGestaoPessoas) {
      toast({
        title: "Sem permissão de acesso",
        description: `Você não tem permissão para acessar ${title}.`,
        variant: "destructive"
      });
      return;
    }
    navigate(path);
  };

  const modules = [
    {
      title: "Gestão de Demandas",
      description: "Gerenciamento completo de demandas e tarefas da equipe de cobrança",
      icon: ClipboardList,
      path: "/gestao-demandas",
      iconBg: "bg-gradient-to-br from-violet-500 to-purple-600"
    },
    {
      title: "Gestão de Pessoas",
      description: "Sistema completo de gestão de recursos humanos e controle",
      icon: Users,
      path: "/gestao-pessoas",
      iconBg: "bg-gradient-to-br from-rose-500 to-pink-600"
    }
  ];

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      {/* Animated Floating Bubbles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Large purple bubble - top right corner */}
        <div 
          className="absolute -right-16 -top-16 w-[320px] h-[320px] lg:w-[400px] lg:h-[400px] rounded-full animate-float-slow"
          style={{
            background: 'linear-gradient(145deg, hsl(280, 70%, 55%) 0%, hsl(280, 60%, 45%) 100%)',
          }}
        />
        
        {/* Large pink/magenta bubble - bottom right */}
        <div 
          className="absolute -right-24 -bottom-24 w-[380px] h-[380px] lg:w-[480px] lg:h-[480px] rounded-full animate-float-medium"
          style={{
            background: 'linear-gradient(145deg, hsl(330, 75%, 50%) 0%, hsl(280, 65%, 55%) 100%)',
          }}
        />
        
        {/* Medium pink bubble - center right */}
        <div 
          className="absolute right-[8%] top-[55%] w-[140px] h-[140px] lg:w-[180px] lg:h-[180px] rounded-full animate-float-fast"
          style={{
            background: 'linear-gradient(145deg, hsl(340, 70%, 55%) 0%, hsl(320, 65%, 50%) 100%)',
          }}
        />
        
        {/* Small pink/purple bubble - between large bubbles */}
        <div 
          className="absolute right-[18%] top-[38%] w-[100px] h-[100px] lg:w-[130px] lg:h-[130px] rounded-full animate-float-medium"
          style={{
            background: 'linear-gradient(145deg, hsl(330, 65%, 55%) 0%, hsl(290, 60%, 50%) 100%)',
          }}
        />
      </div>

      {/* Navigation Bar */}
      <nav className="relative z-50 px-6 sm:px-10 lg:px-16 xl:px-24 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <img 
            src="/lovable-uploads/fd172af6-f943-482c-83b6-31f71b116df9.png" 
            alt="Cayena" 
            className="h-8 lg:h-10 w-auto object-contain" 
          />
          <div className="text-sm text-gray-500 hidden sm:block">
            {user?.email}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 px-6 sm:px-10 lg:px-16 xl:px-24 py-12 lg:py-20">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div 
            className="mb-10 lg:mb-14"
            style={{
              animation: 'fade-in 0.6s ease-out forwards',
              opacity: 0
            }}
          >
            <h1 className="text-2xl lg:text-3xl xl:text-4xl font-semibold text-gray-900 mb-2">
              Bem-vindo
            </h1>
            <p className="text-gray-500 text-sm lg:text-base">
              Selecione um módulo para começar
            </p>
          </div>

          {/* Module Cards */}
          <div className="flex flex-col sm:flex-row gap-10 lg:gap-16">
            {modules.map((module, index) => (
              <div 
                key={module.title} 
                className="group cursor-pointer"
                style={{
                  animationDelay: `${(index + 1) * 150}ms`,
                  animation: 'fade-in 0.6s ease-out forwards',
                  opacity: 0
                }}
                onClick={() => handleModuleClick(module.path, module.title)}
              >
                {/* Icon */}
                <div className="mb-4">
                  <div className={`w-12 h-12 rounded-xl ${module.iconBg} shadow-lg flex items-center justify-center`}>
                    <module.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                
                {/* Title with Arrow */}
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {module.title}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all duration-300" />
                </div>
                
                {/* Description */}
                <p className="text-sm text-gray-500 leading-relaxed mb-4 max-w-[280px]">
                  {module.description}
                </p>
                
                {/* Action Link */}
                <span className="text-sm font-medium text-rose-500 group-hover:text-rose-600 transition-colors duration-300 flex items-center gap-1">
                  Acessar módulo
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
