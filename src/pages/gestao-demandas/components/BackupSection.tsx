import { useState, useEffect } from "react";
import { Plus, Calendar, User, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Backup {
  id: string;
  backup_colaborador_id: string;
  data_inicio: string;
  data_fim: string;
  colaborador: {
    nome: string;
    cargo: string;
    foto_url: string | null;
  };
}

interface Colaborador {
  id: string;
  nome: string;
  cargo: string;
}

interface BackupSectionProps {
  demandaId: string;
  colaboradorId: string;
  onUpdate: () => void;
}

export function BackupSection({ demandaId, colaboradorId, onUpdate }: BackupSectionProps) {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [backupToDelete, setBackupToDelete] = useState<string | null>(null);
  const [backupColaboradorId, setBackupColaboradorId] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadBackups();
    loadColaboradores();
  }, [demandaId]);

  const loadBackups = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('demandas_backup')
        .select(`
          *,
          colaborador:backup_colaborador_id (
            nome,
            cargo,
            foto_url
          )
        `)
        .eq('demanda_id', demandaId)
        .order('data_inicio', { ascending: false });

      if (error) throw error;
      setBackups(data || []);
    } catch (error) {
      console.error('Erro ao carregar backups:', error);
    }
  };

  const loadColaboradores = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('colaboradores_demandas')
        .select('id, nome, cargo')
        .neq('id', colaboradorId)
        .order('nome');

      if (error) throw error;
      setColaboradores(data || []);
    } catch (error) {
      console.error('Erro ao carregar colaboradores:', error);
    }
  };

  const handleSave = async () => {
    if (!backupColaboradorId || !dataInicio || !dataFim) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos.",
        variant: "destructive",
      });
      return;
    }

    if (new Date(dataFim) < new Date(dataInicio)) {
      toast({
        title: "Datas inválidas",
        description: "A data de término deve ser posterior à data de início.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const { error } = await (supabase as any)
        .from('demandas_backup')
        .insert({
          demanda_id: demandaId,
          backup_colaborador_id: backupColaboradorId,
          data_inicio: dataInicio,
          data_fim: dataFim,
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Backup atribuído com sucesso!",
      });

      setBackupColaboradorId("");
      setDataInicio("");
      setDataFim("");
      setDialogOpen(false);
      loadBackups();
      onUpdate();
    } catch (error) {
      console.error('Erro ao adicionar backup:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o backup.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (backupId: string) => {
    setBackupToDelete(backupId);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!backupToDelete) return;

    try {
      const { error } = await (supabase as any)
        .from('demandas_backup')
        .delete()
        .eq('id', backupToDelete);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Backup excluído com sucesso!",
      });

      loadBackups();
      onUpdate();
    } catch (error) {
      console.error('Erro ao excluir backup:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o backup.",
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setBackupToDelete(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Backup da Demanda</h3>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Atribuir Backup
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Atribuir Backup</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Colaborador Backup *</Label>
                <Select value={backupColaboradorId} onValueChange={setBackupColaboradorId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um colaborador..." />
                  </SelectTrigger>
                  <SelectContent>
                    {colaboradores.map((col) => (
                      <SelectItem key={col.id} value={col.id}>
                        {col.nome} - {col.cargo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data de Início *</Label>
                  <Input
                    type="date"
                    value={dataInicio}
                    onChange={(e) => setDataInicio(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Data de Término *</Label>
                  <Input
                    type="date"
                    value={dataFim}
                    onChange={(e) => setDataFim(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {backups.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum backup atribuído.</p>
      ) : (
        <div className="space-y-3">
          {backups.map((backup) => (
            <Card key={backup.id} className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-muted flex items-center justify-center flex-shrink-0">
                  {backup.colaborador?.foto_url ? (
                    <img
                      src={backup.colaborador.foto_url}
                      alt={backup.colaborador?.nome}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{backup.colaborador?.nome}</p>
                  <p className="text-sm text-muted-foreground">{backup.colaborador?.cargo}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {format(new Date(backup.data_inicio), "dd/MM/yy")} -{" "}
                    {format(new Date(backup.data_fim), "dd/MM/yy")}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteClick(backup.id)}
                  className="h-8 w-8 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir backup?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este backup? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
