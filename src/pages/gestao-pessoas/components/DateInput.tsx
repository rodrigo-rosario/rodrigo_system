import { useState, forwardRef } from 'react';
import { format, parse, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface DateInputProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  disableFuture?: boolean;
  disablePast?: boolean;
}

export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(({
  value,
  onChange,
  placeholder = "dd/mm/aaaa",
  disabled = false,
  className,
  disableFuture = false,
  disablePast = false,
  ...props
}, ref) => {
  const [inputValue, setInputValue] = useState(
    value ? format(value, 'dd/MM/yyyy') : ''
  );
  const [isOpen, setIsOpen] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputVal = e.target.value;
    
    // Remove tudo que não for número ou barra
    inputVal = inputVal.replace(/[^\d/]/g, '');
    
    // Adiciona as barras automaticamente
    if (inputVal.length >= 2 && inputVal.indexOf('/') === -1) {
      inputVal = inputVal.substring(0, 2) + '/' + inputVal.substring(2);
    }
    if (inputVal.length >= 5 && inputVal.split('/').length === 2) {
      const parts = inputVal.split('/');
      inputVal = parts[0] + '/' + parts[1].substring(0, 2) + '/' + parts[1].substring(2);
    }
    
    // Limita o tamanho
    if (inputVal.length > 10) {
      inputVal = inputVal.substring(0, 10);
    }
    
    setInputValue(inputVal);
    
    // Tenta fazer o parse da data quando está completa
    if (inputVal.length === 10) {
      try {
        const parsedDate = parse(inputVal, 'dd/MM/yyyy', new Date());
        if (isValid(parsedDate)) {
          // Garantir que a data seja no timezone de São Paulo (meio-dia para evitar problemas de timezone)
          const saoPauloDate = new Date(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate(), 12, 0, 0);
          
          // Verifica restrições
          const today = new Date();
          const isValidDate = 
            (!disableFuture || saoPauloDate <= today) &&
            (!disablePast || saoPauloDate >= today);
          
          if (isValidDate) {
            onChange?.(saoPauloDate);
          }
        }
      } catch (error) {
        // Ignora erros de parsing
      }
    } else {
      // Se a data não está completa, limpa o valor
      onChange?.(undefined);
    }
  };

  const handleCalendarSelect = (date: Date | undefined) => {
    if (date) {
      // Garantir que a data selecionada seja preservada no timezone de São Paulo
      const saoPauloDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
      setInputValue(format(saoPauloDate, 'dd/MM/yyyy'));
      onChange?.(saoPauloDate);
    } else {
      setInputValue('');
      onChange?.(undefined);
    }
    setIsOpen(false);
  };

  const handleInputBlur = () => {
    // Se o valor não está completo, tenta manter o que já foi digitado
    if (inputValue.length < 10 && inputValue.length > 0) {
      // Se tem pelo menos algo digitado, mantém
      return;
    }
  };

  const isValidCurrentDate = () => {
    if (inputValue.length !== 10) return false;
    try {
      const parsedDate = parse(inputValue, 'dd/MM/yyyy', new Date());
      if (!isValid(parsedDate)) return false;
      
      const today = new Date();
      return (!disableFuture || parsedDate <= today) &&
             (!disablePast || parsedDate >= today);
    } catch {
      return false;
    }
  };

  return (
    <div className="relative">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex">
          <Input
            ref={ref}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              "pr-10",
              !isValidCurrentDate() && inputValue.length === 10 && "border-destructive",
              className
            )}
            {...props}
          />
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              disabled={disabled}
              className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
              type="button"
            >
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
            </Button>
          </PopoverTrigger>
        </div>
        
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value}
            onSelect={handleCalendarSelect}
            locale={ptBR}
            disabled={(date) => {
              const today = new Date();
              return (disableFuture && date > today) || 
                     (disablePast && date < today);
            }}
            initialFocus
            className="pointer-events-auto"
          />
        </PopoverContent>
      </Popover>
      
      {inputValue.length === 10 && !isValidCurrentDate() && (
        <p className="text-sm text-destructive mt-1">
          Data inválida ou fora do período permitido
        </p>
      )}
    </div>
  );
});

DateInput.displayName = "DateInput";