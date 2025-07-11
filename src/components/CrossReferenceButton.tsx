import { Button } from "@/components/ui/button";
import { GitMerge } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";

export default function CrossReferenceButton() {
  const { crossReferenceData, messagesSent, returnData } = useData();
  const { toast } = useToast();

  // Função para normalizar telefones (mesma do contexto)
  const normalizePhone = (phone: string): string => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('55') && cleaned.length === 13) {
      return cleaned.substring(2);
    }
    return cleaned;
  };

  const handleCrossReference = () => {
    console.log('=== INICIANDO DEBUG DO CRUZAMENTO ===');
    console.log('Messages sent:', messagesSent.length);
    console.log('Return data:', returnData.length);
    
    if (messagesSent.length === 0) {
      toast({
        title: "Erro",
        description: "Nenhuma mensagem de envio encontrada. Processe primeiro a base de disparos.",
        variant: "destructive",
      });
      return;
    }

    if (returnData.length === 0) {
      toast({
        title: "Erro", 
        description: "Nenhum dado de retorno encontrado. Importe e processe primeiro a base de retorno.",
        variant: "destructive",
      });
      return;
    }

    // Debug dos primeiros registros
    console.log('=== AMOSTRAS DOS DADOS ===');
    console.log('Primeira mensagem:', messagesSent[0]);
    console.log('Primeiro retorno:', returnData[0]);
    
    // Verificar normalização de telefones
    const samplePhone = messagesSent[0]?.telefone;
    const sampleReturnPhone = returnData[0]?.telefone;
    console.log('Telefone de envio:', samplePhone);
    console.log('Telefone de retorno:', sampleReturnPhone);
    console.log('Telefone normalizado (envio):', normalizePhone(samplePhone));
    console.log('Telefone normalizado (retorno):', normalizePhone(sampleReturnPhone));

    crossReferenceData();
    
    toast({
      title: "Cruzamento realizado!",
      description: "Verifique o console para detalhes do processo e atualize a página para ver os gráficos.",
    });
  };

  const hasData = messagesSent.length > 0 && returnData.length > 0;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Button
        onClick={handleCrossReference}
        disabled={!hasData}
        size="lg"
        className="shadow-lg bg-gradient-primary hover:scale-105 transition-all duration-300"
      >
        <GitMerge className="h-5 w-5 mr-2" />
        Cruzar Dados
      </Button>
    </div>
  );
}