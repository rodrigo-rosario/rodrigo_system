import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CalendarIcon, ChevronDown, Filter } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { getCurrentDateInSaoPaulo, getStartOfDayInSaoPaulo, getEndOfDayInSaoPaulo } from '@/lib/timezone-utils';

interface DateFilterButtonProps {
  onDateRangeChange: (start: Date | null, end: Date | null) => void;
  className?: string;
  selectedRange?: { start: Date | null; end: Date | null } | null;
}

export default function DateFilterButton({ onDateRangeChange, className, selectedRange }: DateFilterButtonProps) {
  const [customRange, setCustomRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined
  });
  const [isCustomOpen, setIsCustomOpen] = useState(false);

  const presetRanges = [
    {
      label: "Hoje",
      getValue: () => {
        const today = getCurrentDateInSaoPaulo();
        const start = getStartOfDayInSaoPaulo(today);
        const end = getEndOfDayInSaoPaulo(today);
        return { start, end };
      }
    },
    {
      label: "Últimos 7 dias",
      getValue: () => {
        const end = getCurrentDateInSaoPaulo();
        const start = getCurrentDateInSaoPaulo();
        start.setDate(start.getDate() - 7);
        return { start: getStartOfDayInSaoPaulo(start), end: getEndOfDayInSaoPaulo(end) };
      }
    },
    {
      label: "Últimos 14 dias",
      getValue: () => {
        const end = getCurrentDateInSaoPaulo();
        const start = getCurrentDateInSaoPaulo();
        start.setDate(start.getDate() - 14);
        return { start: getStartOfDayInSaoPaulo(start), end: getEndOfDayInSaoPaulo(end) };
      }
    },
    {
      label: "Últimos 30 dias",
      getValue: () => {
        const end = getCurrentDateInSaoPaulo();
        const start = getCurrentDateInSaoPaulo();
        start.setDate(start.getDate() - 30);
        return { start: getStartOfDayInSaoPaulo(start), end: getEndOfDayInSaoPaulo(end) };
      }
    },
    {
      label: "Últimos 90 dias",
      getValue: () => {
        const end = getCurrentDateInSaoPaulo();
        const start = getCurrentDateInSaoPaulo();
        start.setDate(start.getDate() - 90);
        return { start: getStartOfDayInSaoPaulo(start), end: getEndOfDayInSaoPaulo(end) };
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

  const getSelectedLabel = () => {
    if (!selectedRange?.start || !selectedRange?.end) {
      return "Filtro de Data";
    }

    // Verificar se corresponde a algum preset
    for (const preset of presetRanges) {
      const presetRange = preset.getValue();
      const selectedStart = new Date(selectedRange.start);
      const selectedEnd = new Date(selectedRange.end);
      selectedStart.setHours(0, 0, 0, 0);
      selectedEnd.setHours(0, 0, 0, 0);
      
      if (
        selectedStart.getTime() === presetRange.start.getTime() &&
        selectedEnd.getTime() === presetRange.end.getTime()
      ) {
        return preset.label;
      }
    }

    // Se não for um preset, mostrar o range personalizado
    return `${format(selectedRange.start, "dd/MM", { locale: ptBR })} - ${format(selectedRange.end, "dd/MM", { locale: ptBR })}`;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={cn("bg-card/50 hover:bg-card/80 backdrop-blur-sm border-border/50 text-foreground hover:text-primary transition-all duration-300 hover:scale-105 shadow-sm", className)}
        >
          <Filter className="h-4 w-4 mr-2" />
          {getSelectedLabel()}
          <ChevronDown className="h-4 w-4 ml-2" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56 bg-card/95 backdrop-blur-xl border-border/50 shadow-glass">
        {presetRanges.map((range) => (
          <DropdownMenuItem
            key={range.label}
            onClick={() => handlePresetClick(range.getValue)}
            className="cursor-pointer text-foreground hover:bg-accent/50 transition-colors"
          >
            {range.label}
          </DropdownMenuItem>
        ))}
        
        <DropdownMenuSeparator className="bg-border/50" />
        
        <Popover open={isCustomOpen} onOpenChange={setIsCustomOpen}>
          <PopoverTrigger asChild>
            <DropdownMenuItem
              onSelect={(e) => e.preventDefault()}
              className="cursor-pointer text-foreground hover:bg-accent/50 transition-colors"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              Personalizado
            </DropdownMenuItem>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-card/95 backdrop-blur-xl border-border/50 shadow-glass" align="start" side="right">
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Data inicial:</label>
                <Calendar
                  mode="single"
                  selected={customRange.from}
                  onSelect={(date) => {
                    if (date) {
                      // Garantir que a data seja preservada no timezone local
                      const localDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
                      setCustomRange(prev => ({ ...prev, from: localDate }));
                    } else {
                      setCustomRange(prev => ({ ...prev, from: undefined }));
                    }
                  }}
                  locale={ptBR}
                  className="pointer-events-auto"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Data final:</label>
                <Calendar
                  mode="single"
                  selected={customRange.to}
                  onSelect={(date) => {
                    if (date) {
                      // Garantir que a data seja preservada no timezone local
                      const localDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
                      setCustomRange(prev => ({ ...prev, to: localDate }));
                    } else {
                      setCustomRange(prev => ({ ...prev, to: undefined }));
                    }
                  }}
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

        {selectedRange?.start && selectedRange?.end && (
          <>
            <DropdownMenuSeparator className="bg-border/50" />
            <DropdownMenuItem
              onClick={clearFilters}
              className="cursor-pointer text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
            >
              Limpar Filtros
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}