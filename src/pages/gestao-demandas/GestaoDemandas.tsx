import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { CreateColaboradorDialog } from "./components/CreateColaboradorDialog";

interface Colaborador {
  id: string;
  nome: string;
  cargo: string;
  foto_url: string | null;
}

export default function GestaoDemandas() {
  const navigate = useNavigate();
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    loadColaboradores();
  }, []);

  const loadColaboradores = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('colaboradores_demandas')
        .select('*')
        .order('nome');

      if (error) throw error;
      setColaboradores((data as any) || []);
    } catch (error) {
      console.error('Erro ao carregar colaboradores:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os colaboradores.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleColaboradorClick = (id: string) => {
    navigate(`/gestao-demandas/colaborador/${id}`);
  };

  const handleColaboradorCreated = () => {
    loadColaboradores();
    setCreateDialogOpen(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Gestão de Demandas — Cobrança</h1>
          <p className="text-muted-foreground mt-2">Gerencie as demandas e responsáveis da equipe</p>
        </div>
        <CreateColaboradorDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onColaboradorCreated={handleColaboradorCreated}
        />
      </div>

      {colaboradores.length === 0 ? (
        <Card className="p-12">
          <CardContent className="flex flex-col items-center justify-center space-y-4">
            <p className="text-muted-foreground text-center">
              Nenhum colaborador cadastrado ainda. Clique no botão "Adicionar Colaborador" acima para começar.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {colaboradores.map((colaborador) => (
            <Card
              key={colaborador.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => handleColaboradorClick(colaborador.id)}
            >
              <CardContent className="p-6 flex flex-col items-center space-y-4">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-muted flex items-center justify-center">
                  {colaborador.foto_url ? (
                    <img
                      src={colaborador.foto_url}
                      alt={colaborador.nome}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-4xl font-bold text-muted-foreground">
                      {colaborador.nome.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <h3 className="font-semibold text-foreground">{colaborador.nome}</h3>
                  <p className="text-sm text-muted-foreground">{colaborador.cargo}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
