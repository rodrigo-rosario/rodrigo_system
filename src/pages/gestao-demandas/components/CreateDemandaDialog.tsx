import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface CreateDemandaDialogProps {
  colaboradorId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDemandaCreated: () => void;
  editingDemanda?: {
    id: string;
    nome: string;
    frequencia: string;
    criticidade: string;
    descricao: string | null;
    categoria: string | null;
  };
}

export function CreateDemandaDialog({
  colaboradorId,
  open,
  onOpenChange,
  onDemandaCreated,
  editingDemanda,
}: CreateDemandaDialogProps) {
  const [nome, setNome] = useState("");
  const [frequencia, setFrequencia] = useState("");
  const [criticidade, setCriticidade] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState("");
  const [saving, setSaving] = useState(false);

  // Carregar dados da demanda ao editar ou limpar ao fechar
  useEffect(() => {
    if (editingDemanda && open) {
      setNome(editingDemanda.nome);
      setFrequencia(editingDemanda.frequencia);
      setCriticidade(editingDemanda.criticidade);
      setDescricao(editingDemanda.descricao || "");
      setCategoria(editingDemanda.categoria || "");
    } else if (!open) {
      // Limpar campos ao fechar
      setNome("");
      setFrequencia("");
      setCriticidade("");
      setDescricao("");
      setCategoria("");
    }
  }, [editingDemanda, open]);

  const handleSave = async () => {
    if (!nome || !frequencia || !criticidade) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const demandaData = {
        colaborador_id: colaboradorId,
        nome,
        frequencia,
        criticidade,
        descricao: descricao || null,
        categoria: categoria || null,
        status: 'Ativa',
      };

      if (editingDemanda) {
        // Atualizar demanda existente
        const { error } = await (supabase as any)
          .from('demandas_cobranca')
          .update(demandaData)
          .eq('id', editingDemanda.id);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Demanda atualizada com sucesso!",
        });
      } else {
        // Criar nova demanda
        const { error } = await (supabase as any)
          .from('demandas_cobranca')
          .insert(demandaData);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Demanda criada com sucesso!",
        });
      }

      setNome("");
      setFrequencia("");
      setCriticidade("");
      setDescricao("");
      setCategoria("");
      onDemandaCreated();
    } catch (error) {
      console.error('Erro ao salvar demanda:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar a demanda.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Nova Demanda
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editingDemanda ? "Editar Demanda" : "Nova Demanda"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome da Demanda *</Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Relatório Diário de Cobrança"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="frequencia">Frequência *</Label>
              <Select value={frequencia} onValueChange={setFrequencia}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Diária">Diária</SelectItem>
                  <SelectItem value="Semanal">Semanal</SelectItem>
                  <SelectItem value="Mensal">Mensal</SelectItem>
                  <SelectItem value="Sob demanda">Sob demanda</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="criticidade">Criticidade *</Label>
              <Select value={criticidade} onValueChange={setCriticidade}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Alta">Alta</SelectItem>
                  <SelectItem value="Média">Média</SelectItem>
                  <SelectItem value="Baixa">Baixa</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="categoria">Categoria</Label>
            <Select value={categoria} onValueChange={setCategoria}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Treinamento">Treinamento</SelectItem>
                <SelectItem value="Processos">Processos</SelectItem>
                <SelectItem value="Comunicação">Comunicação</SelectItem>
                <SelectItem value="Documentação">Documentação</SelectItem>
                <SelectItem value="Outros">Outros</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição</Label>
            <Textarea
              id="descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva a demanda..."
              rows={4}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Salvando..." : editingDemanda ? "Atualizar" : "Salvar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
