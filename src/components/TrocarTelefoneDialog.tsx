import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Search, Phone } from "lucide-react";

interface TrocarTelefoneDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ClienteEncontrado {
  cpf_cnpj: string;
  cliente: string;
  telefone: string;
  telefone_substituido?: string;
}

export function TrocarTelefoneDialog({ open, onOpenChange }: TrocarTelefoneDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [novoTelefone, setNovoTelefone] = useState("");
  const [clienteEncontrado, setClienteEncontrado] = useState<ClienteEncontrado | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const buscarCliente = async () => {
    if (!searchTerm.trim()) {
      toast({
        title: "Erro",
        description: "Digite um CPF/CNPJ ou telefone para buscar",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);
    try {
      // Primeiro, verificar se existe substituição prévia
      const { data: substituicao } = await supabase
        .from('telefones_substituidos')
        .select('*')
        .eq('cpf_cnpj', searchTerm)
        .single();

      // Buscar nos dados importados
      const { data: dadosImportados, error } = await supabase
        .from('imported_data_records')
        .select('cpf_cnpj, cliente, telefone')
        .or(`cpf_cnpj.ilike.%${searchTerm}%,telefone.ilike.%${searchTerm}%`)
        .limit(1);

      if (error) {
        console.error('Erro na busca:', error);
        throw error;
      }

      if (dadosImportados && dadosImportados.length > 0) {
        const cliente = dadosImportados[0];
        setClienteEncontrado({
          ...cliente,
          telefone_substituido: substituicao?.telefone_substituido
        });
        setNovoTelefone(substituicao?.telefone_substituido || cliente.telefone);
      } else {
        toast({
          title: "Cliente não encontrado",
          description: "Nenhum cliente foi encontrado com esse CPF/CNPJ ou telefone",
          variant: "destructive",
        });
        setClienteEncontrado(null);
      }
    } catch (error) {
      console.error('Erro ao buscar cliente:', error);
      toast({
        title: "Erro",
        description: "Erro ao buscar cliente",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const salvarSubstituicao = async () => {
    if (!clienteEncontrado || !novoTelefone.trim()) {
      toast({
        title: "Erro",
        description: "Preencha o novo telefone",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('telefones_substituidos')
        .upsert({
          cpf_cnpj: clienteEncontrado.cpf_cnpj,
          telefone_original: clienteEncontrado.telefone,
          telefone_substituido: novoTelefone,
          usuario_id: user?.id,
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Telefone substituído com sucesso",
      });

      // Reset form
      setSearchTerm("");
      setNovoTelefone("");
      setClienteEncontrado(null);
      onOpenChange(false);
    } catch (error) {
      console.error('Erro ao salvar substituição:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar substituição",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Trocar Telefone
          </DialogTitle>
          <DialogDescription>
            Busque um cliente pelo CPF/CNPJ ou telefone atual para substituir o número
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="search">CPF/CNPJ ou Telefone Atual</Label>
            <div className="flex gap-2">
              <Input
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Digite o CPF/CNPJ ou telefone"
                onKeyDown={(e) => e.key === 'Enter' && buscarCliente()}
              />
              <Button 
                onClick={buscarCliente} 
                disabled={isSearching}
                variant="outline"
                size="icon"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {clienteEncontrado && (
            <div className="p-4 border rounded-lg space-y-3 bg-muted/50">
              <div>
                <Label className="text-sm font-medium">Cliente Encontrado:</Label>
                <p className="text-sm">{clienteEncontrado.cliente}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">CPF/CNPJ:</Label>
                <p className="text-sm">{clienteEncontrado.cpf_cnpj}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Telefone Atual:</Label>
                <p className="text-sm">{clienteEncontrado.telefone_substituido || clienteEncontrado.telefone}</p>
                {clienteEncontrado.telefone_substituido && (
                  <p className="text-xs text-muted-foreground">
                    Original: {clienteEncontrado.telefone}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="novo-telefone">Novo Telefone</Label>
                <Input
                  id="novo-telefone"
                  value={novoTelefone}
                  onChange={(e) => setNovoTelefone(e.target.value)}
                  placeholder="Digite o novo telefone"
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          {clienteEncontrado && (
            <Button 
              onClick={salvarSubstituicao} 
              disabled={isSaving || !novoTelefone.trim()}
            >
              {isSaving ? "Salvando..." : "Salvar Substituição"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}