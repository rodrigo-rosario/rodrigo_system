import { Button } from "@/components/ui/button";
import { ArrowLeft, Home } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

interface NavigationButtonsProps {
  customBack?: () => void;
  hideHome?: boolean;
  hideBack?: boolean;
}

export default function NavigationButtons({ 
  customBack, 
  hideHome = false, 
  hideBack = false 
}: NavigationButtonsProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (customBack) {
      customBack();
    } else {
      // Se estamos em uma subrota de maiores-valores, voltar para o dashboard do módulo
      if (location.pathname.startsWith('/maiores-valores/') && location.pathname !== '/maiores-valores') {
        navigate('/maiores-valores');
      } 
      // Se estamos em outras subpáginas, tentar voltar na história
      else if (window.history.length > 1) {
        window.history.back();
      } 
      // Caso contrário, ir para home
      else {
        navigate('/');
      }
    }
  };

  const handleHome = () => {
    navigate('/');
  };

  // Não mostrar na página inicial
  if (location.pathname === '/') {
    return null;
  }

  return (
    <div className="flex items-center gap-3 mb-6 animate-fade-in">
      {!hideBack && (
        <Button 
          variant="outline" 
          onClick={handleBack}
          className="flex items-center gap-2 hover-scale transition-all duration-200 border-border/50 backdrop-blur-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Voltar</span>
        </Button>
      )}
      
      {!hideHome && (
        <Button 
          variant="ghost" 
          onClick={handleHome}
          className="flex items-center gap-2 hover-scale transition-all duration-200 hover:bg-primary/5"
        >
          <Home className="h-4 w-4" />
          <span className="hidden sm:inline">Início</span>
        </Button>
      )}
    </div>
  );
}