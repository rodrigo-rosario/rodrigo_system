import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Save, Trash2, Edit } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ImageCropper } from '@/components/ImageCropper';
import { useCepLookup } from '@/hooks/useCepLookup';

interface Pessoa {
  id: string;
  nome_completo: string;
  cargo: string | null;
  data_inicio_cayena: string | null;
  data_nascimento: string | null;
  telefone_1: string | null;
  telefone_2: string | null;
  email_1: string | null;
  email_2: string | null;
  emergencia_1_nome: string | null;
  emergencia_1_parentesco: string | null;
  emergencia_1_telefone: string | null;
  emergencia_2_nome: string | null;
  emergencia_2_parentesco: string | null;
  emergencia_2_telefone: string | null;
  emergencia_3_nome: string | null;
  emergencia_3_parentesco: string | null;
  emergencia_3_telefone: string | null;
  endereco_completo: string | null;
  endereco_cep: string | null;
  endereco_rua: string | null;
  endereco_numero: string | null;
  endereco_bairro: string | null;
  endereco_cidade: string | null;
  endereco_estado: string | null;
  endereco_pais: string | null;
  endereco_complemento: string | null;
  foto_url: string | null;
  preferencias_presentes: string[] | null;
  tamanho_parte_cima: string | null;
  tamanho_parte_baixo: string | null;
  numero_calcado: string | null;
  user_id: string | null;
}

