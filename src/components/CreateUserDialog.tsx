import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { UserPlus, Upload } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface CreateUserDialogProps {
  onUserCreated: () => void;
}

export function CreateUserDialog({ onUserCreated }: CreateUserDialogProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    userType: "external", // external or cayena
    maioresValoresAccess: false
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadAvatar = async (userId: string): Promise<string | null> => {
    if (!avatarFile) return null;

    const fileExt = avatarFile.name.split('.').pop();
    const fileName = `${userId}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, avatarFile, { upsert: true });

    if (uploadError) {
      console.error('Erro ao fazer upload da foto:', uploadError);
      return null;
    }

    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      // 1. Criar usuário no Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: formData.email,
        password: formData.password,
        user_metadata: {
          full_name: formData.fullName
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("Usuário não foi criado");

      const newUserId = authData.user.id;

      // 2. Upload da foto se fornecida
      let avatarUrl = null;
      if (avatarFile) {
        avatarUrl = await uploadAvatar(newUserId);
      }

      // 3. Atualizar perfil com foto se feito upload
      if (avatarUrl) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ avatar_url: avatarUrl })
          .eq('user_id', newUserId);

        if (profileError) {
          console.error('Erro ao atualizar perfil com foto:', profileError);
        }
      }

      // 4. Garantir role 'user' básica (mesmo com triggers, dupla verificação)
      const { error: basicRoleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: newUserId,
          role: 'user',
          assigned_by: user.id
        });

      if (basicRoleError && basicRoleError.code !== '23505') {
        console.warn('Role user pode já existir (trigger automático):', basicRoleError);
      }

      // 5. Atribuir role cayena se necessário
      if (formData.userType === 'cayena') {
        const { error: cayenaRoleError } = await supabase
          .from('user_roles')
          .insert({
            user_id: newUserId,
            role: 'cayena_user',
            assigned_by: user.id
          });

        if (cayenaRoleError && cayenaRoleError.code !== '23505') {
          console.error('Erro ao atribuir role cayena:', cayenaRoleError);
        }
      }

      // 5. Atribuir permissão de maiores valores se selecionada
      if (formData.maioresValoresAccess) {
        const { error: permissionError } = await supabase
          .from('user_permissions')
          .insert({
            user_id: newUserId,
            permission: 'maiores_valores_acesso',
            granted_by: user.id
          });

        if (permissionError && permissionError.code !== '23505') {
          console.error('Erro ao atribuir permissão:', permissionError);
        }
      }

      toast({
        title: "Usuário criado com sucesso",
        description: `${formData.fullName} foi adicionado ao sistema`
      });

      // Reset form
      setFormData({
        fullName: "",
        email: "",
        password: "",
        userType: "external",
        maioresValoresAccess: false
      });
      setAvatarFile(null);
      setAvatarPreview("");
      setOpen(false);
      onUserCreated();

    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      toast({
        title: "Erro ao criar usuário",
        description: "Não foi possível criar o usuário. Verifique os dados e tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90">
          <UserPlus className="h-4 w-4 mr-2" />
          Criar Usuário
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Criar Novo Usuário</DialogTitle>
          <DialogDescription>
            Preencha os dados para criar um novo usuário no sistema
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Foto */}
          <div className="space-y-2">
            <Label htmlFor="avatar">Foto do Perfil</Label>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={avatarPreview} />
                <AvatarFallback>
                  {formData.fullName.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById('avatar-upload')?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Selecionar Foto
                </Button>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Nome */}
          <div className="space-y-2">
            <Label htmlFor="fullName">Nome Completo</Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              required
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          {/* Senha */}
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              minLength={6}
            />
          </div>

          {/* Tipo de Usuário */}
          <div className="space-y-2">
            <Label htmlFor="userType">Tipo de Usuário</Label>
            <Select
              value={formData.userType}
              onValueChange={(value) => setFormData({ ...formData, userType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="external">Usuário Externo</SelectItem>
                <SelectItem value="cayena">Usuário Cayena</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Acesso aos Maiores Valores */}
          <div className="flex items-center justify-between">
            <Label htmlFor="maioresValoresAccess">Acesso aos Maiores Valores</Label>
            <Switch
              id="maioresValoresAccess"
              checked={formData.maioresValoresAccess}
              onCheckedChange={(checked) => setFormData({ ...formData, maioresValoresAccess: checked })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Criando..." : "Criar Usuário"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}