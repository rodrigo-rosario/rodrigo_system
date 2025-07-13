import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface DateFilterButtonProps {
  onDateRangeChange: (start: Date | null, end: Date | null) => void;
  className?: string;
}

export default function DateFilterButton({ onDateRangeChange, className }: DateFilterButtonProps) {
  const [customRange, setCustomRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined
  });
  const [isCustomOpen, setIsCustomOpen] = useState(false);

  const presetRanges = [
    {
      label: "Hoje",
      getValue: () => {
        const today = new Date();
        // Para "Hoje", usar a mesma data para início e fim 
        // (o filtro no contexto já normaliza para dia completo)
        const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        
        return { start, end };
      }
    },
    {
      label: "Últimos 7 dias",
      getValue: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 7);
        start.setHours(0, 0, 0, 0);
        return { start, end };
      }
    },
    {
      label: "Últimos 14 dias",
      getValue: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 14);
        start.setHours(0, 0, 0, 0);
        return { start, end };
      }
    },
    {
      label: "Últimos 30 dias",
      getValue: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 30);
        start.setHours(0, 0, 0, 0);
        return { start, end };
      }
    },
    {
      label: "Últimos 90 dias",
      getValue: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 90);
        start.setHours(0, 0, 0, 0);
        return { start, end };
      }
    }
  ];

  const handlePresetClick = (getValue: () => { start: Date; end: Date }) => {
    const { start, end } = getValue();
    onDateRangeChange(start, end);
  };

  const handleCustomRangeSelect = () => {
    if (customRange.from && customRange.to) {
      onDateRangeChange(customRange.from, customRange.to);
      setIsCustomOpen(false);
    }
  };

  const clearFilters = () => {
    onDateRangeChange(null, null);
    setCustomRange({ from: undefined, to: undefined });
  };

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {presetRanges.map((range) => (
        <Button
          key={range.label}
          variant="outline"
          size="sm"
          onClick={() => handlePresetClick(range.getValue)}
          className="whitespace-nowrap bg-card/50 hover:bg-card/80 backdrop-blur-sm border-border/50 text-foreground hover:text-primary transition-all duration-300 hover:scale-105 shadow-sm"
        >
          {range.label}
        </Button>
      ))}
      
      <Popover open={isCustomOpen} onOpenChange={setIsCustomOpen}>
        <PopoverTrigger asChild>
          <Button 
            variant="outline" 
            size="sm" 
            className="whitespace-nowrap bg-card/50 hover:bg-card/80 backdrop-blur-sm border-border/50 text-foreground hover:text-primary transition-all duration-300 hover:scale-105 shadow-sm"
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            Personalizado
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-card/95 backdrop-blur-xl border-border/50 shadow-glass" align="start">
          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Data inicial:</label>
              <Calendar
                mode="single"
                selected={customRange.from}
                onSelect={(date) => setCustomRange(prev => ({ ...prev, from: date }))}
                locale={ptBR}
                className="pointer-events-auto"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Data final:</label>
              <Calendar
                mode="single"
                selected={customRange.to}
                onSelect={(date) => setCustomRange(prev => ({ ...prev, to: date }))}
                locale={ptBR}
                className="pointer-events-auto"
              />
            </div>
            
            <div className="flex gap-2">
              <Button 
                onClick={handleCustomRangeSelect}
                disabled={!customRange.from || !customRange.to}
                size="sm"
                className="bg-gradient-primary text-white hover:scale-105 transition-all duration-300"
              >
                Aplicar
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setIsCustomOpen(false)}
                size="sm"
                className="bg-card/50 hover:bg-card/80 backdrop-blur-sm border-border/50"
              >
                Cancelar
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Button 
        variant="ghost" 
        size="sm" 
        onClick={clearFilters}
        className="bg-card/30 hover:bg-card/60 backdrop-blur-sm text-muted-foreground hover:text-foreground transition-all duration-300 hover:scale-105 border border-border/30"
      >
        Limpar Filtros
      </Button>
    </div>
  );
}