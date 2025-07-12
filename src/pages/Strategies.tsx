import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Filter, Download, Play, Phone, Settings, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const availableFilters = [
  { id: "atraso", label: "Atraso", required: false },
  { id: "cpfCnpj", label: "Cpf/Cnpj", required: false },
  { id: "cliente", label: "Cliente", required: false },
  { id: "contrato", label: "Contrato", required: false },
  { id: "vencimento", label: "Vencimento", required: false },
  { id: "valor", label: "Valor", required: false },
  { id: "riscoTotal", label: "Risco Total", required: false },
  { id: "scoreWhatsapp", label: "Score Whatsapp", required: false },
  { id: "telefone", label: "Telefone", required: true },
  { id: "valorAtualizado", label: "Valor Atualizado", required: false },
  { id: "valorAtualizadoRiscoTotal", label: "Valor Atualizado Risco Total", required: false },
  { id: "cpfCnpjDisparo", label: "Cpf/Cnpj Disparo", required: false },
  { id: "valorMenos30", label: "Valor -30%", required: false },
  { id: "riscoTotalMenos30", label: "Risco Total -30%", required: false }
];

const Strategies = () => {
  const [selectedFilters, setSelectedFilters] = useState<string[]>(["telefone"]);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [strategyName, setStrategyName] = useState("");
  const [valorMinimo, setValorMinimo] = useState("");
  const [valorMaximo, setValorMaximo] = useState("");
  const { toast } = useToast();

  // Dados de exemplo para o relatório
  const reportData = [
    {
      telefone: "+5511999999999",
      cliente: "João Silva",
      cpfCnpj: "123.456.789-00",
      atraso: 15,
      valor: 1500.00,
      scoreWhatsapp: 95
    },
    {
      telefone: "+5511888888888",
      cliente: "Maria Santos",
      cpfCnpj: "987.654.321-00",
      atraso: 30,
      valor: 2500.00,
      scoreWhatsapp: 88
    },
    {
      telefone: "+5511777777777",
      cliente: "Pedro Oliveira",
      cpfCnpj: "456.789.123-00",
      atraso: 7,
      valor: 800.00,
      scoreWhatsapp: 92
    }
  ];

  const handleFilterToggle = (filterId: string) => {
    const filter = availableFilters.find(f => f.id === filterId);
    if (filter?.required) return; // Não permite desmarcar campos obrigatórios

    setSelectedFilters(prev => 
      prev.includes(filterId) 
        ? prev.filter(id => id !== filterId)
        : [...prev, filterId]
    );
  };

  const generateReport = () => {
    if (!selectedFilters.includes("telefone")) {
      toast({
        title: "Erro",
        description: "O campo Telefone é obrigatório",
        variant: "destructive"
      });
      return;
    }

    if (!strategyName.trim()) {
      toast({
        title: "Erro", 
        description: "Digite um nome para a estratégia",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Relatório gerado",
      description: `Estratégia "${strategyName}" criada com ${selectedFilters.length} filtros`
    });
  };

  const exportReport = () => {
    toast({
      title: "Exportando...",
      description: "Relatório será baixado em breve"
    });
  };

  const getSelectedFilterData = () => {
    let filteredData = reportData;

    // Aplicar filtro de valor se definido
    if (valorMinimo || valorMaximo) {
      filteredData = filteredData.filter(row => {
        const valor = row.valor;
        const minimo = valorMinimo ? parseFloat(valorMinimo) : 0;
        const maximo = valorMaximo ? parseFloat(valorMaximo) : Infinity;
        return valor >= minimo && valor <= maximo;
      });
    }

    return filteredData.map(row => {
      const filteredRow: Record<string, any> = {};
      selectedFilters.forEach(filterId => {
        const filter = availableFilters.find(f => f.id === filterId);
        if (filter) {
          // Mapear os IDs para os dados reais
          switch (filterId) {
            case "telefone":
              filteredRow[filter.label] = row.telefone;
              break;
            case "cliente":
              filteredRow[filter.label] = row.cliente;
              break;
            case "cpfCnpj":
              filteredRow[filter.label] = row.cpfCnpj;
              break;
            case "atraso":
              filteredRow[filter.label] = row.atraso;
              break;
            case "valor":
              filteredRow[filter.label] = row.valor;
              break;
            case "scoreWhatsapp":
              filteredRow[filter.label] = row.scoreWhatsapp;
              break;
            default:
              filteredRow[filter.label] = "-";
          }
        }
      });
      return filteredRow;
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Estratégias Personalizadas</h1>
          <p className="text-muted-foreground">
            Monte relatórios personalizados com filtros configuráveis
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportReport}>
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Button className="bg-gradient-primary text-white shadow-custom-md hover:scale-105 transition-all duration-300" onClick={generateReport}>
            <Play className="w-4 h-4 mr-2" />
            Gerar Relatório
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuração de Filtros */}
        <div className="lg:col-span-1">
          <Card className="bg-card/80 backdrop-blur-xl border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Configurar Filtros
              </CardTitle>
              <CardDescription>
                Selecione os campos para o relatório personalizado
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="strategy-name">Nome da Estratégia</Label>
                <Input
                  id="strategy-name"
                  placeholder="Ex: Estratégia Atraso Alto"
                  value={strategyName}
                  onChange={(e) => setStrategyName(e.target.value)}
                  className="mt-1"
                />
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-3">Campos Disponíveis</h3>
                <div className="space-y-3">
                  {availableFilters.map((filter) => (
                    <div key={filter.id} className="flex items-center space-x-3">
                      <Checkbox
                        id={filter.id}
                        checked={selectedFilters.includes(filter.id)}
                        onCheckedChange={() => handleFilterToggle(filter.id)}
                        disabled={filter.required}
                      />
                      <Label
                        htmlFor={filter.id}
                        className={`text-sm ${filter.required ? 'font-semibold text-primary' : ''}`}
                      >
                        {filter.label}
                        {filter.required && (
                          <Badge variant="destructive" className="ml-2 text-xs">
                            <Phone className="w-3 h-3 mr-1" />
                            Obrigatório
                          </Badge>
                        )}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Valor Desejado
                </h3>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="valor-minimo" className="text-sm">Valor Mínimo</Label>
                    <Input
                      id="valor-minimo"
                      type="number"
                      placeholder="Ex: 1000"
                      value={valorMinimo}
                      onChange={(e) => setValorMinimo(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="valor-maximo" className="text-sm">Valor Máximo</Label>
                    <Input
                      id="valor-maximo"
                      type="number"
                      placeholder="Ex: 5000"
                      value={valorMaximo}
                      onChange={(e) => setValorMaximo(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  {(valorMinimo || valorMaximo) && (
                    <Badge variant="outline" className="flex items-center gap-1 w-fit">
                      <DollarSign className="w-3 h-3" />
                      {valorMinimo && valorMaximo 
                        ? `R$ ${valorMinimo} - R$ ${valorMaximo}`
                        : valorMinimo 
                          ? `Acima de R$ ${valorMinimo}`
                          : `Até R$ ${valorMaximo}`
                      }
                    </Badge>
                  )}
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-3">Filtros Ativos</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedFilters.map((filterId) => {
                    const filter = availableFilters.find(f => f.id === filterId);
                    return filter ? (
                      <Badge
                        key={filterId}
                        variant={filter.required ? "default" : "secondary"}
                        className={filter.required ? "bg-primary text-primary-foreground" : ""}
                      >
                        {filter.label}
                        {filter.required && <Phone className="w-3 h-3 ml-1" />}
                      </Badge>
                    ) : null;
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Visualização do Relatório */}
        <div className="lg:col-span-2">
          <Card className="bg-card/80 backdrop-blur-xl border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Prévia do Relatório
              </CardTitle>
              <CardDescription>
                Visualização dos dados com os filtros selecionados
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedFilters.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">
                      {getSelectedFilterData().length} registros encontrados
                    </Badge>
                    <Badge variant="secondary">
                      {selectedFilters.length} campos selecionados
                    </Badge>
                  </div>

                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {selectedFilters.map((filterId) => {
                            const filter = availableFilters.find(f => f.id === filterId);
                            return filter ? (
                              <TableHead key={filterId} className="whitespace-nowrap">
                                {filter.label}
                                {filter.required && <span className="text-primary ml-1">*</span>}
                              </TableHead>
                            ) : null;
                          })}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {getSelectedFilterData().map((row, index) => (
                          <TableRow key={index}>
                            {Object.values(row).map((value, cellIndex) => (
                              <TableCell key={cellIndex} className="whitespace-nowrap">
                                {typeof value === 'number' && value > 1000 
                                  ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                                  : value
                                }
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Selecione pelo menos um filtro para gerar o relatório
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Strategies;