export function FichaPessoa() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [pessoa, setPessoa] = useState<Pessoa | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showImageCropper, setShowImageCropper] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const { fetchCepData, loading: cepLoading } = useCepLookup();

  const fetchPessoa = async () => {
    if (!id) return;
    
    try {
      const { data, error } = await supabase
        .from('pessoas')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      
      // Se a pessoa tem um user_id mas não tem foto, buscar foto do perfil
      let pessoaData = data;
      if (pessoaData.user_id && !pessoaData.foto_url) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('avatar_url')
          .eq('user_id', pessoaData.user_id)
          .single();
        
        if (profileData?.avatar_url) {
          pessoaData = { ...pessoaData, foto_url: profileData.avatar_url };
        }
      }
      
      setPessoa(pessoaData);
    } catch (error) {
      console.error('Erro ao buscar pessoa:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados da pessoa.",
        variant: "destructive"
      });
      navigate('/gestao-pessoas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Buscar usuário atual
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);
    };
    
    getCurrentUser();
    fetchPessoa();
  }, [id]);

  const handleSave = async () => {
    if (!pessoa || !id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('pessoas')
        .update({
          nome_completo: pessoa.nome_completo,
          cargo: pessoa.cargo,
          data_nascimento: pessoa.data_nascimento,
          data_inicio_cayena: pessoa.data_inicio_cayena,
          telefone_1: pessoa.telefone_1,
          telefone_2: pessoa.telefone_2,
          email_1: pessoa.email_1,
          email_2: pessoa.email_2,
          emergencia_1_nome: pessoa.emergencia_1_nome,
          emergencia_1_parentesco: pessoa.emergencia_1_parentesco,
          emergencia_1_telefone: pessoa.emergencia_1_telefone,
          emergencia_2_nome: pessoa.emergencia_2_nome,
          emergencia_2_parentesco: pessoa.emergencia_2_parentesco,
          emergencia_2_telefone: pessoa.emergencia_2_telefone,
          emergencia_3_nome: pessoa.emergencia_3_nome,
          emergencia_3_parentesco: pessoa.emergencia_3_parentesco,
          emergencia_3_telefone: pessoa.emergencia_3_telefone,
          endereco_completo: pessoa.endereco_completo,
          endereco_cep: pessoa.endereco_cep,
          endereco_rua: pessoa.endereco_rua,
          endereco_numero: pessoa.endereco_numero,
          endereco_bairro: pessoa.endereco_bairro,
          endereco_cidade: pessoa.endereco_cidade,
          endereco_estado: pessoa.endereco_estado,
          endereco_pais: pessoa.endereco_pais,
          endereco_complemento: pessoa.endereco_complemento,
          preferencias_presentes: pessoa.preferencias_presentes,
          tamanho_parte_cima: pessoa.tamanho_parte_cima,
          tamanho_parte_baixo: pessoa.tamanho_parte_baixo,
          numero_calcado: pessoa.numero_calcado,
        })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Dados salvos com sucesso.",
      });
      setEditing(false);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar os dados.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      const { error } = await supabase
        .from('pessoas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Pessoa excluída com sucesso.",
      });
      navigate('/gestao-pessoas');
    } catch (error) {
      console.error('Erro ao excluir:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a pessoa.",
        variant: "destructive"
      });
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setShowImageCropper(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageCropped = async (croppedImage: Blob) => {
    if (!id || !pessoa) return;

    try {
      // Upload da imagem para o Supabase Storage (com pasta pessoa-{id})
      const fileName = `pessoa-${id}/avatar-${Date.now()}.jpg`;
      
      // Deletar foto antiga se existir
      if (pessoa.foto_url) {
        const oldFileName = pessoa.foto_url.split('/avatars/')[1];
        if (oldFileName) {
          await supabase.storage.from('avatars').remove([oldFileName]);
        }
      }
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, croppedImage);

      if (uploadError) throw uploadError;

      // Obter URL pública da imagem
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Atualizar o banco de dados com a nova URL
      const { error: updateError } = await supabase
        .from('pessoas')
        .update({ foto_url: urlData.publicUrl })
        .eq('id', id);

      if (updateError) throw updateError;

      setPessoa({ ...pessoa, foto_url: urlData.publicUrl });
      toast({
        title: "Sucesso",
        description: "Foto atualizada com sucesso.",
      });
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a foto.",
        variant: "destructive"
      });
    }
  };

  const getInitials = (nome: string) => {
    return nome
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    // Para evitar problemas de timezone, criamos a data usando os componentes locais
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day); // month é 0-indexed
    return format(date, "dd/MMM/yyyy", { locale: ptBR });
  };

  const calculateAge = (dateString: string | null) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-').map(Number);
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1;
    }
    return age;
  };

  const calculateTimeAtCayena = (dateString: string | null) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-').map(Number);
    const startDate = new Date(year, month - 1, day);
    const today = new Date();
    
    let years = today.getFullYear() - startDate.getFullYear();
    let months = today.getMonth() - startDate.getMonth();
    
    if (months < 0) {
      years--;
      months += 12;
    }
    
    if (today.getDate() < startDate.getDate()) {
      months--;
      if (months < 0) {
        years--;
        months += 12;
      }
    }
    
    if (years === 0) {
      return months === 1 ? '1 mês' : `${months} meses`;
    } else if (months === 0) {
      return years === 1 ? '1 ano' : `${years} anos`;
    } else {
      const yearText = years === 1 ? '1 ano' : `${years} anos`;
      const monthText = months === 1 ? '1 mês' : `${months} meses`;
      return `${yearText} e ${monthText}`;
    }
  };

  const handleCepChange = async (cep: string) => {
    if (!pessoa) return;
    
    // Update CEP first
    setPessoa({ ...pessoa, endereco_cep: cep });
    
    // Only fetch address if CEP has 8 digits
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length === 8) {
      const cepData = await fetchCepData(cleanCep);
      if (cepData) {
        setPessoa(prev => ({
          ...prev!,
          endereco_rua: cepData.logradouro || prev!.endereco_rua,
          endereco_bairro: cepData.bairro || prev!.endereco_bairro,
          endereco_cidade: cepData.localidade || prev!.endereco_cidade,
          endereco_estado: cepData.uf || prev!.endereco_estado,
        }));
        
        toast({
          title: "Endereço encontrado",
          description: "Dados do endereço foram preenchidos automaticamente.",
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  
  // Verificar se o usuário pode editar esta ficha
  const canEdit = currentUser && (
    currentUser.id === pessoa.user_id || // O próprio usuário
    currentUser.email === 'jessica@cayena.com' || // Admin específico
    currentUser.email === 'paulo.souza@cayena.com' // Admin específico
  );

  if (!pessoa) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Pessoa não encontrada.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex justify-center">
      <div className="max-w-2xl w-full space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold">{pessoa.nome_completo}</h1>
          </div>
          
          <div className="flex gap-2">
            {canEdit ? (
              editing ? (
                <>
                  <Button variant="outline" onClick={() => setEditing(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleSave} disabled={saving}>
                    <Save className="h-4 w-4 mr-2" />
                    {saving ? 'Salvando...' : 'Salvar'}
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={() => setEditing(true)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Excluir
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja excluir {pessoa.nome_completo}? 
                          Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete}>
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )
            ) : (
              <div className="text-sm text-muted-foreground">
                Apenas o próprio usuário pode editar sua ficha
              </div>
            )}
          </div>
        </div>

        {/* Foto */}
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="relative inline-block">
                <Avatar className="w-32 h-32 mx-auto mb-4">
                  <AvatarImage src={pessoa.foto_url || ''} alt={pessoa.nome_completo} />
                  <AvatarFallback className="text-2xl">
                    {getInitials(pessoa.nome_completo)}
                  </AvatarFallback>
                </Avatar>
                
                <label className="absolute bottom-2 right-2 bg-primary text-primary-foreground p-2 rounded-full cursor-pointer hover:bg-primary/90">
                  <Camera className="h-4 w-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Informações Básicas */}
        <Card>
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Nome Completo</Label>
              {editing ? (
                <Input
                  value={pessoa.nome_completo}
                  onChange={(e) => setPessoa({ ...pessoa, nome_completo: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.nome_completo}</p>
              )}
            </div>

            <div>
              <Label>Cargo</Label>
              {editing ? (
                <Input
                  value={pessoa.cargo || ''}
                  onChange={(e) => setPessoa({ ...pessoa, cargo: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.cargo || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>Data de Nascimento</Label>
              {editing ? (
                <Input
                  type="date"
                  value={pessoa.data_nascimento || ''}
                  onChange={(e) => setPessoa({ ...pessoa, data_nascimento: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {pessoa.data_nascimento ? 
                    `${formatDate(pessoa.data_nascimento)} (${calculateAge(pessoa.data_nascimento)} anos)` 
                    : 'Não informado'
                  }
                </p>
              )}
            </div>

            <div>
              <Label>Na Cayena desde</Label>
              {editing ? (
                <Input
                  type="date"
                  value={pessoa.data_inicio_cayena || ''}
                  onChange={(e) => setPessoa({ ...pessoa, data_inicio_cayena: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {pessoa.data_inicio_cayena ? 
                    `${formatDate(pessoa.data_inicio_cayena)} (${calculateTimeAtCayena(pessoa.data_inicio_cayena)})` 
                    : 'Não informado'
                  }
                </p>
              )}
            </div>

            <div>
              <Label>CEP</Label>
              {editing ? (
                <div className="relative">
                  <Input
                    value={pessoa.endereco_cep || ''}
                    onChange={(e) => handleCepChange(e.target.value)}
                    placeholder="00000-000"
                    disabled={cepLoading}
                  />
                  {cepLoading && (
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.endereco_cep || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>Rua/Avenida</Label>
              {editing ? (
                <Input
                  value={pessoa.endereco_rua || ''}
                  onChange={(e) => setPessoa({ ...pessoa, endereco_rua: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.endereco_rua || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>Número</Label>
              {editing ? (
                <Input
                  value={pessoa.endereco_numero || ''}
                  onChange={(e) => setPessoa({ ...pessoa, endereco_numero: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.endereco_numero || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>Bairro</Label>
              {editing ? (
                <Input
                  value={pessoa.endereco_bairro || ''}
                  onChange={(e) => setPessoa({ ...pessoa, endereco_bairro: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.endereco_bairro || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>Cidade</Label>
              {editing ? (
                <Input
                  value={pessoa.endereco_cidade || ''}
                  onChange={(e) => setPessoa({ ...pessoa, endereco_cidade: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.endereco_cidade || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>Estado</Label>
              {editing ? (
                <Input
                  value={pessoa.endereco_estado || ''}
                  onChange={(e) => setPessoa({ ...pessoa, endereco_estado: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.endereco_estado || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>País</Label>
              {editing ? (
                <Input
                  value={pessoa.endereco_pais || ''}
                  onChange={(e) => setPessoa({ ...pessoa, endereco_pais: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.endereco_pais || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>Complemento</Label>
              {editing ? (
                <Input
                  value={pessoa.endereco_complemento || ''}
                  onChange={(e) => setPessoa({ ...pessoa, endereco_complemento: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.endereco_complemento || 'Não informado'}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Contatos */}
        <Card>
          <CardHeader>
            <CardTitle>Contatos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Telefone 1</Label>
              {editing ? (
                <Input
                  value={pessoa.telefone_1 || ''}
                  onChange={(e) => setPessoa({ ...pessoa, telefone_1: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.telefone_1 || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>Telefone 2</Label>
              {editing ? (
                <Input
                  value={pessoa.telefone_2 || ''}
                  onChange={(e) => setPessoa({ ...pessoa, telefone_2: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.telefone_2 || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>E-mail 1</Label>
              {editing ? (
                <Input
                  value={pessoa.email_1 || ''}
                  onChange={(e) => setPessoa({ ...pessoa, email_1: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.email_1 || 'Não informado'}</p>
              )}
            </div>

            <div>
              <Label>E-mail 2</Label>
              {editing ? (
                <Input
                  value={pessoa.email_2 || ''}
                  onChange={(e) => setPessoa({ ...pessoa, email_2: e.target.value })}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{pessoa.email_2 || 'Não informado'}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Contatos de emergência */}
        <Card>
          <CardHeader>
            <CardTitle>Contatos de Emergência</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Emergência 1 */}
            <div className="space-y-2">
              <Label className="font-medium">Contato 1</Label>
              <div className="space-y-2">
                <div>
                  <Label className="text-xs">Nome</Label>
                  {editing ? (
                    <Input
                      value={pessoa.emergencia_1_nome || ''}
                      onChange={(e) => setPessoa({ ...pessoa, emergencia_1_nome: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{pessoa.emergencia_1_nome || 'Não informado'}</p>
                  )}
                </div>
                <div>
                  <Label className="text-xs">Parentesco</Label>
                  {editing ? (
                    <Input
                      value={pessoa.emergencia_1_parentesco || ''}
                      onChange={(e) => setPessoa({ ...pessoa, emergencia_1_parentesco: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{pessoa.emergencia_1_parentesco || 'Não informado'}</p>
                  )}
                </div>
                <div>
                  <Label className="text-xs">Telefone</Label>
                  {editing ? (
                    <Input
                      value={pessoa.emergencia_1_telefone || ''}
                      onChange={(e) => setPessoa({ ...pessoa, emergencia_1_telefone: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{pessoa.emergencia_1_telefone || 'Não informado'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Emergência 2 */}
            <div className="space-y-2">
              <Label className="font-medium">Contato 2</Label>
              <div className="space-y-2">
                <div>
                  <Label className="text-xs">Nome</Label>
                  {editing ? (
                    <Input
                      value={pessoa.emergencia_2_nome || ''}
                      onChange={(e) => setPessoa({ ...pessoa, emergencia_2_nome: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{pessoa.emergencia_2_nome || 'Não informado'}</p>
                  )}
                </div>
                <div>
                  <Label className="text-xs">Parentesco</Label>
                  {editing ? (
                    <Input
                      value={pessoa.emergencia_2_parentesco || ''}
                      onChange={(e) => setPessoa({ ...pessoa, emergencia_2_parentesco: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{pessoa.emergencia_2_parentesco || 'Não informado'}</p>
                  )}
                </div>
                <div>
                  <Label className="text-xs">Telefone</Label>
                  {editing ? (
                    <Input
                      value={pessoa.emergencia_2_telefone || ''}
                      onChange={(e) => setPessoa({ ...pessoa, emergencia_2_telefone: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{pessoa.emergencia_2_telefone || 'Não informado'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Emergência 3 */}
            <div className="space-y-2">
              <Label className="font-medium">Contato 3</Label>
              <div className="space-y-2">
                <div>
                  <Label className="text-xs">Nome</Label>
                  {editing ? (
                    <Input
                      value={pessoa.emergencia_3_nome || ''}
                      onChange={(e) => setPessoa({ ...pessoa, emergencia_3_nome: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{pessoa.emergencia_3_nome || 'Não informado'}</p>
                  )}
                </div>
                <div>
                  <Label className="text-xs">Parentesco</Label>
                  {editing ? (
                    <Input
                      value={pessoa.emergencia_3_parentesco || ''}
                      onChange={(e) => setPessoa({ ...pessoa, emergencia_3_parentesco: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{pessoa.emergencia_3_parentesco || 'Não informado'}</p>
                  )}
                </div>
                <div>
                  <Label className="text-xs">Telefone</Label>
                  {editing ? (
                    <Input
                      value={pessoa.emergencia_3_telefone || ''}
                      onChange={(e) => setPessoa({ ...pessoa, emergencia_3_telefone: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{pessoa.emergencia_3_telefone || 'Não informado'}</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preferências de Presentes */}
        <Card>
          <CardHeader>
            <CardTitle>Preferência de Presentes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {editing ? (
              <div className="space-y-4">
                {/* Lista de preferências */}
                <div className="mb-3">
                  <p className="text-sm text-muted-foreground mb-2">
                    Selecione até 3 opções ({(pessoa.preferencias_presentes || []).length}/3)
                  </p>
                </div>
                <div className="space-y-3">
                  {[
                    'Chocolates',
                    'Comidas',
                    'Doces e guloseimas',
                    'Livros',
                    'Acessórios de papelaria',
                    'Itens personalizados (caneca, copo, etc.)',
                    'Plantas',
                    'Itens de autocuidado (sabonete, creme, etc.)',
                    'Bebidas (café, chá, vinho...)',
                    'Roupas',
                    'Sapato',
                    'Surpresa',
                    'Prefere não receber presentes'
                  ].map((opcao) => (
                    <div key={opcao} className="flex items-center space-x-2">
                      <Checkbox
                        id={opcao}
                        checked={pessoa.preferencias_presentes?.includes(opcao) || false}
                        onCheckedChange={(checked) => {
                          const currentPrefs = pessoa.preferencias_presentes || [];
                          let newPrefs;
                          
                          if (checked) {
                            // Limitar a 3 seleções
                            if (currentPrefs.length >= 3) {
                              toast({
                                title: "Limite de seleções",
                                description: "Você pode selecionar no máximo 3 preferências de presentes.",
                                variant: "destructive"
                              });
                              return;
                            }
                            newPrefs = [...currentPrefs, opcao];
                          } else {
                            newPrefs = currentPrefs.filter(p => p !== opcao);
                          }
                          
                          setPessoa({ ...pessoa, preferencias_presentes: newPrefs });
                        }}
                      />
                      <Label htmlFor={opcao} className="text-sm font-normal">
                        {opcao}
                      </Label>
                    </div>
                  ))}
                </div>

                {/* Campos condicionais para Roupas */}
                {pessoa.preferencias_presentes?.includes('Roupas') && (
                  <div className="border border-border rounded-lg p-4 space-y-3">
                    <Label className="font-medium text-sm">Informações sobre Roupas</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Tamanho da parte de cima</Label>
                        <Input
                          value={pessoa.tamanho_parte_cima || ''}
                          onChange={(e) => setPessoa({ ...pessoa, tamanho_parte_cima: e.target.value })}
                          placeholder="ex: P, M, G, GG"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Tamanho da parte de baixo</Label>
                        <Input
                          value={pessoa.tamanho_parte_baixo || ''}
                          onChange={(e) => setPessoa({ ...pessoa, tamanho_parte_baixo: e.target.value })}
                          placeholder="ex: 36, 38, 40"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Campos condicionais para Sapato */}
                {pessoa.preferencias_presentes?.includes('Sapato') && (
                  <div className="border border-border rounded-lg p-4 space-y-3">
                    <Label className="font-medium text-sm">Informações sobre Calçados</Label>
                    <div>
                      <Label className="text-xs">Número do calçado</Label>
                      <Input
                        value={pessoa.numero_calcado || ''}
                        onChange={(e) => setPessoa({ ...pessoa, numero_calcado: e.target.value })}
                        placeholder="ex: 36, 37, 40"
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {pessoa.preferencias_presentes && pessoa.preferencias_presentes.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {pessoa.preferencias_presentes.map((pref) => (
                        <span key={pref} className="bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-sm">
                          {pref}
                        </span>
                      ))}
                    </div>
                    
                    {/* Mostrar informações adicionais se roupas estiver selecionado */}
                    {pessoa.preferencias_presentes.includes('Roupas') && (pessoa.tamanho_parte_cima || pessoa.tamanho_parte_baixo) && (
                      <div className="bg-muted p-3 rounded-lg">
                        <p className="text-sm font-medium mb-2">Informações sobre Roupas:</p>
                        {pessoa.tamanho_parte_cima && (
                          <p className="text-sm text-muted-foreground">Parte de cima: {pessoa.tamanho_parte_cima}</p>
                        )}
                        {pessoa.tamanho_parte_baixo && (
                          <p className="text-sm text-muted-foreground">Parte de baixo: {pessoa.tamanho_parte_baixo}</p>
                        )}
                      </div>
                    )}
                    
                    {/* Mostrar informações adicionais se sapato estiver selecionado */}
                    {pessoa.preferencias_presentes.includes('Sapato') && pessoa.numero_calcado && (
                      <div className="bg-muted p-3 rounded-lg">
                        <p className="text-sm font-medium mb-2">Informações sobre Calçados:</p>
                        <p className="text-sm text-muted-foreground">Número: {pessoa.numero_calcado}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">Não informado</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <ImageCropper
          open={showImageCropper}
          onOpenChange={(open) => {
            setShowImageCropper(open);
            if (!open) setSelectedImage(null);
          }}
          imageSrc={selectedImage || ''}
          onCropComplete={handleImageCropped}
        />
      </div>
    </div>
  );
}