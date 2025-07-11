import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText,
  Download,
  Calendar,
  BarChart3,
  DollarSign
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";

export default function Reports() {
  const { messagesSent } = useData();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("report1");

  // Relatório 1: Faixas de 1 a 7 dias
  const generateReport1Data = () => {
    const days = [1, 2, 3, 4, 5, 6, 7];
    return days.map(day => {
      const messagesInDay = messagesSent.filter(msg => msg.atraso === day);
      const valorTotal = messagesInDay.reduce((sum, msg) => sum + msg.valorAtualizado, 0);
      const quantidade = messagesInDay.length;
      const ticketMedio = quantidade > 0 ? valorTotal / quantidade : 0;

      return {
        faixa: `${day} dia${day > 1 ? 's' : ''}`,
        quantidade,
        valorTotal,
        ticketMedio
      };
    });
  };

  // Relatório 2: Faixas de 8 a 350 dias
  const generateReport2Data = () => {
    const ranges = [
      { label: "8-20 dias", min: 8, max: 20 },
      { label: "22 dias", min: 22, max: 22 },
      { label: "24 dias", min: 24, max: 24 },
      { label: "26 dias", min: 26, max: 26 },
      { label: "28 dias", min: 28, max: 28 },
      { label: "30 dias", min: 30, max: 30 },
      { label: "31-60 dias", min: 31, max: 60 },
      { label: "61-90 dias", min: 61, max: 90 },
      { label: "91-120 dias", min: 91, max: 120 },
      { label: "121-350 dias", min: 121, max: 350 }
    ];

    return ranges.map(range => {
      const messagesInRange = messagesSent.filter(msg => 
        msg.atraso >= range.min && msg.atraso <= range.max
      );
      const valorTotal = messagesInRange.reduce((sum, msg) => sum + msg.valorAtualizado, 0);
      const quantidade = messagesInRange.length;
      const ticketMedio = quantidade > 0 ? valorTotal / quantidade : 0;

      return {
        faixa: range.label,
        quantidade,
        valorTotal,
        ticketMedio
      };
    });
  };

  const exportReport = (reportData: any[], reportName: string) => {
    if (reportData.length === 0) {
      toast({
        title: "Nenhum dado para exportar",
        description: "Não há dados suficientes para gerar o relatório.",
        variant: "destructive",
      });
      return;
    }

    const headers = ["Faixa", "Quantidade de Disparos", "Valor Total", "Ticket Médio"];
    const csvContent = [
      headers.join(","),
      ...reportData.map(row => [
        row.faixa,
        row.quantidade,
        row.valorTotal.toFixed(2),
        row.ticketMedio.toFixed(2)
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${reportName}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: "Relatório exportado",
      description: `${reportName} foi exportado com sucesso.`,
    });
  };

  const exportRegistroEnvio = () => {
    if (messagesSent.length === 0) {
      toast({
        title: "Nenhum dado para exportar",
        description: "Não há mensagens para gerar o registro de envio.",
        variant: "destructive",
      });
      return;
    }

    const headers = ["CPF/CNPJ", "CONTRATO", "DATA E HORA", "EVENTO", "DESCRIÇÃO", "OPERADOR"];
    const csvContent = [
      headers.join(","),
      ...messagesSent.map(msg => [
        msg.cpfCnpjDisparo,
        msg.contrato,
        new Date().toLocaleString('pt-BR'),
        "Envio em massa de WhatsApp",
        "",
        ""
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `registro_envio_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: "Registro de envio exportado",
      description: `Arquivo com ${messagesSent.length} registros foi exportado.`,
    });
  };

  const report1Data = generateReport1Data();
  const report2Data = generateReport2Data();

  const ReportTable = ({ data, title }: { data: any[], title: string }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="text-center p-4 bg-background/30 rounded-lg">
          <p className="text-2xl font-bold text-primary">
            {data.reduce((sum, item) => sum + item.quantidade, 0).toLocaleString()}
          </p>
          <p className="text-sm text-muted-foreground">Total de Disparos</p>
        </div>
        <div className="text-center p-4 bg-background/30 rounded-lg">
          <p className="text-2xl font-bold text-success">
            R$ {data.reduce((sum, item) => sum + item.valorTotal, 0).toLocaleString()}
          </p>
          <p className="text-sm text-muted-foreground">Valor Total</p>
        </div>
        <div className="text-center p-4 bg-background/30 rounded-lg">
          <p className="text-2xl font-bold text-warning">
            R$ {data.length > 0 ? (data.reduce((sum, item) => sum + item.ticketMedio, 0) / data.length).toLocaleString() : '0'}
          </p>
          <p className="text-sm text-muted-foreground">Ticket Médio</p>
        </div>
      </div>

      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="p-4 bg-background/30 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <Badge variant="outline" className="font-mono">
                {item.faixa}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {item.quantidade} disparos
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Quantidade</p>
                <p className="font-semibold">{item.quantidade}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Valor Total</p>
                <p className="font-semibold">R$ {item.valorTotal.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Ticket Médio</p>
                <p className="font-semibold">R$ {item.ticketMedio.toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Relatórios Exportáveis
          </h1>
          <p className="text-muted-foreground">
            Gere relatórios detalhados por faixa de atraso e registros de envio
          </p>
        </div>
        <Button onClick={exportRegistroEnvio} disabled={messagesSent.length === 0}>
          <Download className="h-4 w-4 mr-2" />
          Registro de Envio
        </Button>
      </div>

      {/* Export Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200 cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Relatório 1-7 dias</h3>
                <p className="text-sm text-muted-foreground">Faixas diárias</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => exportReport(report1Data, "relatorio_1_7_dias")}
              className="w-full"
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200 cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-success/10 rounded-lg">
                <BarChart3 className="h-5 w-5 text-success" />
              </div>
              <div>
                <h3 className="font-semibold">Relatório 8-350 dias</h3>
                <p className="text-sm text-muted-foreground">Faixas estendidas</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => exportReport(report2Data, "relatorio_8_350_dias")}
              className="w-full"
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200 cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-warning/10 rounded-lg">
                <FileText className="h-5 w-5 text-warning" />
              </div>
              <div>
                <h3 className="font-semibold">Registro de Envio</h3>
                <p className="text-sm text-muted-foreground">Log completo</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={exportRegistroEnvio}
              className="w-full"
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Visualização dos Relatórios
          </CardTitle>
          <CardDescription>
            Analise os dados antes de exportar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="report1">Relatório 1-7 dias</TabsTrigger>
              <TabsTrigger value="report2">Relatório 8-350 dias</TabsTrigger>
            </TabsList>
            
            <TabsContent value="report1" className="mt-6">
              <ReportTable data={report1Data} title="Faixas de 1 a 7 dias" />
            </TabsContent>
            
            <TabsContent value="report2" className="mt-6">
              <ReportTable data={report2Data} title="Faixas de 8 a 350 dias" />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}