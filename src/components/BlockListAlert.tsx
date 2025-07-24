import { useState, useMemo, useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Edit, Phone, User, Building } from "lucide-react";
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

export default function BlockListAlert() {
  const { toast } = useToast();
  const { messagesSent, updateClientData } = useData();
  const [editingClient, setEditingClient] = useState<ClienteComDisparo | null>(null);
  const [newPhone, setNewPhone] = useState("");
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
    setNewPhone(client.telefone || '');
    setIsDialogOpen(true);
  };

  const handleLemitConsultation = async (client: ClienteComDisparo) => {
    setIsConsultingLemit(client.cpfCnpjDisparo);
    
    try {
      const response = await supabase.functions.invoke('lemit-consultation', {
        body: {
          cpfCnpj: client.cpfCnpjDisparo
        }
      });

      if (response.error) {
        console.error('Erro detalhado da edge function:', response.error);
        throw new Error(response.error.message || 'Erro na consulta Lemit');
      }

      if (!response.data) {
        console.error('Resposta da edge function sem dados:', response);
        throw new Error('Resposta inválida da edge function');
      }

      const { data } = response.data;
      
      // Buscar telefones válidos nos dados retornados
      const telefones = [];
      if (data.telefone) telefones.push(data.telefone);
      if (data.celular) telefones.push(data.celular);
      if (data.telefones && Array.isArray(data.telefones)) {
        telefones.push(...data.telefones);
      }

      const telefonesLimpos = telefones
        .filter(tel => tel && typeof tel === 'string')
        .map(tel => tel.replace(/\D/g, ''))
        .filter(tel => tel.length >= 10);

      const telefoneAtual = normalizePhone(client.telefone || '');
      const novoTelefone = telefonesLimpos.find(tel => tel !== telefoneAtual);

      if (novoTelefone) {
        setEditingClient(client);
        setNewPhone(novoTelefone);
        setIsDialogOpen(true);
        
        toast({
          title: "Telefone encontrado na Lemit",
          description: `Novo telefone sugerido: ${formatPhone(novoTelefone)}`
        });
      } else {
        toast({
          title: "Nenhum dado novo encontrado",
          description: "Não foram encontrados telefones diferentes na consulta Lemit",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Erro na consulta Lemit:', error);
      toast({
        title: "Erro na consulta Lemit",
        description: error instanceof Error ? error.message : "Erro desconhecido",
        variant: "destructive"
      });
    } finally {
      setIsConsultingLemit(null);
    }
  };

  const handleSavePhone = async () => {
    if (!editingClient || !newPhone.trim()) {
      toast({
        title: "Erro",
        description: "Informe um telefone válido",
        variant: "destructive"
      });
      return;
    }

    try {
      // Atualizar o telefone do cliente no estado local
      const updatedClient = { ...editingClient, telefone: newPhone.trim() };
      updateClientData(editingClient, updatedClient);

      // Atualizar também no banco de dados Supabase
      const { error } = await supabase
        .from('messages_sent_records')
        .update({ telefone: newPhone.trim() })
        .eq('message_id', editingClient.id);

      if (error) {
        console.error('Erro ao atualizar telefone no banco:', error);
        toast({
          title: "Atenção",
          description: "Telefone atualizado localmente, mas pode não ter sido salvo no banco",
          variant: "default"
        });
      }

      toast({
        title: "Telefone atualizado",
        description: `Telefone alterado para ${newPhone.trim()}. Cliente removido da lista de bloqueados.`
      });

      setIsDialogOpen(false);
      setEditingClient(null);
      setNewPhone("");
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Alterar Telefone de Disparo
            </DialogTitle>
          </DialogHeader>
          
          {editingClient && (
            <div className="space-y-4">
              <div className="bg-muted/50 p-3 rounded-lg space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="font-medium">{editingClient.cliente}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  <span className="text-sm text-muted-foreground">
                    CPF/CNPJ: {editingClient.cpfCnpjDisparo}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Dias de atraso: <span className="font-medium text-orange-600">{editingClient.atraso} dias</span>
                  </span>
                </div>
                <Badge variant="destructive" className="text-xs">
                  Telefone atual na block list
                </Badge>
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-phone">Novo Telefone</Label>
                <Input
                  id="new-phone"
                  placeholder="(11) 99999-9999"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Telefone atual: {formatPhone(editingClient.telefone || '')}
                </p>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSavePhone} className="flex-1">
                  Salvar Alteração
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}