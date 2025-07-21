import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  MessageSquare, 
  Search, 
  Filter,
  Download,
  CheckCircle,
  AlertTriangle,
  Clock
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";

type DelayRange = "1-7" | "8-30" | "31-60" | "61-120" | "121+";

export default function Messages() {
  const { messagesSent } = useData();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedDelayRanges, setSelectedDelayRanges] = useState<DelayRange[]>([]);

  // Helper function to check if delay is in selected ranges
  const isDelayInSelectedRanges = (delay: number): boolean => {
    if (selectedDelayRanges.length === 0) return true; // Se nenhuma faixa selecionada, mostrar todos
    
    return selectedDelayRanges.some(range => {
      switch (range) {
        case "1-7":
          return delay >= 1 && delay <= 7;
        case "8-30":
          return delay >= 8 && delay <= 30;
        case "31-60":
          return delay >= 31 && delay <= 60;
        case "61-120":
          return delay >= 61 && delay <= 120;
        case "121+":
          return delay >= 121;
        default:
          return false;
      }
    });
  };

  const filteredMessages = messagesSent.filter(message => {
    const matchesSearch = !searchTerm || 
      message.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.telefone.includes(searchTerm) ||
      message.contrato.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || message.status === statusFilter;
    const matchesDelayRange = isDelayInSelectedRanges(message.atraso);
    
    return matchesSearch && matchesStatus && matchesDelayRange;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Entregue':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'Falha':
        return <AlertTriangle className="h-4 w-4 text-danger" />;
      default:
        return <Clock className="h-4 w-4 text-warning" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Entregue':
        return 'default' as const;
      case 'Falha':
        return 'destructive' as const;
      default:
        return 'secondary' as const;
    }
  };

  const exportMessages = () => {
    if (filteredMessages.length === 0) {
      toast({
        title: "Nenhum dado para exportar",
        description: "Não há mensagens para exportar.",
        variant: "destructive",
      });
      return;
    }

    const headers = [
      "Cliente", "CPF/CNPJ", "Contrato", "Telefone", "Score WhatsApp", 
      "Atraso", "Valor", "Data Envio", "Status", "Telefone Válido", 
      "Possui WhatsApp", "Tipo Linha"
    ];

    const csvContent = [
      headers.join(","),
      ...filteredMessages.map(msg => [
        msg.cliente,
        msg.cpfCnpjDisparo,
        msg.contrato,
        msg.telefone,
        msg.scoreWhatsapp,
        msg.atraso,
        msg.valorAtualizado,
        new Date(msg.dataEnvio).toLocaleDateString('pt-BR') + ' ' + 
        new Date(msg.dataEnvio).toLocaleTimeString('pt-BR'),
        msg.status,
        msg.telefoneValido ? 'Sim' : 'Não',
        msg.possuiWhatsapp ? 'Sim' : 'Não',
        msg.tipoLinha || 'N/A'
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `mensagens_enviadas_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: "Exportação concluída",
      description: `${filteredMessages.length} mensagens exportadas com sucesso.`,
    });
  };

  const stats = [
    {
      title: "Total de Mensagens",
      value: messagesSent.length,
      color: "text-primary"
    },
    {
      title: "Entregues",
      value: messagesSent.filter(m => m.status === 'Entregue').length,
      color: "text-success"
    },
    {
      title: "Pendentes",
      value: messagesSent.filter(m => m.status === 'Enviado').length,
      color: "text-warning"
    },
    {
      title: "Falhas",
      value: messagesSent.filter(m => m.status === 'Falha').length,
      color: "text-danger"
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Mensagens Enviadas
          </h1>
          <p className="text-muted-foreground">
            Visualize e gerencie todas as mensagens processadas
          </p>
        </div>
        <Button onClick={exportMessages} disabled={filteredMessages.length === 0}>
          <Download className="h-4 w-4 mr-2" />
          Exportar
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-gradient-card border-0 shadow-custom-sm">
            <CardContent className="p-4">
              <div className="text-center">
                <p className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Buscar</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cliente, telefone ou contrato..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filtrar por status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="Enviado">Enviado</SelectItem>
                  <SelectItem value="Entregue">Entregue</SelectItem>
                  <SelectItem value="Falha">Falha</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Filtros por Faixa de Dias em Atraso */}
          <div className="space-y-3 border-t pt-4">
            <label className="text-sm font-medium">Faixa de Dias em Atraso</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { value: "1-7" as DelayRange, label: "1–7 dias", count: messagesSent.filter(m => m.atraso >= 1 && m.atraso <= 7).length },
                { value: "8-30" as DelayRange, label: "8–30 dias", count: messagesSent.filter(m => m.atraso >= 8 && m.atraso <= 30).length },
                { value: "31-60" as DelayRange, label: "31–60 dias", count: messagesSent.filter(m => m.atraso >= 31 && m.atraso <= 60).length },
                { value: "61-120" as DelayRange, label: "61–120 dias", count: messagesSent.filter(m => m.atraso >= 61 && m.atraso <= 120).length },
                { value: "121+" as DelayRange, label: "121+ dias", count: messagesSent.filter(m => m.atraso >= 121).length }
              ].map((range) => (
                <div key={range.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`delay-${range.value}`}
                    checked={selectedDelayRanges.includes(range.value)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedDelayRanges(prev => [...prev, range.value]);
                      } else {
                        setSelectedDelayRanges(prev => prev.filter(r => r !== range.value));
                      }
                    }}
                  />
                  <label
                    htmlFor={`delay-${range.value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {range.label}
                    <span className="ml-1 text-xs text-muted-foreground">({range.count})</span>
                  </label>
                </div>
              ))}
            </div>
            {selectedDelayRanges.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-muted-foreground">Filtros ativos:</span>
                {selectedDelayRanges.map((range) => (
                  <Badge key={range} variant="secondary" className="text-xs">
                    {range === "121+" ? "121+ dias" : `${range} dias`}
                  </Badge>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDelayRanges([])}
                  className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  Limpar
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Messages Table */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Lista de Mensagens
          </CardTitle>
          <CardDescription>
            {filteredMessages.length} de {messagesSent.length} mensagens
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredMessages.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {messagesSent.length === 0 
                  ? "Nenhuma mensagem foi processada ainda." 
                  : "Nenhuma mensagem encontrada com os filtros aplicados."
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Telefone</TableHead>
                    <TableHead>Contrato</TableHead>
                    <TableHead>Atraso (dias)</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Data Envio</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>WhatsApp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMessages.map((message) => (
                    <TableRow key={message.id}>
                      <TableCell className="font-medium">
                        <div>
                          <p>{message.cliente}</p>
                          <p className="text-xs text-muted-foreground">
                            {message.cpfCnpjDisparo}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm">{message.telefone}</span>
                          {message.telefoneValido !== undefined && (
                            <Badge 
                              variant={message.telefoneValido ? "default" : "destructive"}
                              className="text-xs"
                            >
                              {message.telefoneValido ? "Válido" : "Inválido"}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">{message.contrato}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={message.atraso > 90 ? "destructive" : message.atraso > 30 ? "secondary" : "outline"}
                          className="font-mono"
                        >
                          {message.atraso}d
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono">
                        R$ {message.valorAtualizado.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm">
                        {(() => {
                          const date = new Date(message.dataEnvio);
                          if (isNaN(date.getTime())) {
                            return 'Data inválida';
                          }
                          return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          });
                        })()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(message.status)}
                          <Badge variant={getStatusVariant(message.status)}>
                            {message.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge 
                            variant="outline" 
                            className="text-xs w-fit"
                          >
                            Score: {message.scoreWhatsapp}
                          </Badge>
                          {message.possuiWhatsapp !== undefined && (
                            <Badge 
                              variant={message.possuiWhatsapp ? "default" : "secondary"}
                              className="text-xs w-fit"
                            >
                              {message.possuiWhatsapp ? "Tem WPP" : "Sem WPP"}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}