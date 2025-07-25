import { useState, useMemo, useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Edit, Phone, User, Building, Search, CheckCircle, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useData } from "@/contexts/DataContext";
import { MessageSent } from "@/types/data";
import { supabase } from "@/integrations/supabase/client";

interface BlockedContact {
  telefone: string;
  vendedor: string;
  coordenador: string;
  supervisor: string;
}

interface ClienteComDisparo extends MessageSent {}

interface TelefoneEncontrado {
  numero: string;
  tipo: string;
  whatsapp: boolean;
  ranking?: number;
}

interface AlterarTelefoneContentProps {
  client: ClienteComDisparo;
  onClose: () => void;
}

function AlterarTelefoneContent({ client, onClose }: AlterarTelefoneContentProps) {
  const [newPhone, setNewPhone] = useState(client.telefone || '');
  const [telefonesEncontrados, setTelefonesEncontrados] = useState<TelefoneEncontrado[]>([]);
  const [isConsulting, setIsConsulting] = useState(false);
  const [isWhatsApp, setIsWhatsApp] = useState(true);
  const { toast } = useToast();
  const { updateClientData } = useData();

  const consultarLemit = async () => {
    setIsConsulting(true);
    try {
      // Consultar API Lemit
      const response = await fetch('https://hjyerupixetyaozffjsi.supabase.co/functions/v1/lemit-consultation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqeWVydXBpeGV0eWFvemZmanNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzNjU1MjUsImV4cCI6MjA2Nzk0MTUyNX0.qb075v2LrRxsjCRb42tIHU8L91ipotyqAH_KSfErJ58`
        },
        body: JSON.stringify({
          cpfCnpj: client.cpfCnpjDisparo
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
      setIsConsulting(false);
    }
  };

  const handleSavePhone = async () => {
    if (!newPhone.trim()) {
      toast({
        title: "Erro",
        description: "Informe um telefone válido",
        variant: "destructive"
      });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      // Salvar na tabela de telefones substituídos
      const { error } = await supabase
        .from('telefones_substituidos')
        .upsert({
          cpf_cnpj: client.cpfCnpjDisparo,
          telefone_original: client.telefone,
          telefone_substituido: newPhone.trim(),
          usuario_id: user?.id,
          tipo: 'móvel',
          observacao: 'Substituição via modal de disparo',
          status: 'ativo',
          whatsapp: isWhatsApp ? 1 : 0,
          autorizado: 1
        });

      if (error) throw error;

      // Atualizar o telefone do cliente no estado local
      const updatedClient = { ...client, telefone: newPhone.trim() };
      updateClientData(client, updatedClient);

      toast({
        title: "Telefone alterado",
        description: `Telefone substituído com sucesso. Cliente removido da lista de bloqueados.`
      });

      // Refresh da página se estivermos no disparo
      if (window.location.pathname.includes('disparo')) {
        window.location.reload();
      }

      onClose();
    } catch (error) {
      console.error('Erro ao salvar telefone:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar o telefone",
        variant: "destructive"
      });
    }
  };

  const formatPhone = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  return (
    <div className="space-y-4">
      {/* Informações do Cliente */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Cliente Selecionado</CardTitle>
          <CardDescription>
            {client.cliente} - {client.cpfCnpjDisparo}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="w-4 h-4" />
            <span>Telefone atual: {formatPhone(client.telefone || '')}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            <span>Dias de atraso: <span className="font-medium text-orange-600">{client.atraso} dias</span></span>
          </div>
          <Badge variant="destructive" className="text-xs mt-2">
            Telefone atual na block list
          </Badge>
        </CardContent>
      </Card>

      {/* Consulta Lemit */}
      <div className="space-y-3">
        <Button 
          onClick={consultarLemit}
          disabled={isConsulting}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Search className="w-4 h-4 mr-2" />
          {isConsulting ? "Consultando..." : "Consultar Telefones na Lemit"}
        </Button>

        {/* Telefones encontrados na Lemit */}
        {telefonesEncontrados.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Telefones Encontrados na Lemit</CardTitle>
              <CardDescription>
                Clique em um telefone para substituir o atual
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {telefonesEncontrados.map((telefone, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => {
                      setNewPhone(telefone.numero);
                      setIsWhatsApp(telefone.whatsapp);
                    }}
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
        )}
      </div>

      {/* Novo Telefone */}
      <div className="space-y-2">
        <Label htmlFor="new-phone">Novo Telefone</Label>
        <Input
          id="new-phone"
          placeholder="(11) 99999-9999"
          value={newPhone}
          onChange={(e) => setNewPhone(e.target.value)}
          className="font-mono"
        />
        
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is-whatsapp"
            checked={isWhatsApp}
            onChange={(e) => setIsWhatsApp(e.target.checked)}
            className="rounded"
          />
          <Label htmlFor="is-whatsapp" className="text-sm">
            É WhatsApp
          </Label>
        </div>
      </div>

      {/* Botões */}
      <div className="flex gap-2">
        <Button onClick={handleSavePhone} className="flex-1">
          Salvar Alteração
        </Button>
        <Button 
          variant="outline" 
          onClick={onClose}
          className="flex-1"
        >
          Cancelar
        </Button>
      </div>
    </div>
  );
}

export default function BlockListAlert() {
  const { toast } = useToast();
  const { messagesSent } = useData();
  const [editingClient, setEditingClient] = useState<ClienteComDisparo | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [blockListManual, setBlockListManual] = useState<string[]>([]);
  const [isConsultingLemit, setIsConsultingLemit] = useState<string | null>(null);

  // Carregar block list manual do banco
  useEffect(() => {
    const fetchBlockListManual = async () => {
      try {
        const { data, error } = await supabase
          .from('blocklist_manual')
          .select('telefone');
        
        if (error) throw error;
        
        setBlockListManual(data?.map(item => item.telefone) || []);
      } catch (error) {
        console.error('Erro ao carregar block list manual:', error);
      }
    };

    fetchBlockListManual();
  }, []);

  // Carregar block list do localStorage
  const blockedContacts: BlockedContact[] = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('blockedContacts') || '[]');
    } catch {
      return [];
    }
  }, []);

  // Normalizar telefone para comparação
  const normalizePhone = (phone: string): string => {
    return phone.replace(/\D/g, '');
  };

  // Verificar quais clientes estão na block list
  const clientsInBlockList = useMemo(() => {
    const allBlockedPhones = new Set([
      ...blockedContacts.map(contact => normalizePhone(contact.telefone)),
      ...blockListManual.map(telefone => normalizePhone(telefone))
    ]);

    if (allBlockedPhones.size === 0) return [];

    return messagesSent.filter(client => {
      const clientPhone = normalizePhone(client.telefone || '');
      return clientPhone && allBlockedPhones.has(clientPhone);
    });
  }, [messagesSent, blockedContacts, blockListManual]);

  const handleEditPhone = (client: ClienteComDisparo) => {
    setEditingClient(client);
    setIsDialogOpen(true);
  };

  const formatPhone = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  const totalBlockedPhones = blockedContacts.length + blockListManual.length;

  if (totalBlockedPhones === 0) {
    return null;
  }

  if (clientsInBlockList.length === 0) {
    return (
      <Alert className="border-green-200 bg-green-50 dark:bg-green-950/30">
        <AlertTriangle className="h-4 w-4 text-green-600" />
        <AlertTitle className="text-green-700 dark:text-green-400">
          Block List Verificada
        </AlertTitle>
        <AlertDescription className="text-green-600 dark:text-green-300">
          Nenhum cliente na lista de disparo está na block list ({totalBlockedPhones} telefones bloqueados - {blockedContacts.length} locais + {blockListManual.length} manuais).
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <Alert className="border-red-200 bg-red-50 dark:bg-red-950/30">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertTitle className="text-red-700 dark:text-red-400">
          Clientes na Block List Detectados
        </AlertTitle>
        <AlertDescription className="text-red-600 dark:text-red-300 space-y-3">
          <p>
            <strong>{clientsInBlockList.length}</strong> cliente(s) na lista de disparo 
            estão na block list e serão excluídos automaticamente.
          </p>
          
          <div className="space-y-2">
            <p className="font-medium">Clientes afetados:</p>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {clientsInBlockList.slice(0, 5).map((client, index) => (
                <div key={index} className="flex items-center justify-between text-sm bg-white/50 dark:bg-black/20 p-2 rounded">
                  <div className="flex items-center gap-2">
                    <User className="h-3 w-3" />
                    <span className="font-mono text-xs">{formatPhone(client.telefone || '')}</span>
                    <span>{client.cliente}</span>
                  </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 px-2 text-xs"
                      onClick={() => handleEditPhone(client)}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Trocar
                    </Button>
                </div>
              ))}
              {clientsInBlockList.length > 5 && (
                <p className="text-xs opacity-75">
                  ... e mais {clientsInBlockList.length - 5} cliente(s)
                </p>
              )}
            </div>
          </div>
        </AlertDescription>
      </Alert>

      {/* Dialog para editar telefone */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Alterar Telefone de Disparo
            </DialogTitle>
          </DialogHeader>
          
          {editingClient && (
            <AlterarTelefoneContent 
              client={editingClient}
              onClose={() => setIsDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}