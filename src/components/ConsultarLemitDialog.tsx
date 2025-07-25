import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Phone, CheckCircle, AlertTriangle, Search, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { formatCpfCnpj } from "@/lib/utils";

interface ConsultarLemitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface TelefoneEncontrado {
  numero: string;
  tipo: string;
  whatsapp: boolean;
  ranking?: number;
}

interface ClienteEncontrado {
  cpfCnpj: string;
  nome: string;
  telefoneAtual: string;
  telefones: TelefoneEncontrado[];
}

export function ConsultarLemitDialog({ open, onOpenChange }: ConsultarLemitDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [clienteEncontrado, setClienteEncontrado] = useState<ClienteEncontrado | null>(null);
  const { toast } = useToast();

  const buscarCliente = async () => {
    if (!searchTerm.trim()) {
      toast({
        title: "CPF/CNPJ necessário",
        description: "Digite um CPF ou CNPJ para pesquisar.",
        variant: "destructive",
      });
      return;
    }

    // A API key está configurada no Supabase secrets

    setIsLoading(true);

    try {
      // Primeiro buscar dados locais para obter telefone atual
      const normalizedInput = searchTerm.replace(/\D/g, '');
      
      const { data: localData } = await supabase
        .from('imported_data_records')
        .select('*')
        .eq('cpf_cnpj_disparo', normalizedInput)
        .limit(1)
        .single();

      if (!localData) {
        toast({
          title: "Cliente não encontrado",
          description: "CPF/CNPJ não encontrado na base de dados.",
          variant: "destructive",
        });
        return;
      }

      // Consultar API Lemit
      const response = await fetch('https://hjyerupixetyaozffjsi.supabase.co/functions/v1/lemit-consultation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqeWVydXBpeGV0eWFvemZmanNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzNjU1MjUsImV4cCI6MjA2Nzk0MTUyNX0.qb075v2LrRxsjCRb42tIHU8L91ipotyqAH_KSfErJ58`
        },
        body: JSON.stringify({
          cpfCnpj: searchTerm
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro na consulta');
      }

      if (result.success && result.data) {
        const apiData = result.data.pessoa || result.data.empresa || result.data;
        
        // Extrair telefones da resposta da API
        let telefones: TelefoneEncontrado[] = [];
        
        if (apiData.celulares) {
          telefones = apiData.celulares.map((cel: any) => ({
            numero: `(${cel.ddd}) ${cel.numero}`,
            tipo: "Celular",
            whatsapp: Boolean(cel.whatsapp === true || cel.whatsapp === 'true' || cel.whatsapp === 'S' || cel.whatsapp === 'SIM'),
            ranking: cel.ranking || 1
          }));
        } else if (apiData.telefones) {
          telefones = apiData.telefones.map((tel: any) => ({
            numero: tel.numero || tel.telefone,
            tipo: tel.tipo || "Principal",
            whatsapp: Boolean(tel.whatsapp === true || tel.whatsapp === 'true' || tel.whatsapp === 'S' || tel.whatsapp === 'SIM'),
            ranking: tel.ranking || 1
          }));
        }

        setClienteEncontrado({
          cpfCnpj: searchTerm,
          nome: localData.cliente,
          telefoneAtual: localData.telefone,
          telefones: telefones
        });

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
      setIsLoading(false);
    }
  };

  const substituirTelefone = async (novoTelefone: string, telefoneObj: TelefoneEncontrado) => {
    if (!clienteEncontrado) return;

    try {
      // Verificar se já existe substituição para este CPF/CNPJ
      const { data: existingSubstitution } = await supabase
        .from('telefones_substituidos')
        .select('*')
        .eq('cpf_cnpj', clienteEncontrado.cpfCnpj.replace(/\D/g, ''))
        .single();

      if (existingSubstitution) {
        // Atualizar substituição existente
        const { error } = await supabase
          .from('telefones_substituidos')
          .update({
            telefone_substituido: novoTelefone,
            data_troca: new Date().toISOString(),
            usuario_id: (await supabase.auth.getUser()).data.user?.id,
            whatsapp: telefoneObj.whatsapp ? 1 : 0,
            tipo: telefoneObj.tipo
          })
          .eq('cpf_cnpj', clienteEncontrado.cpfCnpj.replace(/\D/g, ''));

        if (error) throw error;
      } else {
        // Criar nova substituição
        const { error } = await supabase
          .from('telefones_substituidos')
          .insert({
            cpf_cnpj: clienteEncontrado.cpfCnpj.replace(/\D/g, ''),
            telefone_original: clienteEncontrado.telefoneAtual,
            telefone_substituido: novoTelefone,
            usuario_id: (await supabase.auth.getUser()).data.user?.id,
            whatsapp: telefoneObj.whatsapp ? 1 : 0,
            tipo: telefoneObj.tipo
          });

        if (error) throw error;
      }

      toast({
        title: "Telefone substituído!",
        description: "O telefone foi substituído com sucesso e salvo no histórico.",
      });

      // Limpar e fechar
      setClienteEncontrado(null);
      setSearchTerm("");
      onOpenChange(false);

    } catch (error) {
      console.error('Erro ao salvar substituição:', error);
      toast({
        title: "Erro ao salvar",
        description: "Ocorreu um erro ao salvar a substituição.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Consultar na Lemit
          </DialogTitle>
          <DialogDescription>
            Consulte telefones alternativos na API Lemit e substitua o telefone de disparo
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Busca */}
          <div className="space-y-2">
            <Label htmlFor="search">CPF/CNPJ do Cliente</Label>
            <div className="flex gap-2">
              <Input
                id="search"
                placeholder="Digite CPF ou CNPJ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(formatCpfCnpj(e.target.value))}
                className="flex-1"
                disabled={isLoading}
              />
              <Button 
                onClick={buscarCliente}
                disabled={isLoading || !searchTerm.trim()}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Buscar
              </Button>
            </div>
          </div>

          {/* Resultados */}
          {clienteEncontrado && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Cliente Encontrado</CardTitle>
                  <CardDescription>
                    {clienteEncontrado.nome} - {clienteEncontrado.cpfCnpj}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <span>Telefone atual: {clienteEncontrado.telefoneAtual}</span>
                  </div>
                </CardContent>
              </Card>

              {clienteEncontrado.telefones.length > 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Telefones Encontrados na Lemit</CardTitle>
                    <CardDescription>
                      Clique em um telefone para substituir o atual
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3">
                      {clienteEncontrado.telefones.map((telefone, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => substituirTelefone(telefone.numero, telefone)}
                        >
                          <div className="flex items-center gap-3">
                            <Phone className="w-4 h-4" />
                            <div>
                              <div className="font-medium">{telefone.numero}</div>
                              <div className="text-sm text-muted-foreground">{telefone.tipo}</div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {telefone.whatsapp ? (
                              <Badge variant="default" className="bg-green-100 text-green-800">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                WhatsApp
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="bg-red-100 text-red-800">
                                <X className="w-3 h-3 mr-1" />
                                Não WhatsApp
                              </Badge>
                            )}
                            {telefone.ranking && (
                              <Badge variant="outline">
                                Ranking {telefone.ranking}
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-muted-foreground">
                      <AlertTriangle className="w-12 h-12 mx-auto mb-2" />
                      <p>Nenhum telefone encontrado na API Lemit</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Rodapé */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}