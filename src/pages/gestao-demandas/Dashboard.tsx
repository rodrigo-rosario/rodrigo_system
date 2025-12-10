import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FolderKanban, Clock, CheckCircle, Circle, PlayCircle, Calendar, FileText, Users, TrendingUp, Link as LinkIcon, Film, Video, Image as ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { format, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";

interface Projeto {
  id: string;
  nome: string;
  mes: string;
  ano: string;
  prazo: string;
  status: string;
}

interface StatusStats {
  status: string;
  total: number;
  color: string;
  icon: any;
}

interface CategoryStats {
  nome: string;
  total: number;
}

interface Material {
  id: string;
  tipo: string;
  titulo: string | null;
  conteudo_url: string | null;
  conteudo_texto: string | null;
  observacoes: string | null;
  demanda: {
    nome: string;
    colaborador: {
      nome: string;
    };
  };
}

export default function DashboardGestaoDemandas() {
  const [projetoProximo, setProjetoProximo] = useState<Projeto | null>(null);
  const [statusStats, setStatusStats] = useState<StatusStats[]>([]);
  const [totalDemandas, setTotalDemandas] = useState(0);
  const [totalColaboradores, setTotalColaboradores] = useState(0);
  const [demandasRecentes, setDemandasRecentes] = useState(0);
  const [categorias, setCategorias] = useState<CategoryStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categoryMaterials, setCategoryMaterials] = useState<Material[]>([]);
  const [loadingMaterials, setLoadingMaterials] = useState(false);
  const [expandedMaterial, setExpandedMaterial] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Buscar todos os projetos
      const { data: projetos, error: projetosError } = await (supabase as any)
        .from('projetos_gestao')
        .select('*')
        .order('prazo', { ascending: true });

      if (projetosError) throw projetosError;

      // Projeto com vencimento mais próximo (que ainda não foi finalizado)
      const projetosNaoFinalizados = (projetos || []).filter(
        (p: any) => p.status !== 'Finalizado' && new Date(p.prazo) >= new Date()
      );
      
      if (projetosNaoFinalizados.length > 0) {
        setProjetoProximo(projetosNaoFinalizados[0]);
      }

      // Calcular estatísticas por status dos projetos
      const statusCount = {
        'Não iniciado': 0,
        'Em andamento': 0,
        'Finalizado': 0
      };

      (projetos || []).forEach((projeto: any) => {
        if (statusCount[projeto.status as keyof typeof statusCount] !== undefined) {
          statusCount[projeto.status as keyof typeof statusCount]++;
        }
      });

      const stats: StatusStats[] = [
        {
          status: 'Não iniciado',
          total: statusCount['Não iniciado'],
          color: 'text-gray-600',
          icon: Circle
        },
        {
          status: 'Em andamento',
          total: statusCount['Em andamento'],
          color: 'text-blue-600',
          icon: PlayCircle
        },
        {
          status: 'Finalizado',
          total: statusCount['Finalizado'],
          color: 'text-green-600',
          icon: CheckCircle
        }
      ];

      setStatusStats(stats);

      // Buscar dados de demandas
      // Total de demandas
      const { count: totalDemandasCount } = await (supabase as any)
        .from('demandas_cobranca')
        .select('*', { count: 'exact', head: true });
      
      setTotalDemandas(totalDemandasCount || 0);

      // Total de colaboradores
      const { count: totalColabCount } = await (supabase as any)
        .from('colaboradores_demandas')
        .select('*', { count: 'exact', head: true });
      
      setTotalColaboradores(totalColabCount || 0);

      // Demandas recentes (últimos 7 dias)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { count: recentCount } = await (supabase as any)
        .from('demandas_cobranca')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo.toISOString());
      
      setDemandasRecentes(recentCount || 0);

      // Categorias com contagem
      const { data: demandasData } = await (supabase as any)
        .from('demandas_cobranca')
        .select('categoria');

      // Agrupar por categoria
      const categoryMap: Record<string, number> = {
        'Treinamento': 0,
        'Processos': 0,
        'Comunicação': 0,
        'Documentação': 0,
        'Outros': 0,
      };

      demandasData?.forEach((demanda: any) => {
        const cat = demanda.categoria || 'Outros';
        if (categoryMap[cat] !== undefined) {
          categoryMap[cat]++;
        } else {
          categoryMap['Outros']++;
        }
      });

      const categoriasList = Object.entries(categoryMap)
        .map(([nome, total]) => ({ nome, total }))
        .sort((a, b) => b.total - a.total);

      setCategorias(categoriasList);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategoryMaterials = async (categoria: string) => {
    setLoadingMaterials(true);
    try {
      const { data, error } = await (supabase as any)
        .from('material_apoio')
        .select(`
          *,
          demanda:demanda_id (
            nome,
            categoria,
            colaborador:colaborador_id (
              nome
            )
          )
        `)
        .eq('demanda.categoria', categoria);

      if (error) throw error;

      // Filtrar apenas materiais de demandas com a categoria correta
      const filteredMaterials = (data || []).filter(
        (m: any) => m.demanda?.categoria === categoria
      );

      setCategoryMaterials(filteredMaterials);
    } catch (error) {
      console.error('Erro ao carregar materiais:', error);
    } finally {
      setLoadingMaterials(false);
    }
  };

  const handleCategoryClick = (categoria: string) => {
    setSelectedCategory(categoria);
    setExpandedMaterial(null);
    loadCategoryMaterials(categoria);
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case "Vídeo":
        return Video;
      case "GIF":
        return Film;
      case "Foto":
        return ImageIcon;
      case "Link":
        return LinkIcon;
      default:
        return FileText;
    }
  };

  const getDiasParaVencimento = (prazo: string) => {
    const hoje = new Date();
    const dataPrazo = new Date(prazo);
    return differenceInDays(dataPrazo, hoje);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Visão geral da Gestão de Demandas
        </p>
      </div>

      {/* Cards principais - Projetos */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Projetos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card: Projeto com vencimento mais próximo */}
          <Card className="rounded-2xl border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500/10 to-red-500/10">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Próximo Vencimento</CardTitle>
                  <CardDescription>Projeto com prazo mais próximo</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {projetoProximo ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-xl mb-1">{projetoProximo.nome}</h3>
                    <p className="text-sm text-muted-foreground">
                      {projetoProximo.mes} de {projetoProximo.ano}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">
                      {format(new Date(projetoProximo.prazo), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                    </span>
                  </div>
                  <div className="pt-2">
                    {getDiasParaVencimento(projetoProximo.prazo) === 0 ? (
                      <Badge variant="destructive" className="text-xs">
                        Vence hoje!
                      </Badge>
                    ) : getDiasParaVencimento(projetoProximo.prazo) < 0 ? (
                      <Badge variant="destructive" className="text-xs">
                        Atrasado por {Math.abs(getDiasParaVencimento(projetoProximo.prazo))} dias
                      </Badge>
                    ) : (
                      <Badge
                        variant={getDiasParaVencimento(projetoProximo.prazo) <= 7 ? "destructive" : "secondary"}
                        className="text-xs"
                      >
                        {getDiasParaVencimento(projetoProximo.prazo)} dias restantes
                      </Badge>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <FolderKanban className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">
                    Nenhum projeto pendente
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Card: Status dos Projetos */}
          <Card className="rounded-2xl border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10">
                  <FolderKanban className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Status dos Projetos</CardTitle>
                  <CardDescription>Distribuição por status</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {statusStats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.status} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 ${stat.color}`} />
                        <span className="font-medium">{stat.status}</span>
                      </div>
                      <Badge variant="secondary" className="text-base font-semibold px-3">
                        {stat.total}
                      </Badge>
                    </div>
                  );
                })}
                
                {statusStats.every(s => s.total === 0) && (
                  <div className="text-center py-8">
                    <FolderKanban className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground">
                      Nenhum projeto cadastrado ainda
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Cards de Demandas */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Demandas</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="rounded-2xl border-border/50 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Total de Demandas</CardTitle>
              <FileText className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalDemandas}</div>
              <p className="text-xs text-muted-foreground">Demandas cadastradas</p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/50 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Colaboradores</CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalColaboradores}</div>
              <p className="text-xs text-muted-foreground">Pessoas na equipe</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Categorias */}
      <Card className="rounded-2xl border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle>Categorias Mais Populares</CardTitle>
          <CardDescription>Distribuição de demandas por categoria</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {categorias.map((cat) => (
              <div 
                key={cat.nome} 
                className="flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer"
                onClick={() => handleCategoryClick(cat.nome)}
              >
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <span className="font-medium">{cat.nome}</span>
                </div>
                <Badge variant="secondary" className="font-semibold">
                  {cat.total}
                </Badge>
              </div>
            ))}
            {categorias.length === 0 && (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  Nenhuma demanda cadastrada ainda
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Card de acesso rápido */}
      <Card className="rounded-2xl border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle>Acesso Rápido</CardTitle>
          <CardDescription>Navegue para outras seções do módulo</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/gestao-demandas/demandas"
              className="p-4 rounded-xl border border-border/50 hover:border-primary/50 hover:bg-accent transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50 group-hover:bg-blue-100 transition-colors">
                  <FolderKanban className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold">Demandas</h4>
                  <p className="text-xs text-muted-foreground">Gerenciar demandas</p>
                </div>
              </div>
            </a>

            <a
              href="/gestao-demandas/projetos"
              className="p-4 rounded-xl border border-border/50 hover:border-primary/50 hover:bg-accent transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-50 group-hover:bg-purple-100 transition-colors">
                  <FolderKanban className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h4 className="font-semibold">Projetos</h4>
                  <p className="text-xs text-muted-foreground">Gerenciar projetos</p>
                </div>
              </div>
            </a>

            <a
              href="/gestao-demandas"
              className="p-4 rounded-xl border border-border/50 hover:border-primary/50 hover:bg-accent transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-50 group-hover:bg-green-100 transition-colors">
                  <FolderKanban className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h4 className="font-semibold">Dashboard</h4>
                  <p className="text-xs text-muted-foreground">Visão geral</p>
                </div>
              </div>
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de Materiais por Categoria */}
      <Dialog open={!!selectedCategory} onOpenChange={() => setSelectedCategory(null)}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Materiais de Apoio - {selectedCategory}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {loadingMaterials ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Carregando materiais...</p>
              </div>
            ) : categoryMaterials.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  Nenhum material encontrado para esta categoria
                </p>
              </div>
            ) : (
              categoryMaterials.map((material) => {
                const Icon = getTipoIcon(material.tipo);
                const isExpanded = expandedMaterial === material.id;
                const previewText = material.conteudo_texto 
                  ? material.conteudo_texto.replace(/<[^>]*>/g, '').substring(0, 150) + '...'
                  : null;

                return (
                  <Card 
                    key={material.id} 
                    className={`p-4 transition-all cursor-pointer hover:shadow-md ${
                      isExpanded ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setExpandedMaterial(isExpanded ? null : material.id)}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <Icon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold">{material.titulo || "Sem título"}</h4>
                            <p className="text-sm text-muted-foreground">
                              Demanda: {material.demanda?.nome} • {material.demanda?.colaborador?.nome}
                            </p>
                            <Badge variant="outline" className="mt-1">
                              {material.tipo}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      {!isExpanded && previewText && (
                        <div className="pl-12">
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {previewText}
                          </p>
                          <Button
                            variant="link"
                            className="h-auto p-0 text-primary mt-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedMaterial(material.id);
                            }}
                          >
                            Ler mais →
                          </Button>
                        </div>
                      )}

                      {!isExpanded && material.conteudo_url && !previewText && (
                        <div className="pl-12">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(material.conteudo_url!, '_blank');
                            }}
                          >
                            <LinkIcon className="h-3 w-3 mr-2" />
                            Abrir conteúdo
                          </Button>
                        </div>
                      )}

                      {isExpanded && (
                        <div className="pl-12 space-y-4">
                          {material.conteudo_url && (
                            <div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(material.conteudo_url!, '_blank');
                                }}
                              >
                                <LinkIcon className="h-3 w-3 mr-2" />
                                Abrir link externo
                              </Button>
                            </div>
                          )}

                          {material.conteudo_texto && (
                            <div>
                              <div 
                                className="text-sm prose prose-sm max-w-none"
                                dangerouslySetInnerHTML={{ __html: material.conteudo_texto }}
                              />
                            </div>
                          )}

                          {material.observacoes && (
                            <div className="pt-3 border-t">
                              <p className="text-xs font-semibold text-foreground mb-1">
                                Observações:
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {material.observacoes}
                              </p>
                            </div>
                          )}

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedMaterial(null);
                            }}
                          >
                            ← Recolher
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
