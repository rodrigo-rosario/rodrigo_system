import { useState, useEffect } from "react";
import { Plus, FileText, Link as LinkIcon, Image, Video, Film, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { RichTextEditor } from "./RichTextEditor";
import { ScrollArea } from "@/components/ui/scroll-area";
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

interface Material {
  id: string;
  tipo: string;
  titulo: string | null;
  conteudo_url: string | null;
  conteudo_texto: string | null;
  observacoes: string | null;
}

interface MaterialApoioSectionProps {
  demandaId: string;
  onUpdate: () => void;
}

const getTipoIcon = (tipo: string) => {
  switch (tipo) {
    case "Vídeo":
      return Video;
    case "GIF":
      return Film;
    case "Foto":
      return Image;
    case "Texto":
      return FileText;
    case "Link":
      return LinkIcon;
    default:
      return FileText;
  }
};

export function MaterialApoioSection({ demandaId, onUpdate }: MaterialApoioSectionProps) {
  const [materiais, setMateriais] = useState<Material[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [materialToDelete, setMaterialToDelete] = useState<string | null>(null);
  const [tipo, setTipo] = useState("Documento");
  const [titulo, setTitulo] = useState("");
  const [conteudoUrl, setConteudoUrl] = useState("");
  const [conteudoTexto, setConteudoTexto] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadMateriais();
  }, [demandaId]);

  const loadMateriais = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('material_apoio')
        .select('*')
        .eq('demanda_id', demandaId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMateriais((data as any) || []);
    } catch (error) {
      console.error('Erro ao carregar materiais:', error);
    }
  };

  const handleOpenDialog = (material?: Material) => {
    if (material) {
      setEditingMaterial(material);
      setTipo(material.tipo);
      setTitulo(material.titulo || "");
      setConteudoUrl(material.conteudo_url || "");
      setConteudoTexto(material.conteudo_texto || "");
      setObservacoes(material.observacoes || "");
    } else {
      setEditingMaterial(null);
      setTipo("Documento");
      setTitulo("");
      setConteudoUrl("");
      setConteudoTexto("");
      setObservacoes("");
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingMaterial(null);
    setTipo("Documento");
    setTitulo("");
    setConteudoUrl("");
    setConteudoTexto("");
    setObservacoes("");
  };

  const handleSave = async () => {
    if (!titulo.trim()) {
      toast({
        title: "Título obrigatório",
        description: "Por favor, forneça um título para o material.",
        variant: "destructive",
      });
      return;
    }

    if (tipo === "Vídeo" && !conteudoUrl.trim()) {
      toast({
        title: "URL obrigatória",
        description: "Por favor, forneça a URL do vídeo.",
        variant: "destructive",
      });
      return;
    }

    if (tipo === "Documento" && !conteudoTexto.trim()) {
      toast({
        title: "Conteúdo obrigatório",
        description: "Por favor, escreva o conteúdo do documento.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const materialData = {
        demanda_id: demandaId,
        tipo,
        titulo: titulo.trim(),
        conteudo_url: conteudoUrl.trim() || null,
        conteudo_texto: conteudoTexto || null,
        observacoes: observacoes.trim() || null,
      };

      if (editingMaterial) {
        // Atualizar material existente
        const { error } = await (supabase as any)
          .from('material_apoio')
          .update(materialData)
          .eq('id', editingMaterial.id);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Material atualizado com sucesso!",
        });
      } else {
        // Criar novo material
        const { error } = await (supabase as any)
          .from('material_apoio')
          .insert(materialData);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Material adicionado com sucesso!",
        });
      }

      handleCloseDialog();
      loadMateriais();
      onUpdate();
    } catch (error) {
      console.error('Erro ao salvar material:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o material.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!materialToDelete) return;

    try {
      const { error } = await (supabase as any)
        .from('material_apoio')
        .delete()
        .eq('id', materialToDelete);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Material excluído com sucesso!",
      });

      setDeleteDialogOpen(false);
      setMaterialToDelete(null);
      loadMateriais();
      onUpdate();
    } catch (error) {
      console.error('Erro ao excluir material:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o material.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Material de Apoio</h3>
        <Dialog open={dialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Material
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-5xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{editingMaterial ? "Editar Material de Apoio" : "Novo Material de Apoio"}</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[calc(90vh-8rem)] pr-4">
              <div className="space-y-6 py-4">
                {/* Tipo de Material */}
                <div className="space-y-2">
                  <Label>Tipo de Material *</Label>
                  <Select value={tipo} onValueChange={setTipo}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Documento">Documento (com editor)</SelectItem>
                      <SelectItem value="Vídeo">Vídeo (por link)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Título - Sempre obrigatório */}
                <div className="space-y-2">
                  <Label>Título *</Label>
                  <Input
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Digite o título do material..."
                    className="text-lg font-semibold"
                  />
                </div>

                {/* Conteúdo baseado no tipo */}
                {tipo === "Documento" && (
                  <div className="space-y-2">
                    <Label>Conteúdo do Documento *</Label>
                    <p className="text-sm text-muted-foreground mb-2">
                      Use a barra de ferramentas para formatar o texto, inserir imagens e GIFs
                    </p>
                    <RichTextEditor
                      value={conteudoTexto}
                      onChange={setConteudoTexto}
                      placeholder="Comece a escrever seu documento aqui..."
                    />
                  </div>
                )}

                {tipo === "Vídeo" && (
                  <div className="space-y-2">
                    <Label>URL do Vídeo *</Label>
                    <Input
                      value={conteudoUrl}
                      onChange={(e) => setConteudoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                    />
                    <p className="text-sm text-muted-foreground">
                      Cole o link do YouTube, Vimeo ou outro serviço de vídeo
                    </p>
                  </div>
                )}

                {/* Observações */}
                <div className="space-y-2">
                  <Label>Observações (opcional)</Label>
                  <Textarea
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    placeholder="Adicione observações ou notas sobre este material..."
                    rows={3}
                  />
                </div>
              </div>
            </ScrollArea>
            
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={handleCloseDialog} disabled={saving}>
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Salvando..." : editingMaterial ? "Atualizar Material" : "Salvar Material"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {materiais.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum material anexado.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {materiais.map((material) => {
            const Icon = getTipoIcon(material.tipo);
            return (
              <Card key={material.id} className="p-4 hover:shadow-md transition-shadow group relative">
                <div className="flex items-start gap-3">
                  <Icon className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm mb-1">{material.titulo || material.tipo}</p>
                    <p className="text-xs text-muted-foreground mb-2">{material.tipo}</p>
                    {material.conteudo_url && (
                      <a
                        href={material.conteudo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline truncate block mb-1"
                      >
                        Ver link
                      </a>
                    )}
                    {material.conteudo_texto && (
                      <div 
                        className="text-xs text-muted-foreground mt-1 line-clamp-3 prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: material.conteudo_texto }}
                      />
                    )}
                    {material.observacoes && (
                      <p className="text-xs text-muted-foreground mt-2 italic">
                        {material.observacoes}
                      </p>
                    )}
                  </div>
                </div>
                
                {/* Botões de ação */}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 bg-background/80 hover:bg-background"
                    onClick={() => handleOpenDialog(material)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 bg-background/80 hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => {
                      setMaterialToDelete(material.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este material? Esta ação não pode ser desfeita.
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
