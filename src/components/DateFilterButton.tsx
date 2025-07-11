import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useData } from "@/contexts/DataContext";

export default function DateFilterButton() {
  const { dateFilter, setDateFilter } = useData();
  const [startDate, setStartDate] = useState<Date | undefined>(dateFilter.start || undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(dateFilter.end || undefined);

  const handleQuickFilter = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    
    setStartDate(start);
    setEndDate(end);
    setDateFilter({ start, end });
  };

  const handleCustomFilter = () => {
    setDateFilter({ 
      start: startDate || null, 
      end: endDate || null 
    });
  };

  const clearFilter = () => {
    setStartDate(undefined);
    setEndDate(undefined);
    setDateFilter({ start: null, end: null });
  };

  const hasActiveFilter = dateFilter.start || dateFilter.end;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={hasActiveFilter ? "default" : "outline"}
          size="sm"
          className={cn(
            "flex items-center gap-2",
            hasActiveFilter && "bg-primary text-primary-foreground"
          )}
        >
          <CalendarIcon className="h-4 w-4" />
          {hasActiveFilter ? "Filtro Ativo" : "Filtrar Data"}
        </Button>
      </PopoverTrigger>
      
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">Filtro por Data</h4>
            {hasActiveFilter && (
              <Button variant="ghost" size="sm" onClick={clearFilter}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Filtros rápidos */}
          <div className="space-y-2">
            <span className="text-sm font-medium">Períodos rápidos:</span>
            <div className="grid grid-cols-2 gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleQuickFilter(7)}
              >
                7 dias
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleQuickFilter(14)}
              >
                14 dias
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleQuickFilter(30)}
              >
                30 dias
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleQuickFilter(90)}
              >
                90 dias
              </Button>
            </div>
          </div>

          {/* Seleção customizada */}
          <div className="space-y-3">
            <span className="text-sm font-medium">Período personalizado:</span>
            
            {/* Data inicial */}
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Data inicial:</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !startDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "dd/MM/yyyy") : "Selecionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Data final */}
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Data final:</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "dd/MM/yyyy") : "Selecionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Botão aplicar */}
            <Button 
              onClick={handleCustomFilter}
              size="sm"
              className="w-full"
            >
              Aplicar Filtro
            </Button>
          </div>

          {/* Filtro ativo */}
          {hasActiveFilter && (
            <div className="p-3 bg-accent/50 rounded-lg">
              <div className="text-xs font-medium mb-1">Filtro ativo:</div>
              <div className="text-xs text-muted-foreground">
                {dateFilter.start && format(dateFilter.start, "dd/MM/yyyy")} 
                {dateFilter.start && dateFilter.end && " até "}
                {dateFilter.end && format(dateFilter.end, "dd/MM/yyyy")}
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}