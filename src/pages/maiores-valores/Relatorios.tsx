import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, Eye, Filter, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function MaioresValoresRelatorios() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tipoRelatorio, setTipoRelatorio] = useState<string>("");
  const [periodo, setPeriodo] = useState<string>("");
  
  if (!user) {
    return null;
  }

  const relatoriosDisponiveis = [
    {
      title: "Ranking de Maiores Valores",
      description: "Lista dos clientes com maiores valores em aberto",
      icon: FileText
    },
    {
      title: "Concentração de Carteira",
      description: "Análise de concentração por faixas de valor",
      icon: FileText
    },
    {
      title: "Evolução Temporal",
      description: "Evolução dos maiores valores ao longo do tempo",
      icon: FileText
    },
    {
      title: "Análise Setorial",
      description: "Distribuição de maiores valores por setor",
      icon: FileText
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header com botão voltar */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/maiores-valores')} className="flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Relatórios Especializados - Maiores Valores
          </h1>
          <p className="text-muted-foreground">
            Gere relatórios específicos para análise de maiores valores
          </p>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros para Relatórios
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Tipo de Relatório</label>
              <Select value={tipoRelatorio} onValueChange={setTipoRelatorio}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ranking">Ranking de Valores</SelectItem>
                  <SelectItem value="concentracao">Concentração</SelectItem>
                  <SelectItem value="evolucao">Evolução Temporal</SelectItem>
                  <SelectItem value="setorial">Análise Setorial</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Período</label>
              <Select value={periodo} onValueChange={setPeriodo}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="atual">Posição Atual</SelectItem>
                  <SelectItem value="30dias">Últimos 30 dias</SelectItem>
                  <SelectItem value="90dias">Últimos 90 dias</SelectItem>
                  <SelectItem value="anual">Último ano</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button className="w-full">Aplicar Filtros</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Relatórios */}
      <div className="grid md:grid-cols-2 gap-6">
        {relatoriosDisponiveis.map((relatorio, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <relatorio.icon className="w-5 h-5" />
                {relatorio.title}
              </CardTitle>
              <CardDescription>
                {relatorio.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Visualizar
                </Button>
                <Button size="sm" className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}