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
  const [telefonesEncontrados, setTelefonesEncontrados] = useState<string[]>([]);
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

  const consultarLemit = async () => {
    if (!clienteEncontrado) {
      toast({
        title: "Nenhum cliente selecionado",
        description: "Busque um cliente primeiro.",
        variant: "destructive",
      });
      return;
    }

    // Buscar API Key do localStorage
    const apiKey = localStorage.getItem('lemit_api_key');
    if (!apiKey) {
      toast({
        title: "API Key não configurada",
        description: "Configure a API Key da Lemit na aba de Higienização primeiro.",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);

    try {
      // Consultar API Lemit
      const response = await fetch('https://hjyerupixetyaozffjsi.supabase.co/functions/v1/lemit-consultation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqeWVydXBpeGV0eWFvemZmanNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzNjU1MjUsImV4cCI6MjA2Nzk0MTUyNX0.qb075v2LrRxsjCRb42tIHU8L91ipotyqAH_KSfErJ58`
        },
        body: JSON.stringify({
          cpfCnpj: clienteEncontrado.cpf_cnpj,
          apiKey: apiKey
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro na consulta');
      }

      if (result.success && result.data) {
        const apiData = result.data.pessoa || result.data.empresa || result.data;
        
        // Extrair telefones da resposta da API
        let telefones: string[] = [];
        
        if (apiData.celulares) {
          telefones = apiData.celulares.map((cel: any) => `(${cel.ddd}) ${cel.numero}`);
        } else if (apiData.telefones) {
          telefones = apiData.telefones.map((tel: any) => tel.numero || tel.telefone);
        }

        setTelefonesEncontrados(telefones);

        toast({
          title: "Consulta realizada!",
          description: `Encontrados ${telefones.length} telefones na Lemit.`,
        });
      } else {
        toast({
          title: "Dados não encontrados",
          description: "Nenhum telefone encontrado na API Lemit.",
          variant: "destructive",
        });
      }

    } catch (error) {
      console.error('Erro na consulta:', error);
      toast({
        title: "Erro na consulta",
        description: "Ocorreu um erro ao consultar a API Lemit.",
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

    // Verificar se o novo telefone é diferente do anterior
    if (novoTelefone.trim() === clienteEncontrado.telefone) {
      toast({
        title: "Aviso",
        description: "O novo telefone é igual ao atual. Nenhuma alteração foi feita.",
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
          tipo: 'móvel',
          observacao: 'Pesquisa sistema de cobrança',
          status: 'ativo',
          whatsapp: 1,
          autorizado: 1
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Telefone substituído com sucesso",
      });

      // Atualizar a listagem removendo o cliente com telefone original
      if (window.location.pathname.includes('disparo')) {
        // Forçar refresh da página de disparo
        window.location.reload();
      }

      // Reset form
      setSearchTerm("");
      setNovoTelefone("");
      setClienteEncontrado(null);
      setTelefonesEncontrados([]);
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
      <DialogContent className="sm:max-w-lg">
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

              <div className="mt-4">
                <Button 
                  onClick={consultarLemit}
                  disabled={isSearching}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isSearching ? "Consultando..." : "Consultar na Lemit"}
                </Button>
              </div>

              {/* Telefones encontrados na Lemit */}
              {telefonesEncontrados.length > 0 && (
                <div className="mt-4">
                  <Label className="text-sm font-medium">Telefones encontrados na Lemit:</Label>
                  <div className="space-y-2 mt-2">
                    {telefonesEncontrados.map((telefone, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-muted/30"
                        onClick={() => setNovoTelefone(telefone)}
                      >
                        <span className="text-sm">{telefone}</span>
                        <Button size="sm" variant="outline">
                          Selecionar
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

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