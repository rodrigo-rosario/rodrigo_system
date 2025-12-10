import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { MaterialApoioSection } from "./MaterialApoioSection";
import { BackupSection } from "./BackupSection";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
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
import { CreateDemandaDialog } from "./CreateDemandaDialog";

interface Demanda {
  id: string;
  nome: string;
  frequencia: string;
  criticidade: string;
  ultima_atualizacao: string;
  descricao: string | null;
  categoria: string | null;
  status: string;
}

interface DemandaCardProps {
  demanda: Demanda;
  colaboradorId: string;
  onUpdate: () => void;
}

const getCriticidadeColor = (criticidade: string) => {
  switch (criticidade) {
    case "Alta":
      return "bg-destructive text-destructive-foreground";
    case "Média":
      return "bg-orange-500 text-white";
    case "Baixa":
      return "bg-green-500 text-white";
    default:
      return "bg-muted text-muted-foreground";
  }
};

export function DemandaCard({ demanda, colaboradorId, onUpdate }: DemandaCardProps) {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const { error } = await (supabase as any)
        .from('demandas_cobranca')
        .delete()
        .eq('id', demanda.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Demanda excluída com sucesso!",
      });

      setDeleteDialogOpen(false);
      onUpdate();
    } catch (error) {
      console.error('Erro ao excluir demanda:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a demanda.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-2xl mb-2">{demanda.nome}</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">{demanda.frequencia}</Badge>
                <Badge className={getCriticidadeColor(demanda.criticidade)}>
                  {demanda.criticidade}
                </Badge>
                {demanda.categoria && (
                  <Badge variant="secondary">{demanda.categoria}</Badge>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mr-2">
                <Calendar className="h-4 w-4" />
                {format(new Date(demanda.ultima_atualizacao), "dd/MM/yyyy")}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setEditDialogOpen(true)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {demanda.descricao && (
            <p className="text-muted-foreground mt-4">{demanda.descricao}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          <MaterialApoioSection demandaId={demanda.id} onUpdate={onUpdate} />
          <BackupSection demandaId={demanda.id} colaboradorId={colaboradorId} onUpdate={onUpdate} />
        </CardContent>
      </Card>

      {/* Dialog de edição */}
      <CreateDemandaDialog
        colaboradorId={colaboradorId}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onDemandaCreated={onUpdate}
        editingDemanda={demanda}
      />

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a demanda "{demanda.nome}"? Esta ação não pode ser desfeita e todos os materiais de apoio e backups relacionados serão excluídos também.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
