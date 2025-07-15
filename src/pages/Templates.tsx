import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { 
  MessageSquare, 
  Plus, 
  Edit, 
  Copy, 
  Trash2, 
  Image as ImageIcon, 
  Eye,
  FileText,
  Calendar,
  Link2,
  Check,
  Send
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import NavigationButtons from "@/components/NavigationButtons";
import MessagePreviewModal from "@/components/MessagePreviewModal";
import { supabase } from "@/integrations/supabase/client";

interface Template {
  id: string;
  nome: string;
  diasAtraso: {
    minimo: number;
    maximo: number;
  };
  mensagem: string;
  possuiImagem: boolean;
  imagemUrl?: string;
  linkUrl?: string; // Campo adicional para link/URL
  botoes: Array<{
    id: string;
    label: string;
  }>;
  criadoEm: Date;
}

const Templates = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [activeTab, setActiveTab] = useState("lista");
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Carregar templates do banco de dados
  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('message_templates')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedTemplates: Template[] = data.map(template => ({
        id: template.id,
        nome: template.nome,
        diasAtraso: {
          minimo: template.dias_atraso_minimo,
          maximo: template.dias_atraso_maximo
        },
        mensagem: template.mensagem,
        possuiImagem: template.possui_imagem,
        imagemUrl: template.imagem_url,
        linkUrl: template.link_url,
        botoes: Array.isArray(template.botoes) ? template.botoes.map((botao: any) => ({
          id: botao.id?.toString() || Math.random().toString(),
          label: botao.label || ""
        })) : [],
        criadoEm: new Date(template.created_at)
      }));

      setTemplates(formattedTemplates);
    } catch (error) {
      console.error('Erro ao carregar templates:', error);
      toast({
        title: "Erro ao carregar templates",
        description: "Não foi possível carregar os templates do banco de dados",
        variant: "destructive"
      });
    }
  };

  // Carregar templates ao montar o componente
  useEffect(() => {
    const initializeTemplates = async () => {
      await loadTemplates();
      setInitialLoading(false);
    };
    initializeTemplates();
  }, []);

  // Estados do formulário
  const [formData, setFormData] = useState({
    nome: "",
    diasAtrasoMin: "",
    diasAtrasoMax: "",
    mensagem: "",
    possuiImagem: false,
    imagemUrl: "",
    linkUrl: "", // Novo campo para URL/link
    botoes: [{ id: "1", label: "" }]
  });

  const resetForm = () => {
    setFormData({
      nome: "",
      diasAtrasoMin: "",
      diasAtrasoMax: "",
      mensagem: "",
      possuiImagem: false,
      imagemUrl: "",
      linkUrl: "", // Reset do novo campo
      botoes: [{ id: "1", label: "" }]
    });
    setEditingTemplate(null);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "Arquivo muito grande",
          description: "A imagem deve ter no máximo 5MB",
          variant: "destructive"
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setFormData(prev => ({ ...prev, imagemUrl: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addBotao = () => {
    if (formData.botoes.length < 3) {
      const newId = (formData.botoes.length + 1).toString();
      setFormData(prev => ({
        ...prev,
        botoes: [...prev.botoes, { id: newId, label: "" }]
      }));
    }
  };

  const removeBotao = (id: string) => {
    setFormData(prev => ({
      ...prev,
      botoes: prev.botoes.filter(botao => botao.id !== id)
    }));
  };

  const updateBotao = (id: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      botoes: prev.botoes.map(botao => 
        botao.id === id ? { ...botao, label: value } : botao
      )
    }));
  };

  const saveTemplate = async () => {
    if (!formData.nome.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Digite um nome para o template",
        variant: "destructive"
      });
      return;
    }

    if (!formData.mensagem.trim()) {
      toast({
        title: "Mensagem obrigatória",
        description: "Digite uma mensagem para o template",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const templateData = {
        nome: formData.nome,
        dias_atraso_minimo: parseInt(formData.diasAtrasoMin) || 0,
        dias_atraso_maximo: parseInt(formData.diasAtrasoMax) || 999,
        mensagem: formData.mensagem,
        possui_imagem: formData.possuiImagem,
        imagem_url: formData.possuiImagem ? formData.imagemUrl : null,
        link_url: formData.linkUrl || null,
        botoes: formData.botoes.filter(botao => botao.label.trim())
      };

      if (editingTemplate) {
        // Atualizar template existente
        const { error } = await supabase
          .from('message_templates')
          .update(templateData)
          .eq('id', editingTemplate.id);

        if (error) throw error;

        toast({
          title: "Template atualizado",
          description: `Template "${formData.nome}" foi atualizado com sucesso`
        });
      } else {
        // Criar novo template
        const { error } = await supabase
          .from('message_templates')
          .insert([templateData]);

        if (error) throw error;

        toast({
          title: "Template criado",
          description: `Template "${formData.nome}" foi criado com sucesso`
        });
      }

      // Recarregar templates
      await loadTemplates();
      resetForm();
      setActiveTab("lista");
    } catch (error) {
      console.error('Erro ao salvar template:', error);
      toast({
        title: "Erro ao salvar template",
        description: "Não foi possível salvar o template no banco de dados",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const editTemplate = (template: Template) => {
    setFormData({
      nome: template.nome,
      diasAtrasoMin: template.diasAtraso.minimo.toString(),
      diasAtrasoMax: template.diasAtraso.maximo.toString(),
      mensagem: template.mensagem,
      possuiImagem: template.possuiImagem,
      imagemUrl: template.imagemUrl || "",
      linkUrl: template.linkUrl || "", // Carregar o campo link
      botoes: template.botoes.length > 0 ? template.botoes : [{ id: "1", label: "" }]
    });
    setEditingTemplate(template);
    setActiveTab("criar");
  };

  const duplicateTemplate = async (template: Template) => {
    setLoading(true);
    try {
      const templateData = {
        nome: `${template.nome} (Cópia)`,
        dias_atraso_minimo: template.diasAtraso.minimo,
        dias_atraso_maximo: template.diasAtraso.maximo,
        mensagem: template.mensagem,
        possui_imagem: template.possuiImagem,
        imagem_url: template.imagemUrl || null,
        link_url: template.linkUrl || null,
        botoes: template.botoes
      };

      const { error } = await supabase
        .from('message_templates')
        .insert([templateData]);

      if (error) throw error;

      toast({
        title: "Template duplicado",
        description: `Template duplicado como "${templateData.nome}"`
      });

      // Recarregar templates
      await loadTemplates();
    } catch (error) {
      console.error('Erro ao duplicar template:', error);
      toast({
        title: "Erro ao duplicar template",
        description: "Não foi possível duplicar o template",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteTemplate = async (id: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('message_templates')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Template excluído",
        description: "Template foi removido com sucesso"
      });

      // Recarregar templates
      await loadTemplates();
    } catch (error) {
      console.error('Erro ao excluir template:', error);
      toast({
        title: "Erro ao excluir template",
        description: "Não foi possível excluir o template",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (url: string, templateName: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
      toast({
        title: "URL copiada!",
        description: `URL do template "${templateName}" copiada para a área de transferência`
      });
    } catch (error) {
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar a URL",
        variant: "destructive"
      });
    }
  };

  // Função para testar template
  const testTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setPreviewModalOpen(true);
  };

  // Função para testar template atual (em edição)
  const testCurrentTemplate = () => {
    if (!formData.mensagem.trim()) {
      toast({
        title: "Mensagem obrigatória",
        description: "Digite uma mensagem para testar",
        variant: "destructive"
      });
      return;
    }

    const currentTemplate: Template = {
      id: "preview",
      nome: formData.nome || "Template em edição",
      diasAtraso: {
        minimo: parseInt(formData.diasAtrasoMin) || 0,
        maximo: parseInt(formData.diasAtrasoMax) || 999
      },
      mensagem: formData.mensagem,
      possuiImagem: formData.possuiImagem,
      imagemUrl: formData.possuiImagem ? formData.imagemUrl : undefined,
      linkUrl: formData.linkUrl,
      botoes: formData.botoes.filter(botao => botao.label.trim()),
      criadoEm: new Date()
    };

    setSelectedTemplate(currentTemplate);
    setPreviewModalOpen(true);
  };

  // Simular envio de mensagem
  const handleSendMessage = (message: string) => {
    console.log("Mensagem sendo enviada:", message);
    toast({
      title: "Teste de envio",
      description: "Esta é uma simulação. Em produção, a mensagem seria enviada via WhatsApp.",
    });
  };

  const renderPreview = () => {
    const mensagemPreview = formData.mensagem.replace(/{{(\w+)}}/g, (match, variable) => {
      const variables: Record<string, string> = {
        'Nome': 'João Silva',
        'Valor': 'R$ 1.250,00',
        'Atraso': '45 dias',
        'Contrato': '123456'
      };
      return variables[variable] || match;
    });

    return (
      <Card className="p-4 bg-muted/20">
        <div className="space-y-3">
          {formData.possuiImagem && formData.imagemUrl && (
            <div className="relative w-full bg-muted rounded-lg overflow-hidden" style={{ aspectRatio: '1520/800' }}>
              <img 
                src={formData.imagemUrl} 
                alt="Preview" 
                className="w-full h-full object-contain bg-white"
              />
            </div>
          )}
          
          <div className="text-sm whitespace-pre-wrap leading-relaxed">
            {mensagemPreview || "Digite uma mensagem para ver a pré-visualização..."}
          </div>
          
          {formData.botoes.filter(b => b.label.trim()).length > 0 && (
            <div className="space-y-2">
              {formData.botoes
                .filter(botao => botao.label.trim())
                .map(botao => (
                  <Button
                    key={botao.id}
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled
                  >
                    {botao.label}
                  </Button>
                ))
              }
            </div>
          )}

          {formData.linkUrl && (
            <div className="flex items-center gap-2 p-2 bg-muted/30 rounded text-xs">
              <Link2 className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              <span className="truncate text-muted-foreground flex-1" title={formData.linkUrl}>
                {formData.linkUrl}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => copyToClipboard(formData.linkUrl, "pré-visualização")}
                className="h-6 w-6 hover:bg-background"
              >
                {copiedUrl === formData.linkUrl ? (
                  <Check className="w-3 h-3 text-green-600" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </Button>
            </div>
          )}
        </div>
      </Card>
    );
  };

  if (initialLoading) {
    return (
      <div className="p-6 space-y-6">
        <NavigationButtons />
        
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Templates de Mensagem</h1>
            <p className="text-muted-foreground">
              Crie e gerencie templates reutilizáveis para suas campanhas
            </p>
          </div>
          <Button 
            onClick={() => {
              resetForm();
              setActiveTab("criar");
            }}
            className="bg-gradient-primary text-white shadow-custom-md hover:scale-105 transition-all duration-300"
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Template
          </Button>
        </div>

        <div className="flex justify-center items-center py-12">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground">Carregando templates...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <NavigationButtons />
      
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Templates de Mensagem</h1>
          <p className="text-muted-foreground">
            Crie e gerencie templates reutilizáveis para suas campanhas
          </p>
        </div>
        <Button 
          onClick={() => {
            resetForm();
            setActiveTab("criar");
          }}
          className="bg-gradient-primary text-white shadow-custom-md hover:scale-105 transition-all duration-300"
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Template
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="lista">Lista de Templates</TabsTrigger>
          <TabsTrigger value="criar">
            {editingTemplate ? 'Editar Template' : 'Criar Template'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lista" className="space-y-4">
          {templates.length === 0 ? (
            <Card className="p-8 text-center">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum template criado</h3>
              <p className="text-muted-foreground mb-4">
                Crie seu primeiro template para começar a usar nas estratégias
              </p>
              <Button onClick={() => setActiveTab("criar")}>
                <Plus className="w-4 h-4 mr-2" />
                Criar Template
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => (
                <Card key={template.id} className="p-4 hover:shadow-lg transition-shadow">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{template.nome}</h3>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {template.diasAtraso.minimo}-{template.diasAtraso.maximo} dias
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => testTemplate(template)}
                          className="h-8 w-8 text-green-600 hover:bg-green-50"
                          title="Testar mensagem"
                        >
                          <Send className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => editTemplate(template)}
                          className="h-8 w-8"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => duplicateTemplate(template)}
                          className="h-8 w-8"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteTemplate(template.id)}
                          className="h-8 w-8 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>

                    {template.possuiImagem && template.imagemUrl && (
                      <div className="w-full bg-muted rounded overflow-hidden" style={{ aspectRatio: '1520/800' }}>
                        <img 
                          src={template.imagemUrl} 
                          alt="Template" 
                          className="w-full h-full object-contain bg-white"
                        />
                      </div>
                    )}

                    <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                      {template.mensagem}
                    </div>

                    {template.linkUrl && (
                      <div className="flex items-center gap-2 p-2 bg-muted/30 rounded text-xs">
                        <Link2 className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                        <span className="truncate text-muted-foreground flex-1" title={template.linkUrl}>
                          {template.linkUrl}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => copyToClipboard(template.linkUrl!, template.nome)}
                          className="h-6 w-6 hover:bg-background"
                        >
                          {copiedUrl === template.linkUrl ? (
                            <Check className="w-3 h-3 text-green-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </Button>
                      </div>
                    )}

                    {template.botoes.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {template.botoes.map((botao) => (
                          <Badge key={botao.id} variant="secondary" className="text-xs">
                            {botao.label}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="criar" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Formulário */}
            <div className="space-y-4">
              <Card className="p-4">
                <CardHeader className="p-0 pb-4">
                  <CardTitle className="text-lg">Informações Básicas</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-4">
                  <div>
                    <Label htmlFor="template-nome">Nome do Template *</Label>
                    <Input
                      id="template-nome"
                      value={formData.nome}
                      onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                      placeholder="Ex: Template Atraso Alto"
                      className="mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="atraso-min">Dias Atraso Min</Label>
                      <Input
                        id="atraso-min"
                        type="number"
                        value={formData.diasAtrasoMin}
                        onChange={(e) => setFormData(prev => ({ ...prev, diasAtrasoMin: e.target.value }))}
                        placeholder="30"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="atraso-max">Dias Atraso Max</Label>
                      <Input
                        id="atraso-max"
                        type="number"
                        value={formData.diasAtrasoMax}
                        onChange={(e) => setFormData(prev => ({ ...prev, diasAtrasoMax: e.target.value }))}
                        placeholder="90"
                        className="mt-1"
                      />
                    </div>
                  </div>

                    <div>
                      <Label htmlFor="template-mensagem">Mensagem *</Label>
                      <Textarea
                        id="template-mensagem"
                        value={formData.mensagem}
                        onChange={(e) => setFormData(prev => ({ ...prev, mensagem: e.target.value }))}
                        placeholder="Olá {{Nome}}, você possui um débito de {{Valor}} em atraso há {{Atraso}}..."
                        rows={4}
                        className="mt-1"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Use variáveis como: {"{{Nome}}, {{Valor}}, {{Atraso}}, {{Contrato}}"}
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="template-link">URL/Link (opcional)</Label>
                      <Input
                        id="template-link"
                        value={formData.linkUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, linkUrl: e.target.value }))}
                        placeholder="https://site.com/negociacao"
                        className="mt-1"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Link complementar para este template
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="p-4">
                  <CardHeader className="p-0 pb-4">
                    <CardTitle className="text-lg">Imagem (Opcional)</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="possui-imagem"
                      checked={formData.possuiImagem}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, possuiImagem: checked }))}
                    />
                    <Label htmlFor="possui-imagem">Incluir imagem</Label>
                  </div>

                  {formData.possuiImagem && (
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="upload-imagem">Upload de Imagem</Label>
                        <Input
                          id="upload-imagem"
                          type="file"
                          accept="image/png,image/jpeg,image/jpg"
                          onChange={handleImageUpload}
                          ref={fileInputRef}
                          className="mt-1"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Tamanho recomendado: 1520 x 800 pixels (máximo 5MB)
                        </p>
                      </div>

                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="p-4">
                <CardHeader className="p-0 pb-4">
                  <CardTitle className="text-lg">Botões (Opcional)</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-4">
                  {formData.botoes.map((botao, index) => (
                    <div key={botao.id} className="flex gap-2 items-end">
                      <div className="flex-1">
                        <Label htmlFor={`botao-label-${botao.id}`}>Texto do Botão {index + 1}</Label>
                        <Input
                          id={`botao-label-${botao.id}`}
                          value={botao.label}
                          onChange={(e) => updateBotao(botao.id, e.target.value)}
                          placeholder="Negociar"
                          className="mt-1"
                        />
                      </div>
                      {formData.botoes.length > 1 && (
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => removeBotao(botao.id)}
                          className="mb-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}

                  {formData.botoes.length < 3 && (
                    <Button
                      variant="outline"
                      onClick={addBotao}
                      className="w-full"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Botão
                    </Button>
                  )}
                </CardContent>
              </Card>

              <div className="flex gap-2">
                <Button onClick={saveTemplate} className="flex-1" disabled={loading}>
                  {loading ? 'Salvando...' : editingTemplate ? 'Atualizar Template' : 'Criar Template'}
                </Button>
                <Button variant="outline" onClick={resetForm} disabled={loading}>
                  Cancelar
                </Button>
              </div>
            </div>

            {/* Pré-visualização */}
            <div className="space-y-4">
              <Card className="p-4">
                <CardHeader className="p-0 pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Pré-visualização
                  </CardTitle>
                  <CardDescription>
                    Veja como a mensagem aparecerá para o cliente
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0 space-y-3">
                  {renderPreview()}
                  <Button 
                    onClick={testCurrentTemplate}
                    variant="outline"
                    className="w-full"
                    disabled={!formData.mensagem.trim()}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Testar Mensagem
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Modal de Pré-visualização da Mensagem */}
      {selectedTemplate && (
        <MessagePreviewModal
          isOpen={previewModalOpen}
          onClose={() => {
            setPreviewModalOpen(false);
            setSelectedTemplate(null);
          }}
          originalMessage={selectedTemplate.mensagem}
          clientData={{
            nome: "João Silva",
            telefone: "21999887766",
            valor: "R$ 1.250,00",
            atraso: "45 dias",
            contrato: "123456"
          }}
          onSendMessage={handleSendMessage}
        />
      )}
    </div>
  );
};

export default Templates;