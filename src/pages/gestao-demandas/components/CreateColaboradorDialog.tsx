import { useState } from "react";
import { Plus, Upload } from "lucide-react";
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
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface CreateColaboradorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onColaboradorCreated: () => void;
}

export function CreateColaboradorDialog({
  open,
  onOpenChange,
  onColaboradorCreated,
}: CreateColaboradorDialogProps) {
  const [nome, setNome] = useState("");
  const [cargo, setCargo] = useState("");
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Arquivo muito grande",
          description: "O tamanho máximo é 5MB.",
          variant: "destructive",
        });
        return;
      }
      
      setFotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!nome || !cargo) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha nome e cargo.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    let fotoUrl = null;

    try {
      // Upload da foto se houver
      if (fotoFile) {
        setUploading(true);
        const fileExt = fotoFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('colaboradores-fotos')
          .upload(filePath, fotoFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('colaboradores-fotos')
          .getPublicUrl(filePath);

        fotoUrl = publicUrl;
        setUploading(false);
      }

      // Inserir colaborador
      const { error } = await (supabase as any)
        .from('colaboradores_demandas')
        .insert({
          nome,
          cargo,
          foto_url: fotoUrl,
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Colaborador criado com sucesso!",
      });

      setNome("");
      setCargo("");
      setFotoFile(null);
      setFotoPreview("");
      onColaboradorCreated();
    } catch (error) {
      console.error('Erro ao criar colaborador:', error);
      toast({
        title: "Erro",
        description: "Não foi possível criar o colaborador.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Colaborador
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo Colaborador</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome *</Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome completo"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cargo">Cargo *</Label>
            <Input
              id="cargo"
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              placeholder="Ex: Analista de Cobrança"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="foto">Foto (opcional)</Label>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Input
                  id="foto"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={uploading}
                />
              </div>
              {fotoPreview && (
                <div className="w-16 h-16 rounded-full overflow-hidden bg-muted">
                  <img
                    src={fotoPreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Tamanho máximo: 5MB. Formatos: JPG, PNG, WEBP
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving || uploading}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving || uploading}>
            {uploading ? "Fazendo upload..." : saving ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
