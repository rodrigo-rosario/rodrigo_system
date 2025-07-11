import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, Filter, Download, Send } from "lucide-react";

// Configuração de parâmetros por dia
const dispatchConfig = {
  "d1, d2, d7": ["Telefone", "Nome", "Vencimento"],
  "d3, d5, d9-d12, d14-d20, d22, d26, d28": ["Telefone", "Nome"],
  "d4, d6, d8": ["Telefone", "Nome", "Risco Total"],
  "d13": ["Telefone", "CPF/CNPJ DISPARO", "Nome"],
  "d24": ["Telefone", "Nome", "CPF/CNPJ DISPARO"],
  "d30": ["Telefone", "Nome", "CPF/CNPJ DISPARO", "Valor"],
  "d31-60": ["Telefone", "Nome"],
  "d61-120": ["Telefone", "Nome", "CPF/CNPJ DISPARO", "Valor"]
};

const Dispatch = () => {
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [filterDelay, setFilterDelay] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Dados de exemplo
  const dispatchData = [
    { day: "d1", description: "Primeiro contato", parameters: ["Telefone", "Nome", "Vencimento"], count: 150 },
    { day: "d2", description: "Segundo contato", parameters: ["Telefone", "Nome", "Vencimento"], count: 120 },
    { day: "d3", description: "Terceiro contato", parameters: ["Telefone", "Nome"], count: 98 },
    { day: "d7", description: "Uma semana", parameters: ["Telefone", "Nome", "Vencimento"], count: 85 },
    { day: "d13", description: "Contato especial", parameters: ["Telefone", "CPF/CNPJ DISPARO", "Nome"], count: 65 },
    { day: "d30", description: "Um mês", parameters: ["Telefone", "Nome", "CPF/CNPJ DISPARO", "Valor"], count: 45 },
  ];

  const getParameterColor = (param: string) => {
    const colors = {
      "Telefone": "bg-blue-100 text-blue-800 border-blue-200",
      "Nome": "bg-green-100 text-green-800 border-green-200",
      "Vencimento": "bg-orange-100 text-orange-800 border-orange-200",
      "Risco Total": "bg-red-100 text-red-800 border-red-200",
      "CPF/CNPJ DISPARO": "bg-purple-100 text-purple-800 border-purple-200",
      "Valor": "bg-yellow-100 text-yellow-800 border-yellow-200"
    };
    return colors[param as keyof typeof colors] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Configuração de Disparo</h1>
          <p className="text-muted-foreground">
            Configure parâmetros de mensagem por dia de atraso (d1 a d120)
          </p>
        </div>
        <Button className="bg-gradient-primary text-white shadow-custom-md hover:scale-105 transition-all duration-300">
          <Send className="w-4 h-4 mr-2" />
          Executar Disparo
        </Button>
      </div>

      {/* Filtros */}
      <Card className="bg-card/80 backdrop-blur-xl border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros de Configuração
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="search">Buscar por dia</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  id="search"
                  placeholder="Ex: d1, d30, d61-120..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="delay-filter">Filtrar por atraso</Label>
              <Select value={filterDelay} onValueChange={setFilterDelay}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="early">Primeiros dias (d1-d7)</SelectItem>
                  <SelectItem value="medium">Período médio (d8-d30)</SelectItem>
                  <SelectItem value="late">Período tardio (d31-d120)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Exportar Config
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Configurações de Disparo */}
      <Card className="bg-card/80 backdrop-blur-xl border-border/50">
        <CardHeader>
          <CardTitle>Configurações por Dia de Atraso</CardTitle>
          <CardDescription>
            Parâmetros automáticos baseados no dia de atraso do cliente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Object.entries(dispatchConfig).map(([days, parameters], index) => (
              <div key={index} className="p-4 border border-border/30 rounded-xl bg-muted/20">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-foreground">{days}</h3>
                    <p className="text-sm text-muted-foreground">
                      Configuração automática para estes dias
                    </p>
                  </div>
                  <Badge variant="secondary">{parameters.length} parâmetros</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {parameters.map((param, paramIndex) => (
                    <Badge
                      key={paramIndex}
                      variant="outline"
                      className={getParameterColor(param)}
                    >
                      {param}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dados de Disparo */}
      <Card className="bg-card/80 backdrop-blur-xl border-border/50">
        <CardHeader>
          <CardTitle>Dados para Disparo</CardTitle>
          <CardDescription>
            Registros disponíveis para cada configuração de dia
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dia</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Parâmetros</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dispatchData.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Badge variant="outline" className="font-mono">
                      {item.day}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {item.parameters.map((param, paramIndex) => (
                        <Badge
                          key={paramIndex}
                          variant="secondary"
                          className="text-xs"
                        >
                          {param}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.count} registros</Badge>
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline">
                      <Send className="w-3 h-3 mr-1" />
                      Enviar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dispatch;