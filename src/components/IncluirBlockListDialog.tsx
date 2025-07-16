import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Shield } from "lucide-react";

interface IncluirBlockListDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IncluirBlockListDialog({ open, onOpenChange }: IncluirBlockListDialogProps) {
  const [telefone, setTelefone] = useState("");
  const [cpfCnpjOpcional, setCpfCnpjOpcional] = useState("");
  const [motivo, setMotivo] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const salvarBlockList = async () => {
    if (!telefone.trim()) {
      toast({
        title: "Erro",
        description: "O telefone é obrigatório",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      // Verificar se o telefone já está na block list
      const { data: existente } = await supabase
        .from('blocklist_manual')
        .select('id')
        .eq('telefone', telefone.trim())
        .single();

      if (existente) {
        toast({
          title: "Telefone já bloqueado",
          description: "Este telefone já está na Block List",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from('blocklist_manual')
        .insert({
          telefone: telefone.trim(),
          cpf_cnpj_opcional: cpfCnpjOpcional.trim() || null,
          motivo: motivo.trim() || null,
          usuario_id: user?.id,
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Telefone adicionado à Block List com sucesso",
      });

      // Reset form
      setTelefone("");
      setCpfCnpjOpcional("");
      setMotivo("");
      onOpenChange(false);
    } catch (error) {
      console.error('Erro ao salvar na block list:', error);
      toast({
        title: "Erro",
        description: "Erro ao adicionar telefone à Block List",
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
            <Shield className="h-5 w-5" />
            Incluir Telefone na Block List
          </DialogTitle>
          <DialogDescription>
            Adicione um telefone manualmente à Block List para impedir futuros disparos
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="telefone">Telefone *</Label>
            <Input
              id="telefone"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="Digite o telefone (ex: 11999999999)"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cpf-cnpj">CPF/CNPJ (Opcional)</Label>
            <Input
              id="cpf-cnpj"
              value={cpfCnpjOpcional}
              onChange={(e) => setCpfCnpjOpcional(e.target.value)}
              placeholder="Digite o CPF/CNPJ relacionado (opcional)"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="motivo">Motivo (Opcional)</Label>
            <Textarea
              id="motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Descreva o motivo do bloqueio..."
              rows={3}
            />
          </div>

          <div className="text-xs text-muted-foreground">
            * Campos obrigatórios
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={salvarBlockList} 
            disabled={isSaving || !telefone.trim()}
          >
            {isSaving ? "Salvando..." : "Adicionar à Block List"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}