import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Filter, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useData } from "@/contexts/DataContext";

export default function DateFilter() {
  const { dateFilter, setDateFilter } = useData();
  const [startDate, setStartDate] = useState<Date | undefined>(dateFilter.start || undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(dateFilter.end || undefined);

  const handleQuickFilter = (days: number) => {
    // Garantir que as datas sejam do fuso horário de São Paulo
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - days + 1);
    const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 0, 0, 0, 0);
    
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

  return (
    <Card className="w-80 h-fit bg-gradient-card border-0 shadow-custom-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Filter className="h-5 w-5" />
          Filtro por Data
        </CardTitle>
        <CardDescription>
          Filtre os dados por período
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Filtros rápidos */}
        <div className="space-y-2">
          <span className="text-sm font-medium">Períodos rápidos:</span>
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleQuickFilter(1)}
            >
              Hoje
            </Button>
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
              <PopoverContent className="w-auto p-0 z-[1000]" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(date) => {
                    if (date) {
                      // Garantir que a data seja preservada com hora 00:00:00 no timezone local
                      const localDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
                      setStartDate(localDate);
                    } else {
                      setStartDate(undefined);
                    }
                  }}
                  initialFocus
                  className="pointer-events-auto"
                  fromYear={1900}
                  toYear={2030}
                  captionLayout="dropdown-buttons"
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
              <PopoverContent className="w-auto p-0 z-[1000]" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={(date) => {
                    if (date) {
                      // Garantir que a data seja preservada com hora 23:59:59 no timezone local
                      const localDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
                      setEndDate(localDate);
                    } else {
                      setEndDate(undefined);
                    }
                  }}
                  initialFocus
                  className="pointer-events-auto"
                  fromYear={1900}
                  toYear={2030}
                  captionLayout="dropdown-buttons"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Botões de ação */}
          <div className="flex gap-2">
            <Button 
              onClick={handleCustomFilter}
              size="sm"
              className="flex-1"
            >
              Aplicar
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={clearFilter}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Filtro ativo */}
        {(dateFilter.start || dateFilter.end) && (
          <div className="p-3 bg-accent/50 rounded-lg">
            <div className="text-xs font-medium mb-1">Filtro ativo:</div>
            <div className="text-xs text-muted-foreground">
              {dateFilter.start && format(dateFilter.start, "dd/MM/yyyy")} 
              {dateFilter.start && dateFilter.end && " até "}
              {dateFilter.end && format(dateFilter.end, "dd/MM/yyyy")}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}