import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Pencil, Trash2, FolderKanban, CalendarIcon, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface Pessoa {
  id: string;
  nome_completo: string;
  foto_url: string | null;
  cargo: string | null;
}

interface Projeto {
  id: string;
  mes: string;
  ano: string;
  nome: string;
  descricao: string;
  pessoas: string[]; // Array de IDs das pessoas
  areasExternas: string; // Texto livre para áreas externas
  prazo: Date | null;
  status: "Não iniciado" | "Em andamento" | "Finalizado";
}

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const ANOS = Array.from({ length: 10 }, (_, i) => (new Date().getFullYear() - 2 + i).toString());

const STATUS_OPTIONS: Projeto["status"][] = ["Não iniciado", "Em andamento", "Finalizado"];

const STATUS_COLORS = {
  "Não iniciado": "hsl(var(--chart-1))",
  "Em andamento": "hsl(var(--chart-2))",
  "Finalizado": "hsl(var(--chart-3))"
};

export default function Projetos() {
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pessoasCadastradas, setPessoasCadastradas] = useState<Pessoa[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form states
  const [mes, setMes] = useState("");
  const [ano, setAno] = useState(new Date().getFullYear().toString());
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [pessoasSelecionadas, setPessoasSelecionadas] = useState<string[]>([]);
  const [areasExternas, setAreasExternas] = useState("");
  const [prazo, setPrazo] = useState<Date | undefined>();
  const [status, setStatus] = useState<Projeto["status"]>("Não iniciado");

  // Carregar pessoas cadastradas e projetos
  useEffect(() => {
    loadPessoas();
    loadProjetos();
  }, []);

  const loadPessoas = async () => {
    try {
      const { data, error } = await supabase
        .from('pessoas')
        .select('id, nome_completo, foto_url, cargo')
        .order('nome_completo');

      if (error) throw error;
      setPessoasCadastradas(data || []);
    } catch (error) {
      console.error('Erro ao carregar pessoas:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar a lista de pessoas.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadProjetos = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('projetos_gestao')
        .select('*')
        .order('prazo', { ascending: true });

      if (error) throw error;
      
      // Converter para o formato do estado local
      const projetosConvertidos = (data || []).map((p: any) => ({
        id: p.id,
        mes: p.mes,
        ano: p.ano,
        nome: p.nome,
        descricao: p.descricao,
        pessoas: p.pessoas as string[],
        areasExternas: p.areas_externas || '',
        prazo: p.prazo ? new Date(p.prazo) : null,
        status: p.status as Projeto["status"]
      }));

      setProjetos(projetosConvertidos);
    } catch (error) {
      console.error('Erro ao carregar projetos:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os projetos.",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setMes("");
    setAno(new Date().getFullYear().toString());
    setNome("");
    setDescricao("");
    setPessoasSelecionadas([]);
    setAreasExternas("");
    setPrazo(undefined);
    setStatus("Não iniciado");
    setEditingId(null);
  };

  const togglePessoa = (pessoaId: string) => {
    setPessoasSelecionadas(prev => 
      prev.includes(pessoaId)
        ? prev.filter(id => id !== pessoaId)
        : [...prev, pessoaId]
    );
  };

  const getPessoaNome = (pessoaId: string) => {
    return pessoasCadastradas.find(p => p.id === pessoaId)?.nome_completo || '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mes || !ano || !nome || !descricao || !prazo) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive"
      });
      return;
    }

    if (pessoasSelecionadas.length === 0 && !areasExternas.trim()) {
      toast({
        title: "Pessoas/Áreas necessárias",
        description: "Selecione pelo menos uma pessoa ou adicione áreas externas.",
        variant: "destructive"
      });
      return;
    }

    try {
      if (editingId) {
        // Editar projeto existente
        const { error } = await (supabase as any)
          .from('projetos_gestao')
          .update({
            mes,
            ano,
            nome,
            descricao,
            pessoas: pessoasSelecionadas,
            areas_externas: areasExternas,
            prazo: prazo.toISOString(),
            status
          })
          .eq('id', editingId);

        if (error) throw error;

        toast({
          title: "Projeto atualizado",
          description: `O projeto "${nome}" foi atualizado com sucesso.`
        });
      } else {
        // Adicionar novo projeto
        const { error } = await (supabase as any)
          .from('projetos_gestao')
          .insert({
            mes,
            ano,
            nome,
            descricao,
            pessoas: pessoasSelecionadas,
            areas_externas: areasExternas,
            prazo: prazo.toISOString(),
            status
          });

        if (error) throw error;

        toast({
          title: "Projeto criado",
          description: `O projeto "${nome}" foi criado com sucesso.`
        });
      }

      resetForm();
      loadProjetos();
    } catch (error) {
      console.error('Erro ao salvar projeto:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o projeto.",
        variant: "destructive"
      });
    }
  };

  const handleEdit = (projeto: Projeto) => {
    setMes(projeto.mes);
    setAno(projeto.ano);
    setNome(projeto.nome);
    setDescricao(projeto.descricao);
    setPessoasSelecionadas(projeto.pessoas);
    setAreasExternas(projeto.areasExternas);
    setPrazo(projeto.prazo || undefined);
    setStatus(projeto.status);
    setEditingId(projeto.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await (supabase as any)
        .from('projetos_gestao')
        .delete()
        .eq('id', id);

      if (error) throw error;

      const projeto = projetos.find(p => p.id === id);
      toast({
        title: "Projeto excluído",
        description: `O projeto "${projeto?.nome}" foi excluído.`
      });

      loadProjetos();
    } catch (error) {
      console.error('Erro ao excluir projeto:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o projeto.",
        variant: "destructive"
      });
    }
  };

  // Calcular dados do gráfico
  const statusData = STATUS_OPTIONS.map(statusOption => ({
    name: statusOption,
    value: projetos.filter(p => p.status === statusOption).length,
    color: STATUS_COLORS[statusOption]
  })).filter(item => item.value > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-200/20">
          <FolderKanban className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestão de Projetos</h1>
          <p className="text-sm text-muted-foreground">Gerencie e acompanhe seus projetos</p>
        </div>
      </div>

      {/* Gráfico de Pizza */}
      {projetos.length > 0 && (
        <Card className="rounded-2xl border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>Distribuição por Status</CardTitle>
            <CardDescription>Visualização dos projetos por status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Formulário */}
      <Card className="rounded-2xl border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle>{editingId ? "Editar Projeto" : "Novo Projeto"}</CardTitle>
          <CardDescription>
            {editingId ? "Atualize as informações do projeto" : "Preencha os dados para criar um novo projeto"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Mês */}
              <div className="space-y-2">
                <Label htmlFor="mes">Mês *</Label>
                <Select value={mes} onValueChange={setMes}>
                  <SelectTrigger id="mes">
                    <SelectValue placeholder="Selecione o mês" />
                  </SelectTrigger>
                  <SelectContent>
                    {MESES.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Ano */}
              <div className="space-y-2">
                <Label htmlFor="ano">Ano *</Label>
                <Select value={ano} onValueChange={setAno}>
                  <SelectTrigger id="ano">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ANOS.map((a) => (
                      <SelectItem key={a} value={a}>{a}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as Projeto["status"])}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Nome */}
            <div className="space-y-2">
              <Label htmlFor="nome">Nome do Projeto *</Label>
              <Input
                id="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Digite o nome do projeto"
              />
            </div>

            {/* Descrição */}
            <div className="space-y-2">
              <Label htmlFor="descricao">O que será feito *</Label>
              <Textarea
                id="descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Descreva o que será realizado neste projeto"
                rows={3}
              />
            </div>

            {/* Pessoas Cadastradas */}
            <div className="space-y-2">
              <Label>Pessoas Envolvidas</Label>
              <div className="border rounded-lg p-4 max-h-60 overflow-y-auto space-y-2">
                {pessoasCadastradas.map((pessoa) => (
                  <div key={pessoa.id} className="flex items-center space-x-3 p-2 hover:bg-accent rounded-md">
                    <Checkbox
                      id={pessoa.id}
                      checked={pessoasSelecionadas.includes(pessoa.id)}
                      onCheckedChange={() => togglePessoa(pessoa.id)}
                    />
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={pessoa.foto_url || ''} />
                      <AvatarFallback>{pessoa.nome_completo.substring(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{pessoa.nome_completo}</p>
                      {pessoa.cargo && (
                        <p className="text-xs text-muted-foreground">{pessoa.cargo}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {pessoasSelecionadas.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {pessoasSelecionadas.map((pessoaId) => {
                    const pessoa = pessoasCadastradas.find(p => p.id === pessoaId);
                    return pessoa ? (
                      <div key={pessoaId} className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-md text-sm">
                        <Avatar className="h-5 w-5">
                          <AvatarImage src={pessoa.foto_url || ''} />
                          <AvatarFallback className="text-xs">{pessoa.nome_completo.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span>{pessoa.nome_completo}</span>
                        <button
                          type="button"
                          onClick={() => togglePessoa(pessoaId)}
                          className="ml-1 hover:bg-primary/20 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : null;
                  })}
                </div>
              )}
            </div>

            {/* Áreas Externas */}
            <div className="space-y-2">
              <Label htmlFor="areasExternas">Áreas Externas (opcional)</Label>
              <Input
                id="areasExternas"
                value={areasExternas}
                onChange={(e) => setAreasExternas(e.target.value)}
                placeholder="Ex: Departamento Jurídico, TI, Marketing"
              />
              <p className="text-xs text-muted-foreground">
                Adicione áreas ou pessoas que não estão na lista acima
              </p>
            </div>

            {/* Prazo com Calendário */}
            <div className="space-y-2">
              <Label htmlFor="prazo">Prazo *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="prazo"
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !prazo && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {prazo ? format(prazo, "PPP", { locale: ptBR }) : <span>Selecione uma data</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={prazo}
                    onSelect={setPrazo}
                    initialFocus
                    className="pointer-events-auto"
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Botões */}
            <div className="flex gap-3 pt-2">
              <Button type="submit" className="flex-1">
                {editingId ? "Salvar alterações" : "Adicionar projeto"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Lista de Projetos */}
      {projetos.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Projetos Cadastrados ({projetos.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projetos.map((projeto) => (
              <Card key={projeto.id} className="rounded-2xl border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{projeto.nome}</CardTitle>
                      <CardDescription className="mt-1">
                        {projeto.mes} de {projeto.ano}
                      </CardDescription>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(projeto)}
                        className="h-8 w-8"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(projeto.id)}
                        className="h-8 w-8 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">O que será feito</p>
                    <p className="text-sm mt-1">{projeto.descricao}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pessoas Envolvidas</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {projeto.pessoas.map((pessoaId) => {
                        const pessoa = pessoasCadastradas.find(p => p.id === pessoaId);
                        return pessoa ? (
                          <div key={pessoaId} className="flex items-center gap-1.5">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={pessoa.foto_url || ''} />
                              <AvatarFallback className="text-xs">{pessoa.nome_completo.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <span className="text-sm">{pessoa.nome_completo}</span>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                  {projeto.areasExternas && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Áreas Externas</p>
                      <p className="text-sm mt-1">{projeto.areasExternas}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Prazo</p>
                    <p className="text-sm mt-1">
                      {projeto.prazo ? format(projeto.prazo, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                    <div className="mt-1">
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${STATUS_COLORS[projeto.status]}20`,
                          color: STATUS_COLORS[projeto.status]
                        }}
                      >
                        {projeto.status}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {projetos.length === 0 && (
        <Card className="rounded-2xl border-border/50 shadow-sm">
          <CardContent className="py-12 text-center">
            <FolderKanban className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-muted-foreground">Nenhum projeto cadastrado ainda.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Comece criando seu primeiro projeto acima.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
