import { Button } from "@/components/ui/button";
import { GitMerge } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";

export default function CrossReferenceButton() {
  const { crossReferenceData, messagesSent, returnData } = useData();
  const { toast } = useToast();

  const handleCrossReference = () => {
    if (messagesSent.length === 0) {
      toast({
        title: "Erro",
        description: "Nenhuma base de disparos encontrada. Importe primeiro a base de disparos.",
        variant: "destructive",
      });
      return;
    }

    if (returnData.length === 0) {
      toast({
        title: "Erro", 
        description: "Nenhuma base de retorno encontrada. Importe a base de retorno primeiro.",
        variant: "destructive",
      });
      return;
    }

    crossReferenceData();
    
    toast({
      title: "Cruzamento realizado!",
      description: "Os status de entrega foram atualizados com base no retorno de disparos.",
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