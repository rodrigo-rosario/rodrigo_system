import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useDisparos = () => {
  const { toast } = useToast();

  const registrarDisparo = async (
    cpfCnpj: string, 
    telefone: string, 
    evento: string = 'Envio em massa de WhatsApp'
  ) => {
    try {
      const { data, error } = await supabase
        .rpc('registrar_disparo', {
          p_cpf_cnpj: cpfCnpj,
          p_telefone: telefone,
          p_evento: evento
        });

      if (error) {
        console.error('Erro ao registrar disparo:', error);
        toast({
          title: "Erro",
          description: "Falha ao registrar disparo no histórico",
          variant: "destructive"
        });
        return null;
      }

      console.log('Disparo registrado com sucesso:', data);
      return data;
    } catch (error) {
      console.error('Erro inesperado ao registrar disparo:', error);
      toast({
        title: "Erro",
        description: "Erro inesperado ao registrar disparo",
        variant: "destructive"
      });
      return null;
    }
  };

  const buscarEstatisticasDisparo = async (cpfCnpj: string) => {
    try {
      const { data, error } = await supabase
        .rpc('get_disparos_stats_by_cpf', { cpf_search: cpfCnpj });

      if (error) {
        console.error('Erro ao buscar estatísticas:', error);
        return null;
      }

      return data && data.length > 0 ? data[0] : null;
    } catch (error) {
      console.error('Erro inesperado ao buscar estatísticas:', error);
      return null;
    }
  };

  const registrarDisparoLote = async (disparos: Array<{
    cpfCnpj: string;
    telefone: string;
    evento?: string;
  }>) => {
    try {
      const promises = disparos.map(disparo => 
        supabase.rpc('registrar_disparo', {
          p_cpf_cnpj: disparo.cpfCnpj,
          p_telefone: disparo.telefone,
          p_evento: disparo.evento || 'Envio em massa de WhatsApp'
        })
      );

      const results = await Promise.allSettled(promises);
      
      const sucessos = results.filter(result => result.status === 'fulfilled').length;
      const falhas = results.filter(result => result.status === 'rejected').length;

      toast({
        title: "Registro de Disparos",
        description: `${sucessos} disparos registrados com sucesso. ${falhas > 0 ? `${falhas} falhas.` : ''}`,
        variant: falhas > 0 ? "destructive" : "default"
      });

      return { sucessos, falhas };
    } catch (error) {
      console.error('Erro ao registrar lote de disparos:', error);
      toast({
        title: "Erro",
        description: "Erro ao registrar lote de disparos",
        variant: "destructive"
      });
      return { sucessos: 0, falhas: disparos.length };
    }
  };

  return {
    registrarDisparo,
    buscarEstatisticasDisparo,
    registrarDisparoLote
  };
};