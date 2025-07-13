import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function DataAtualizacao() {
  const { toast } = useToast();
  const [updateDate, setUpdateDate] = useState(localStorage.getItem('updateDate') || '');
  const [updateTime, setUpdateTime] = useState(localStorage.getItem('updateTime') || '');

  const handleUpdateDateTime = () => {
    localStorage.setItem('updateDate', updateDate);
    localStorage.setItem('updateTime', updateTime);
    toast({
      title: "Data de atualização salva",
      description: "A data será exibida no canto superior direito"
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg">
          <Clock className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Data de Atualização</h1>
          <p className="text-muted-foreground">Configure a data e hora de atualização do sistema</p>
        </div>
      </div>

      {/* Card Principal */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle>Configurar Data e Hora de Atualização</CardTitle>
          <CardDescription>
            Configure a data e hora que aparecerá no canto superior direito da tela
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="update-date">Data</Label>
              <Input
                id="update-date"
                type="date"
                value={updateDate}
                onChange={(e) => setUpdateDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="update-time">Hora</Label>
              <Input
                id="update-time"
                type="time"
                value={updateTime}
                onChange={(e) => setUpdateTime(e.target.value)}
              />
            </div>
          </div>
          
          <div className="pt-4">
            <Button onClick={handleUpdateDateTime} className="w-full md:w-auto">
              Salvar Data de Atualização
            </Button>
          </div>
          
          {/* Preview */}
          {(updateDate || updateTime) && (
            <div className="mt-6 p-4 bg-accent/50 rounded-lg">
              <div className="text-sm font-medium mb-2">Preview:</div>
              <div className="text-sm text-muted-foreground">
                {updateDate && new Date(updateDate).toLocaleDateString('pt-BR')}
                {updateDate && updateTime && ' às '}
                {updateTime}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}