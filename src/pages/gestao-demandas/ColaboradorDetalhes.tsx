import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { DemandaCard } from "./components/DemandaCard";
import { CreateDemandaDialog } from "./components/CreateDemandaDialog";

interface Colaborador {
  id: string;
  nome: string;
  cargo: string;
  foto_url: string | null;
}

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

export default function ColaboradorDetalhes() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [colaborador, setColaborador] = useState<Colaborador | null>(null);
  const [demandas, setDemandas] = useState<Demanda[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      const { data: colaboradorData, error: colaboradorError } = await (supabase as any)
        .from('colaboradores_demandas')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (colaboradorError) throw colaboradorError;
      setColaborador(colaboradorData as Colaborador);

      // Carregar demandas
      const { data: demandasData, error: demandasError } = await (supabase as any)
        .from('demandas_cobranca')
        .select('*')
        .eq('colaborador_id', id)
        .order('criticidade', { ascending: false });

      if (demandasError) throw demandasError;
      setDemandas(((demandasData as any) as Demanda[]) || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDemandaCreated = () => {
    loadData();
    setCreateDialogOpen(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  if (!colaborador) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Colaborador não encontrado.</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <Button
        variant="ghost"
        onClick={() => navigate('/gestao-demandas')}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Voltar
      </Button>

      <div className="flex items-center gap-6 mb-8">
        <div className="w-32 h-32 rounded-full overflow-hidden bg-muted flex items-center justify-center">
          {colaborador.foto_url ? (
            <img
              src={colaborador.foto_url}
              alt={colaborador.nome}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-6xl font-bold text-muted-foreground">
              {colaborador.nome.charAt(0)}
            </div>
          )}
        </div>
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-foreground">
            Demandas de {colaborador.nome}
          </h1>
          <p className="text-xl text-muted-foreground mt-2">{colaborador.cargo}</p>
        </div>
        <CreateDemandaDialog
          colaboradorId={id!}
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onDemandaCreated={handleDemandaCreated}
        />
      </div>

      <div className="border-b border-border mb-8" />

      {demandas.length === 0 ? (
        <Card className="p-12">
          <div className="flex flex-col items-center justify-center space-y-4">
            <p className="text-muted-foreground text-center">
              Nenhuma demanda cadastrada para este colaborador. Use o botão "Nova Demanda" acima para adicionar.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {demandas.map((demanda) => (
            <DemandaCard
              key={demanda.id}
              demanda={demanda}
              colaboradorId={id!}
              onUpdate={loadData}
            />
          ))}
        </div>
      )}
    </div>
  );
}
