import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Download, Eye, Filter, ArrowLeft, Edit2, Save, X, Plus, Palette, Share2, FileSpreadsheet, ImageIcon, FileType, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useMaioresValores } from "@/contexts/MaioresValoresContext";
import { useNavigate } from "react-router-dom";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';

// Tipo para os dados do cliente
interface ClienteData {
  id: string;
  status: string;
  cliente: string;
  cpf_cnpj: string;
  faixa1a7: number;
  faixa8a14: number;
  faixa15a21: number;
  faixa22a30: number;
  totalGeral: number;
  percentual: number;
  parecerCayena: string;
}

// Interface para configuração de status
interface StatusConfig {
  name: string;
  color: string;
  bgColor: string;
  textColor: string;
}

export default function MaioresValoresRelatorios() {
  const { user } = useAuth();
  const { data, updateHistoricoItem, deleteHistoricoItem, addHistoricoItem } = useMaioresValores();
  const navigate = useNavigate();
  const [dados, setDados] = useState<ClienteData[]>([]);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [editingParecer, setEditingParecer] = useState<string | null>(null);
  const [editingStatus, setEditingStatus] = useState<string | null>(null);
  const [editingValor, setEditingValor] = useState<string | null>(null);
  const [editingPercentual, setEditingPercentual] = useState<string | null>(null);
  const [tempParecer, setTempParecer] = useState<string>("");
  const [tempStatus, setTempStatus] = useState<string>("");
  const [tempValor, setTempValor] = useState<string>("");
  const [tempPercentual, setTempPercentual] = useState<string>("");
  const [editingWhatsAppMessage, setEditingWhatsAppMessage] = useState<boolean>(false);
  const [customWhatsAppMessage, setCustomWhatsAppMessage] = useState<string>("");
  const [showNewStatusInput, setShowNewStatusInput] = useState<string | null>(null);
  const [newStatusName, setNewStatusName] = useState<string>("");
  const [statusConfigs, setStatusConfigs] = useState<StatusConfig[]>([
    { name: "Atraso Cbaas", color: "destructive", bgColor: "#ef4444", textColor: "#ffffff" },
    { name: "Alteração Boleto", color: "warning", bgColor: "#f59e0b", textColor: "#000000" },
    { name: "Promessa PG", color: "secondary", bgColor: "#6b7280", textColor: "#ffffff" },
    { name: "Validando", color: "default", bgColor: "#3b82f6", textColor: "#ffffff" },
    { name: "Cob. Interno", color: "outline", bgColor: "#10b981", textColor: "#ffffff" }
  ]);
  const [managingColors, setManagingColors] = useState(false);
  const [filtroVisao, setFiltroVisao] = useState<string>("cayena");
  const [filtroFaixa, setFiltroFaixa] = useState<string>("");
  const [filtroStatus, setFiltroStatus] = useState<string>("");
  const [filtroCliente, setFiltroCliente] = useState<string>("");
  const [dadosManuais, setDadosManuais] = useState({
    clientes: 668,
    totalGeral: 1022557.12,
    faixa1a7: 714004.86,
    faixa8a14: 143081.04,
    faixa15a21: 93933.41,
    faixa22a30: 71537.81,
    percentual: 56
  });
  const [editingManual, setEditingManual] = useState(false);
  const [tempDadosManuais, setTempDadosManuais] = useState(dadosManuais);
  const tableRef = useRef<HTMLDivElement>(null);
  
  if (!user) {
    return null;
  }
  
  // Processar dados de importação para gerar relatório
  useEffect(() => {
    if (data && data.length > 0) {
      // Agrupar dados por cliente
      const clientesAgrupados = data.reduce((acc, item) => {
        const key = `${item.cpf_cnpj}|${item.cliente}`;
        if (!acc[key]) {
          acc[key] = {
            id: key,
            status: "", // Status inicial em branco conforme solicitado
            cliente: item.cliente,
            cpf_cnpj: item.cpf_cnpj,
            faixa1a7: 0,
            faixa8a14: 0,
            faixa15a21: 0,
            faixa22a30: 0,
            totalGeral: 0,
            percentual: 0,
            parecerCayena: ""
          };
        }
        
        // Calcular dias de atraso baseado no vencimento
        const vencimento = new Date(item.vencimento);
        const hoje = new Date();
        const diasAtraso = Math.floor((hoje.getTime() - vencimento.getTime()) / (1000 * 60 * 60 * 24));
        
        // Distribuir valores por faixa de atraso
        if (diasAtraso >= 1 && diasAtraso <= 7) {
          acc[key].faixa1a7 += item.valor;
        } else if (diasAtraso >= 8 && diasAtraso <= 14) {
          acc[key].faixa8a14 += item.valor;
        } else if (diasAtraso >= 15 && diasAtraso <= 21) {
          acc[key].faixa15a21 += item.valor;
        } else if (diasAtraso >= 22 && diasAtraso <= 30) {
          acc[key].faixa22a30 += item.valor;
        }
        
        acc[key].totalGeral += item.valor;
        return acc;
      }, {} as Record<string, ClienteData>);
      
      // Converter para array e calcular percentuais
      const totalGeral = Object.values(clientesAgrupados).reduce((sum, cliente) => sum + cliente.totalGeral, 0);
      const dadosProcessados = Object.values(clientesAgrupados)
        .filter(cliente => cliente.totalGeral > 0) // Filtrar apenas clientes com valores
        .map(cliente => ({
          ...cliente,
          percentual: totalGeral > 0 ? Math.round((cliente.totalGeral / totalGeral) * 100) : 0
        }))
        .sort((a, b) => b.totalGeral - a.totalGeral) // Ordenar por valor decrescente
        .slice(0, 20); // Pegar apenas os 20 maiores
      
      setDados(dadosProcessados);
    }
  }, [data]);

  const handleDeleteCliente = async (clienteId: string) => {
    try {
      setDados(prev => {
        const novosDados = prev.filter(item => item.id !== clienteId);
        const novoTotal = novosDados.reduce((sum, item) => sum + item.totalGeral, 0);
        
        // Recalcular percentuais
        return novosDados.map(item => ({
          ...item,
          percentual: novoTotal > 0 ? Math.round((item.totalGeral / novoTotal) * 100) : 0
        }));
      });
      
      toast({
        title: "Cliente removido",
        description: "Cliente removido do relatório e totais atualizados"
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível remover o cliente",
        variant: "destructive"
      });
    }
  };

  const handleEditParecer = (id: string, parecer: string) => {
    setEditingParecer(id);
    setTempParecer(parecer);
  };

  const handleSaveParecer = (id: string) => {
    setDados(prev => prev.map(item => 
      item.id === id ? { ...item, parecerCayena: tempParecer } : item
    ));
    setEditingParecer(null);
    setTempParecer("");
    toast({
      title: "Parecer atualizado",
      description: "O parecer foi salvo com sucesso"
    });
  };

  const handleCancelEditParecer = () => {
    setEditingParecer(null);
    setTempParecer("");
  };

  const handleEditStatus = (id: string, status: string) => {
    setEditingStatus(id);
    setTempStatus(status);
  };

  const handleSaveStatus = (id: string) => {
    setDados(prev => prev.map(item => 
      item.id === id ? { ...item, status: tempStatus } : item
    ));
    setEditingStatus(null);
    setTempStatus("");
    toast({
      title: "Status atualizado",
      description: "O status foi salvo com sucesso"
    });
  };

  const handleCancelEditStatus = () => {
    setEditingStatus(null);
    setTempStatus("");
    setShowNewStatusInput(null);
    setNewStatusName("");
    // Limpar outros estados de edição quando necessário
    setEditingValor(null);
    setEditingPercentual(null);
    setTempValor("");
    setTempPercentual("");
  };

  const handleEditValor = (id: string, valor: number) => {
    setEditingValor(id);
    setTempValor(valor.toString());
  };

  const handleSaveValor = (id: string) => {
    const novoValor = parseFloat(tempValor) || 0;
    setDados(prev => {
      const novosDados = prev.map(item => 
        item.id === id ? { ...item, totalGeral: novoValor } : item
      );
      
      // Recalcular percentuais após mudança do valor
      const novoTotal = novosDados.reduce((sum, item) => sum + item.totalGeral, 0);
      return novosDados.map(item => ({
        ...item,
        percentual: novoTotal > 0 ? Math.round((item.totalGeral / novoTotal) * 100) : 0
      }));
    });
    
    setEditingValor(null);
    setTempValor("");
    toast({
      title: "Valor atualizado",
      description: "O valor total foi salvo e percentuais recalculados"
    });
  };

  const handleCancelEditValor = () => {
    setEditingValor(null);
    setTempValor("");
  };

  const handleEditPercentual = (id: string, percentual: number) => {
    setEditingPercentual(id);
    setTempPercentual(percentual.toString());
  };

  const handleSavePercentual = (id: string) => {
    const novoPercentual = parseFloat(tempPercentual) || 0;
    setDados(prev => prev.map(item => 
      item.id === id ? { ...item, percentual: novoPercentual } : item
    ));
    setEditingPercentual(null);
    setTempPercentual("");
    toast({
      title: "Percentual atualizado",
      description: "O percentual foi salvo com sucesso"
    });
  };

  const handleCancelEditPercentual = () => {
    setEditingPercentual(null);
    setTempPercentual("");
  };

  const toggleEditMode = () => {
    // Se estiver ativando o modo de edição, não fazemos nada especial
    // Se estiver desativando, garantimos que todos os modos de edição são cancelados
    if (editMode) {
      setEditingParecer(null);
      setEditingStatus(null);
      setEditingValor(null);
      setEditingPercentual(null);
      setShowNewStatusInput(null);
      setTempParecer("");
      setTempStatus("");
      setTempValor("");
      setTempPercentual("");
    }
    setEditMode(!editMode);
    
    toast({
      title: editMode ? "Modo de edição desativado" : "Modo de edição ativado",
      description: editMode ? "Alterações canceladas" : "Você pode editar os campos diretamente na tabela"
    });
  };

  const saveAllChanges = () => {
    // Salvar todas as alterações e sair do modo de edição
    setEditMode(false);
    
    toast({
      title: "Alterações salvas",
      description: "Todos os dados foram atualizados com sucesso"
    });
  };

  const handleCreateNewStatus = (clienteId: string) => {
    if (newStatusName.trim()) {
      // Criar nova configuração de status com cor padrão
      const newConfig: StatusConfig = {
        name: newStatusName.trim(),
        color: "default",
        bgColor: "#3b82f6",
        textColor: "#ffffff"
      };
      
      setStatusConfigs(prev => [...prev, newConfig]);
      
      // Aplicar o novo status ao cliente
      setDados(prev => prev.map(item => 
        item.id === clienteId ? { ...item, status: newStatusName.trim() } : item
      ));
      
      setEditingStatus(null);
      setShowNewStatusInput(null);
      setNewStatusName("");
      
      toast({
        title: "Novo status criado",
        description: `Status "${newStatusName.trim()}" foi criado e aplicado`
      });
    }
  };

  const handleLimparFiltros = () => {
    setFiltroVisao("cayena");
    setFiltroFaixa("");
    setFiltroStatus("");
    setFiltroCliente("");
    toast({
      title: "Filtros limpos",
      description: "Todos os filtros foram resetados"
    });
  };

  const getStatusConfig = (status: string): StatusConfig => {
    const config = statusConfigs.find(s => s.name === status);
    return config || {
      name: status,
      color: "default",
      bgColor: "#6b7280",
      textColor: "#ffffff"
    };
  };

  const updateStatusColor = (statusName: string, bgColor: string, textColor: string) => {
    setStatusConfigs(prev => prev.map(config => 
      config.name === statusName 
        ? { ...config, bgColor, textColor }
        : config
    ));
    
    toast({
      title: "Cor atualizada",
      description: `Cores do status "${statusName}" foram atualizadas`
    });
  };

  const handleEditManual = () => {
    setEditingManual(true);
    setTempDadosManuais(dadosManuais);
  };

  const handleSaveManual = () => {
    setDadosManuais(tempDadosManuais);
    setEditingManual(false);
    toast({
      title: "Dados atualizados",
      description: "As informações manuais foram salvas com sucesso"
    });
  };

  const handleCancelEditManual = () => {
    setEditingManual(false);
    setTempDadosManuais(dadosManuais);
  };

  const updateTempManual = (field: keyof typeof dadosManuais, value: string) => {
    setTempDadosManuais(prev => ({
      ...prev,
      [field]: field === 'clientes' || field === 'percentual' ? parseInt(value) || 0 : parseFloat(value) || 0
    }));
  };

  const exportToPDF = () => {
    const doc = new jsPDF('landscape');
    
    // Título
    doc.setFontSize(18);
    doc.text('Relatório de Maiores Valores', 14, 20);
    doc.setFontSize(12);
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 14, 30);

    // Tabela principal - formatada como planilha Excel
    const tableData = dados.map(item => [
      item.status || '',
      item.cliente || '',
      item.cpf_cnpj || '',
      item.faixa1a7 > 0 ? `R$ ${item.faixa1a7.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'R$ 0,00',
      item.faixa8a14 > 0 ? `R$ ${item.faixa8a14.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'R$ 0,00',
      item.faixa15a21 > 0 ? `R$ ${item.faixa15a21.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'R$ 0,00',
      item.faixa22a30 > 0 ? `R$ ${item.faixa22a30.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'R$ 0,00',
      `R$ ${item.totalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      `${item.percentual}%`,
      item.parecerCayena || ''
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Status', 'Cliente', 'CPF/CNPJ', '1 a 7 dias', '8 a 14 dias', '15 a 21 dias', '22 a 30 dias', 'Total Geral', '%TT', 'Parecer Cayena']],
      body: tableData,
      styles: { 
        fontSize: 7, 
        cellPadding: 3,
        halign: 'center',
        valign: 'middle'
      },
      columnStyles: {
        0: { cellWidth: 25, halign: 'center' },
        1: { cellWidth: 35, halign: 'left' },
        2: { cellWidth: 25, halign: 'center' },
        3: { cellWidth: 25, halign: 'right' },
        4: { cellWidth: 25, halign: 'right' },
        5: { cellWidth: 25, halign: 'right' },
        6: { cellWidth: 25, halign: 'right' },
        7: { cellWidth: 30, halign: 'right' },
        8: { cellWidth: 15, halign: 'center' },
        9: { cellWidth: 40, halign: 'left' }
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      }
    });

    // Dados manuais se filtro for Cayena - formatados como Excel
    if (filtroVisao === "cayena") {
      const finalY = (doc as any).lastAutoTable.finalY + 20;
      
      doc.setFontSize(14);
      doc.text('Informações Manuais - Clientes com saldo menor que 10k', 14, finalY);
      
      const manualData = [[
        `${dadosManuais.clientes} clientes com vencidos total menor que 10k`,
        `R$ ${dadosManuais.faixa1a7.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        `R$ ${dadosManuais.faixa8a14.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        `R$ ${dadosManuais.faixa15a21.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        `R$ ${dadosManuais.faixa22a30.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        `R$ ${dadosManuais.totalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        `${dadosManuais.percentual}%`
      ]];

      autoTable(doc, {
        startY: finalY + 10,
        head: [['Descrição', '1 a 7', '8 a 14', '15 a 21', '22 a 30', 'Total Geral', '%TT']],
        body: manualData,
        styles: { fontSize: 8, cellPadding: 2 }
      });
    }

    doc.save(`relatorio-maiores-valores-${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.pdf`);
    
    toast({
      title: "PDF exportado",
      description: "Relatório exportado com sucesso!"
    });
  };

  const exportToPNG = async () => {
    if (tableRef.current) {
      try {
        // Ocultar botões de ação antes da captura
        const actionButtons = tableRef.current.querySelectorAll('[data-export-hide]');
        actionButtons.forEach(button => {
          (button as HTMLElement).style.display = 'none';
        });

        const canvas = await html2canvas(tableRef.current, {
          backgroundColor: 'white',
          scale: 4, // Aumentado para melhor qualidade
          useCORS: true,
          allowTaint: true,
          width: tableRef.current.scrollWidth,
          height: tableRef.current.scrollHeight,
          logging: false,
          imageTimeout: 0,
          removeContainer: true
        });
        
        // Restaurar botões após captura
        actionButtons.forEach(button => {
          (button as HTMLElement).style.display = '';
        });

        const link = document.createElement('a');
        link.download = `relatorio-maiores-valores-${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.png`;
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();
        
        toast({
          title: "PNG exportado",
          description: "Imagem de alta qualidade exportada com sucesso!"
        });
      } catch (error) {
        // Restaurar botões em caso de erro
        const actionButtons = tableRef.current?.querySelectorAll('[data-export-hide]');
        actionButtons?.forEach(button => {
          (button as HTMLElement).style.display = '';
        });
        
        toast({
          title: "Erro na exportação",
          description: "Não foi possível exportar a imagem.",
          variant: "destructive"
        });
      }
    }
  };

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    
    // Dados principais - formato organizado como Excel
    const wsData = [
      ['Status', 'Cliente', 'CPF/CNPJ', '1 a 7 dias', '8 a 14 dias', '15 a 21 dias', '22 a 30 dias', 'Total Geral', '%TT', 'Parecer Cayena'],
      ...dados.map(item => [
        item.status || '',
        item.cliente || '',
        item.cpf_cnpj || '',
        item.faixa1a7 > 0 ? item.faixa1a7 : 0,
        item.faixa8a14 > 0 ? item.faixa8a14 : 0,
        item.faixa15a21 > 0 ? item.faixa15a21 : 0,
        item.faixa22a30 > 0 ? item.faixa22a30 : 0,
        item.totalGeral || 0,
        item.percentual || 0,
        item.parecerCayena || ''
      ])
    ];

    // Adicionar dados manuais se filtro for Cayena - organizados como Excel
    if (filtroVisao === "cayena") {
      wsData.push(
        [],
        ['Informações Manuais - Clientes com saldo menor que 10k'],
        ['Descrição', '1 a 7 dias', '8 a 14 dias', '15 a 21 dias', '22 a 30 dias', 'Total Geral', '%TT'],
        [
          `${dadosManuais.clientes} clientes com vencidos total menor que 10k`,
          dadosManuais.faixa1a7 || 0,
          dadosManuais.faixa8a14 || 0,
          dadosManuais.faixa15a21 || 0,
          dadosManuais.faixa22a30 || 0,
          dadosManuais.totalGeral || 0,
          dadosManuais.percentual || 0
        ]
      );
    }

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'Maiores Valores');
    
    XLSX.writeFile(wb, `relatorio-maiores-valores-${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.xlsx`);
    
    toast({
      title: "Excel exportado",
      description: "Planilha exportada com sucesso!"
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Relatório de Maiores Valores
        </h1>
        <p className="text-muted-foreground">
          Gestão e acompanhamento dos clientes com maiores valores
        </p>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-medium">Clientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{dados.length}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-medium">Valor Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {dados.reduce((acc, curr) => acc + curr.totalGeral, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
        </CardContent>
      </Card>
      </div>
    </div>

      {/* Filtros */}
      <Card className="bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
            <Select value={filtroVisao} onValueChange={setFiltroVisao}>
              <SelectTrigger>
                <SelectValue placeholder="Visão" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cayena">Maiores valores Cayena</SelectItem>
                <SelectItem value="outros">Outros</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filtroFaixa} onValueChange={setFiltroFaixa}>
              <SelectTrigger>
                <SelectValue placeholder="Todas as faixas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1-7">1 a 7 dias</SelectItem>
                <SelectItem value="8-14">8 a 14 dias</SelectItem>
                <SelectItem value="15-21">15 a 21 dias</SelectItem>
                <SelectItem value="22-30">22 a 30 dias</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filtroStatus} onValueChange={setFiltroStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Todos os status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="atraso-cbaas">Atraso Cbaas</SelectItem>
                <SelectItem value="alteracao-boleto">Alteração Boleto</SelectItem>
                <SelectItem value="promessa-pg">Promessa PG</SelectItem>
                <SelectItem value="validando">Validando</SelectItem>
              </SelectContent>
            </Select>

            <Input 
              placeholder="Buscar por Cliente" 
              value={filtroCliente}
              onChange={(e) => setFiltroCliente(e.target.value)}
              className="col-span-1 sm:col-span-2 lg:col-span-1" 
            />
            
            <Button className="w-full col-span-1 sm:col-span-2 lg:col-span-1">
              <Filter className="w-4 h-4 mr-2" />
              Aplicar Filtros
            </Button>

            <Button 
              variant="outline" 
              onClick={handleLimparFiltros}
              className="w-full col-span-1 sm:col-span-2 lg:col-span-1"
            >
              <X className="w-4 h-4 mr-2" />
              Limpar Filtros
            </Button>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Palette className="w-4 h-4 mr-2" />
                  Gerenciar Cores
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Gerenciar Cores dos Status</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  {statusConfigs.map((config) => (
                    <StatusColorPicker 
                      key={config.name}
                      status={config.name}
                      config={config}
                      onUpdateColor={updateStatusColor}
                    />
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Tabela Principal */}
      <Card className="bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-center">
            <CardTitle>Parecer dos Maiores Valores</CardTitle>
            <div className="flex flex-wrap gap-2">
              {/* Botão Editar */}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={toggleEditMode}
              >
                {editMode ? (
                  <>
                    <X className="w-4 h-4 mr-2" />
                    Cancelar
                  </>
                ) : (
                  <>
                    <Edit2 className="w-4 h-4 mr-2" />
                    Editar
                  </>
                )}
              </Button>

              {/* Botão Salvar (visível apenas no modo de edição) */}
              {editMode && (
                <Button 
                  variant="default" 
                  size="sm" 
                  onClick={saveAllChanges}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Salvar
                </Button>
              )}

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Exportar Relatório</DialogTitle>
                  </DialogHeader>
                  <div className="grid grid-cols-3 gap-4">
                    <Button 
                      variant="outline" 
                      className="flex flex-col items-center p-6 h-auto"
                      onClick={exportToPDF}
                    >
                      <FileType className="w-8 h-8 mb-2" />
                      <span>PDF</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex flex-col items-center p-6 h-auto"
                      onClick={exportToPNG}
                    >
                      <ImageIcon className="w-8 h-8 mb-2" />
                      <span>PNG</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex flex-col items-center p-6 h-auto"
                      onClick={exportToExcel}
                    >
                      <FileSpreadsheet className="w-8 h-8 mb-2" />
                      <span>Excel</span>
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Share2 className="w-4 h-4 mr-2" />
                    Compartilhar WhatsApp
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Compartilhar no WhatsApp</DialogTitle>
                  </DialogHeader>
                   <div className="space-y-4">
                    {!editingWhatsAppMessage ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium">Mensagem do WhatsApp</label>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setEditingWhatsAppMessage(true);
                              setCustomWhatsAppMessage(`Maiores Valores do ${new Date().toLocaleDateString('pt-BR')}
Total geral: ${dados.reduce((acc, curr) => acc + curr.totalGeral, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Distribuição por faixa de atraso:

1 a 7 dias: ${dados.reduce((acc, curr) => acc + curr.faixa1a7, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

8 a 14 dias: ${dados.reduce((acc, curr) => acc + curr.faixa8a14, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

15 a 21 dias: ${dados.reduce((acc, curr) => acc + curr.faixa15a21, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

22 a 30 dias: ${dados.reduce((acc, curr) => acc + curr.faixa22a30, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Abaixo de R$ 10 mil – Saldo em Carteira: ${dadosManuais.totalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Foram enviadas mensagens para todos os clientes com saldo acima de R$ 30 mil, e foi solicitado suporte comercial para os clientes com saldo acima de R$ 10 mil.

Casos com suspeita de fraude foram excluídos da análise.`);
                            }}
                          >
                            <Edit2 className="w-4 h-4 mr-2" />
                            Editar
                          </Button>
                        </div>
                        <Textarea 
                          readOnly
                          value={`Maiores Valores do ${new Date().toLocaleDateString('pt-BR')}
Total geral: ${dados.reduce((acc, curr) => acc + curr.totalGeral, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Distribuição por faixa de atraso:

1 a 7 dias: ${dados.reduce((acc, curr) => acc + curr.faixa1a7, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

8 a 14 dias: ${dados.reduce((acc, curr) => acc + curr.faixa8a14, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

15 a 21 dias: ${dados.reduce((acc, curr) => acc + curr.faixa15a21, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

22 a 30 dias: ${dados.reduce((acc, curr) => acc + curr.faixa22a30, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Abaixo de R$ 10 mil – Saldo em Carteira: ${dadosManuais.totalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Foram enviadas mensagens para todos os clientes com saldo acima de R$ 30 mil, e foi solicitado suporte comercial para os clientes com saldo acima de R$ 10 mil.

Casos com suspeita de fraude foram excluídos da análise.`}
                          className="min-h-[200px]"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium">Editar Mensagem do WhatsApp</label>
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setEditingWhatsAppMessage(false);
                                setCustomWhatsAppMessage("");
                              }}
                            >
                              <X className="w-4 h-4 mr-2" />
                              Cancelar
                            </Button>
                            <Button 
                              size="sm"
                              onClick={() => {
                                setEditingWhatsAppMessage(false);
                                toast({
                                  title: "Mensagem salva",
                                  description: "A mensagem personalizada foi salva com sucesso!"
                                });
                              }}
                            >
                              <Save className="w-4 h-4 mr-2" />
                              Salvar
                            </Button>
                          </div>
                        </div>
                        <Textarea 
                          value={customWhatsAppMessage}
                          onChange={(e) => setCustomWhatsAppMessage(e.target.value)}
                          className="min-h-[200px]"
                          placeholder="Digite sua mensagem personalizada..."
                        />
                      </div>
                    )}
                    <Button 
                      onClick={() => {
                        const texto = editingWhatsAppMessage && customWhatsAppMessage 
                          ? customWhatsAppMessage 
                          : `Maiores Valores do ${new Date().toLocaleDateString('pt-BR')}
Total geral: ${dados.reduce((acc, curr) => acc + curr.totalGeral, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Distribuição por faixa de atraso:

1 a 7 dias: ${dados.reduce((acc, curr) => acc + curr.faixa1a7, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

8 a 14 dias: ${dados.reduce((acc, curr) => acc + curr.faixa8a14, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

15 a 21 dias: ${dados.reduce((acc, curr) => acc + curr.faixa15a21, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

22 a 30 dias: ${dados.reduce((acc, curr) => acc + curr.faixa22a30, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Abaixo de R$ 10 mil – Saldo em Carteira: ${dadosManuais.totalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Foram enviadas mensagens para todos os clientes com saldo acima de R$ 30 mil, e foi solicitado suporte comercial para os clientes com saldo acima de R$ 10 mil.

Casos com suspeita de fraude foram excluídos da análise.`;
                        
                        const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
                        window.open(url, '_blank');
                      }}
                      className="w-full"
                    >
                      Abrir WhatsApp
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent ref={tableRef} className="overflow-x-auto">
          <Table className="min-w-[1400px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Status</TableHead>
                <TableHead className="w-[300px]">Cliente</TableHead>
                <TableHead className="text-right w-[100px]">1 a 7</TableHead>
                <TableHead className="text-right w-[100px]">8 a 14</TableHead>
                <TableHead className="text-right w-[100px]">15 a 21</TableHead>
                <TableHead className="text-right w-[100px]">22 a 30</TableHead>
                <TableHead className="text-right w-[120px]">Total Geral</TableHead>
                <TableHead className="text-right w-[80px]">%TT</TableHead>
                <TableHead className="w-[200px]">Parecer Cayena</TableHead>
                <TableHead className="text-center w-[100px]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dados.map((cliente) => (
                <TableRow key={cliente.id}>
                  <TableCell>
                    {editingStatus === cliente.id ? (
                      <div className="space-y-2">
                        {/* Selecionar status existente */}
                        <div className="flex items-center gap-2">
                          <Select value={tempStatus} onValueChange={setTempStatus}>
                            <SelectTrigger className="w-40">
                              <SelectValue placeholder="Selecionar status" />
                            </SelectTrigger>
                            <SelectContent>
                              {statusConfigs.map((config) => (
                                <SelectItem key={config.name} value={config.name}>
                                  <div className="flex items-center gap-2">
                                    <div 
                                      className="w-3 h-3 rounded-full" 
                                      style={{ backgroundColor: config.bgColor }}
                                    />
                                    {config.name}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button size="sm" onClick={() => handleSaveStatus(cliente.id)}>
                            <Save className="w-3 h-3" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={handleCancelEditStatus}>
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        
                        {/* Criar novo status */}
                        <div className="flex items-center gap-2">
                          <Input
                            placeholder="Novo status..."
                            value={newStatusName}
                            onChange={(e) => setNewStatusName(e.target.value)}
                            className="w-40 text-sm"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                handleCreateNewStatus(cliente.id);
                              }
                            }}
                          />
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleCreateNewStatus(cliente.id)}
                            disabled={!newStatusName.trim()}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Badge 
                          className="cursor-pointer"
                          style={{ 
                            backgroundColor: getStatusConfig(cliente.status).bgColor,
                            color: getStatusConfig(cliente.status).textColor,
                            border: 'none'
                          }}
                          onClick={() => handleEditStatus(cliente.id, cliente.status)}
                        >
                          {cliente.status}
                        </Badge>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="min-w-[300px] max-w-[400px]">
                    <div className="whitespace-normal break-words" title={cliente.cliente}>
                      {cliente.cliente}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {cliente.faixa1a7 > 0 ? cliente.faixa1a7.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '-'}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {cliente.faixa8a14 > 0 ? cliente.faixa8a14.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '-'}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {cliente.faixa15a21 > 0 ? cliente.faixa15a21.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '-'}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {cliente.faixa22a30 > 0 ? cliente.faixa22a30.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '-'}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold">
                    {editMode || editingValor === cliente.id ? (
                      <div className="flex items-center gap-2">
                        <Input 
                          value={editingValor === cliente.id ? tempValor : cliente.totalGeral.toString()}
                          onChange={(e) => {
                            if (editingValor === cliente.id) {
                              setTempValor(e.target.value);
                            } else {
                              const novoValor = parseFloat(e.target.value) || 0;
                              setDados(prev => {
                                const novosDados = prev.map(item => 
                                  item.id === cliente.id ? { ...item, totalGeral: novoValor } : item
                                );
                                
                                // Recalcular percentuais após mudança do valor
                                const novoTotal = novosDados.reduce((sum, item) => sum + item.totalGeral, 0);
                                return novosDados.map(item => ({
                                  ...item,
                                  percentual: novoTotal > 0 ? Math.round((item.totalGeral / novoTotal) * 100) : 0
                                }));
                              });
                            }
                          }}
                          className="text-sm w-32 text-right"
                          placeholder="0.00"
                          type="number"
                          step="0.01"
                        />
                        {editingValor === cliente.id && (
                          <>
                            <Button size="sm" onClick={() => handleSaveValor(cliente.id)}>
                              <Save className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={handleCancelEditValor}>
                              <X className="w-3 h-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="p-1 rounded flex items-center justify-end gap-2">
                        <span>{(cliente.totalGeral || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    {editMode || editingPercentual === cliente.id ? (
                      <div className="flex items-center gap-2">
                        <Input 
                          value={editingPercentual === cliente.id ? tempPercentual : cliente.percentual.toString()}
                          onChange={(e) => {
                            if (editingPercentual === cliente.id) {
                              setTempPercentual(e.target.value);
                            } else {
                              const novoPercentual = parseFloat(e.target.value) || 0;
                              setDados(prev => prev.map(item => 
                                item.id === cliente.id ? { ...item, percentual: novoPercentual } : item
                              ));
                            }
                          }}
                          className="text-sm w-20 text-right"
                          placeholder="0"
                          type="number"
                          min="0"
                          max="100"
                        />
                        <span className="text-sm">%</span>
                        {editingPercentual === cliente.id && (
                          <>
                            <Button size="sm" onClick={() => handleSavePercentual(cliente.id)}>
                              <Save className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={handleCancelEditPercentual}>
                              <X className="w-3 h-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="p-1 rounded flex items-center justify-end gap-2">
                        <span>{cliente.percentual || 0}%</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="min-w-[200px] max-w-[300px]">
                    {editMode || editingParecer === cliente.id ? (
                      <div className="flex items-center gap-2">
                        <Input 
                          value={editingParecer === cliente.id ? tempParecer : cliente.parecerCayena || ""}
                          onChange={(e) => {
                            if (editingParecer === cliente.id) {
                              setTempParecer(e.target.value);
                            } else {
                              setDados(prev => prev.map(item => 
                                item.id === cliente.id ? { ...item, parecerCayena: e.target.value } : item
                              ));
                            }
                          }}
                          className="text-sm"
                          placeholder="Digite o parecer..."
                        />
                        {editingParecer === cliente.id && (
                          <>
                            <Button size="sm" onClick={() => handleSaveParecer(cliente.id)}>
                              <Save className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={handleCancelEditParecer}>
                              <X className="w-3 h-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="text-sm p-1 rounded flex items-center">
                        <span className="truncate">{cliente.parecerCayena}</span>
                      </div>
                    )}
                  </TableCell>
                   <TableCell className="text-center">
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => handleDeleteCliente(cliente.id)}
                      className="h-8 w-8 p-0"
                      title="Excluir cliente do relatório"
                      data-export-hide
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {/* Linha de totais */}
              <TableRow className="bg-muted/50 font-bold">
                <TableCell colSpan={2} className="text-right font-bold">
                  TOTAL GERAL
                </TableCell>
                <TableCell className="text-right font-mono font-bold">
                  {dados.reduce((acc, curr) => acc + curr.faixa1a7, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-right font-mono font-bold">
                  {dados.reduce((acc, curr) => acc + curr.faixa8a14, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-right font-mono font-bold">
                  {dados.reduce((acc, curr) => acc + curr.faixa15a21, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-right font-mono font-bold">
                  {dados.reduce((acc, curr) => acc + curr.faixa22a30, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-right font-mono font-bold">
                  {dados.reduce((acc, curr) => acc + curr.totalGeral, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-right font-bold">
                  {Math.round(dados.reduce((acc, curr) => acc + curr.percentual, 0))}%
                </TableCell>
                <TableCell className="text-center font-bold">
                  -
                </TableCell>
                <TableCell className="text-center font-bold">
                  -
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Seção de Dados Manuais - apenas quando filtro é Cayena */}
      {filtroVisao === "cayena" && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Informações Manuais - Clientes com saldo menor que 10k</CardTitle>
              <div className="flex gap-2">
                {editingManual ? (
                  <>
                    <Button size="sm" onClick={handleSaveManual}>
                      <Save className="w-4 h-4 mr-2" />
                      Salvar
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleCancelEditManual}>
                      <X className="w-4 h-4 mr-2" />
                      Cancelar
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="outline" onClick={handleEditManual}>
                    <Edit2 className="w-4 h-4 mr-2" />
                    Editar
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">1 a 7</TableHead>
                  <TableHead className="text-right">8 a 14</TableHead>
                  <TableHead className="text-right">15 a 21</TableHead>
                  <TableHead className="text-right">22 a 30</TableHead>
                  <TableHead className="text-right">Total Geral</TableHead>
                  <TableHead className="text-right">%TT</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">
                    {editingManual ? (
                      <div className="flex items-center gap-2">
                        (<Input 
                          type="number"
                          value={tempDadosManuais.clientes}
                          onChange={(e) => updateTempManual('clientes', e.target.value)}
                          className="w-20 text-sm"
                        /> clientes) com vencidos total menor que 10k
                      </div>
                    ) : (
                      `(${dadosManuais.clientes} clientes) com vencidos total menor que 10k`
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {editingManual ? (
                      <Input 
                        type="number"
                        step="0.01"
                        value={tempDadosManuais.faixa1a7}
                        onChange={(e) => updateTempManual('faixa1a7', e.target.value)}
                        className="w-32 text-sm text-right"
                      />
                    ) : (
                      dadosManuais.faixa1a7.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {editingManual ? (
                      <Input 
                        type="number"
                        step="0.01"
                        value={tempDadosManuais.faixa8a14}
                        onChange={(e) => updateTempManual('faixa8a14', e.target.value)}
                        className="w-32 text-sm text-right"
                      />
                    ) : (
                      dadosManuais.faixa8a14.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {editingManual ? (
                      <Input 
                        type="number"
                        step="0.01"
                        value={tempDadosManuais.faixa15a21}
                        onChange={(e) => updateTempManual('faixa15a21', e.target.value)}
                        className="w-32 text-sm text-right"
                      />
                    ) : (
                      dadosManuais.faixa15a21.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {editingManual ? (
                      <Input 
                        type="number"
                        step="0.01"
                        value={tempDadosManuais.faixa22a30}
                        onChange={(e) => updateTempManual('faixa22a30', e.target.value)}
                        className="w-32 text-sm text-right"
                      />
                    ) : (
                      dadosManuais.faixa22a30.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold">
                    {editingManual ? (
                      <Input 
                        type="number"
                        step="0.01"
                        value={tempDadosManuais.totalGeral}
                        onChange={(e) => updateTempManual('totalGeral', e.target.value)}
                        className="w-32 text-sm text-right font-bold"
                      />
                    ) : (
                      dadosManuais.totalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                    )}
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    {editingManual ? (
                      <div className="flex items-center justify-end gap-1">
                        <Input 
                          type="number"
                          value={tempDadosManuais.percentual}
                          onChange={(e) => updateTempManual('percentual', e.target.value)}
                          className="w-16 text-sm text-right"
                        />
                        <span>%</span>
                      </div>
                    ) : (
                      `${dadosManuais.percentual}%`
                    )}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Componente para editar cores dos status
interface StatusColorPickerProps {
  status: string;
  config: StatusConfig;
  onUpdateColor: (statusName: string, bgColor: string, textColor: string) => void;
}

function StatusColorPicker({ status, config, onUpdateColor }: StatusColorPickerProps) {
  const [bgColor, setBgColor] = useState(config.bgColor);
  const [textColor, setTextColor] = useState(config.textColor);

  const handleSave = () => {
    onUpdateColor(status, bgColor, textColor);
  };

  const predefinedColors = [
    { bg: "#ef4444", text: "#ffffff", name: "Vermelho" },
    { bg: "#f59e0b", text: "#000000", name: "Amarelo" },
    { bg: "#10b981", text: "#ffffff", name: "Verde" },
    { bg: "#3b82f6", text: "#ffffff", name: "Azul" },
    { bg: "#8b5cf6", text: "#ffffff", name: "Roxo" },
    { bg: "#6b7280", text: "#ffffff", name: "Cinza" },
    { bg: "#f97316", text: "#ffffff", name: "Laranja" },
    { bg: "#06b6d4", text: "#ffffff", name: "Ciano" }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center p-4 border rounded-lg">
        <Badge 
          style={{ 
            backgroundColor: bgColor,
            color: textColor,
            border: 'none'
          }}
        >
          {status}
        </Badge>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Cores Predefinidas</label>
        <div className="grid grid-cols-4 gap-2">
          {predefinedColors.map((color, index) => (
            <button
              key={index}
              className="w-full h-8 rounded border-2 border-gray-200 hover:border-gray-400 flex items-center justify-center text-xs font-medium"
              style={{ backgroundColor: color.bg, color: color.text }}
              onClick={() => {
                setBgColor(color.bg);
                setTextColor(color.text);
              }}
              title={color.name}
            >
              {status.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Cor de Fundo</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-8 h-8 rounded border"
            />
            <Input
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="flex-1 text-sm"
              placeholder="#ffffff"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Cor do Texto</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              className="w-8 h-8 rounded border"
            />
            <Input
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              className="flex-1 text-sm"
              placeholder="#000000"
            />
          </div>
        </div>
      </div>

      <Button onClick={handleSave} className="w-full">
        Salvar Cores
      </Button>
    </div>
  );
}