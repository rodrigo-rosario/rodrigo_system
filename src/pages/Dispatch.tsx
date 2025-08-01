import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, Filter, Download, Send, Phone, Shield, Eye } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import BlockListAlert from "@/components/BlockListAlert";
import { TrocarTelefoneDialog } from "@/components/TrocarTelefoneDialog";
import { IncluirBlockListDialog } from "@/components/IncluirBlockListDialog";
import { DispatchPreviewModal } from "@/components/DispatchPreviewModal";
import { ConsultarLemitDialog } from "@/components/ConsultarLemitDialog";

// Configuração detalhada por dia individual
const dispatchConfigByDay = [{
  day: "1-15-boleto",
  parameters: ["Telefone", "Nome", "Vencimento", "Valor", "Link do Boleto"],
  hasFilter: true,
  filterOptions: ["1-7", "8-15", "Todas"]
}, {
  day: "d1",
  parameters: ["Telefone", "Nome", "Vencimento"]
}, {
  day: "d2",
  parameters: ["Telefone", "Nome", "Vencimento"]
}, {
  day: "d3",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d4",
  parameters: ["Telefone", "Nome", "Risco Total"]
}, {
  day: "d5",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d6",
  parameters: ["Telefone", "Nome", "Risco Total"]
}, {
  day: "d7",
  parameters: ["Telefone", "Nome", "Vencimento"]
}, {
  day: "d8",
  parameters: ["Telefone", "Risco Total", "Nome"]
}, {
  day: "d9",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d10",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d11",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d12",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d13",
  parameters: ["Telefone", "CPF/CNPJ DISPARO", "Nome"]
}, {
  day: "d14",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d15",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d16",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d17",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d18",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d19",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d20",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d22",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d24",
  parameters: ["Telefone", "Nome", "CPF/CNPJ DISPARO"]
}, {
  day: "d26",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d28",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d30",
  parameters: ["Telefone", "Nome", "CPF/CNPJ DISPARO", "Valor"]
}, {
  day: "d31-60",
  parameters: ["Telefone", "Nome"]
}, {
  day: "d61-120",
  parameters: ["Telefone", "Nome", "CPF/CNPJ DISPARO", "Valor"]
}];
const Dispatch = () => {
  const { messagesSent, importedData } = useData();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [trocarTelefoneOpen, setTrocarTelefoneOpen] = useState(false);
  const [incluirBlockListOpen, setIncluirBlockListOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<{day: string, parameters: string[]}>({day: "", parameters: []});
  const [consultarLemitOpen, setConsultarLemitOpen] = useState(false);
  const [boletoFilter, setBoletoFilter] = useState<string>("Todas");

  // Função para limpar e normalizar nomes de clientes
  const cleanClientName = (nome: string): string => {
    if (!nome) return '';
    
    return nome
      // Remover vírgulas
      .replace(/,/g, '')
      // Remover acentos
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      // Remover pontuações (mantém apenas letras, números e espaços)
      .replace(/[^\w\s]/g, '')
      // Remover espaços duplicados e aparar
      .replace(/\s+/g, ' ')
      .trim()
      // Converter para caixa alta
      .toUpperCase();
  };

  // Função para contar disparros por dia de atraso
  const getDispatchCountByDay = (day: string): number => {
    console.log(`🎯 DEBUG getDispatchCountByDay - Contando para: ${day}`);
    console.log(`📊 Total importedData: ${importedData.length}`);
    console.log(`📊 Total messagesSent: ${messagesSent.length}`);
    
    if (day === "1-15-boleto") {
      console.log(`🔍 FILTRO 1-15-BOLETO - Iniciando contagem`);
      console.log(`📋 Dados importados disponíveis: ${importedData.length}`);
      
      // FILTRO RIGOROSO: SÓ CLIENTES COM LINK DE BOLETO VÁLIDO
      let clientsWithBoleto = importedData.filter(record => {
        const hasContract = record.qtdeContratos === 1;
        const linkBoleto = String(record.linkBoleto || '').trim();
        
        // VALIDAÇÃO MAIS RIGOROSA DO LINK
        const hasValidLink = linkBoleto !== '' && 
                           linkBoleto !== 'undefined' && 
                           linkBoleto !== 'null' && 
                           linkBoleto !== 'NULL' &&
                           linkBoleto !== '0' &&
                           linkBoleto.length > 5 && // Link deve ter pelo menos 6 caracteres
                           (linkBoleto.startsWith('http') || linkBoleto.startsWith('www')); // Deve parecer um link válido
        
        const inRange = record.atraso >= 1 && record.atraso <= 15;
        
        // CRITÉRIO OBRIGATÓRIO: DEVE ter link de boleto válido E não vazio
        const allCriteria = hasContract && hasValidLink && inRange;
        
        // Log para TODOS os casos sem link válido na faixa 1-15
        if (inRange && hasContract && !hasValidLink) {
          console.log(`❌ EXCLUÍDO DO 1-15-BOLETO - ${record.cliente}: sem link válido (link: "${linkBoleto}")`);
        }
        
        // Log para casos incluídos
        if (allCriteria) {
          console.log(`✅ INCLUÍDO NO 1-15-BOLETO - ${record.cliente}: com link válido (${linkBoleto})`);
        }
        
        // REGRA ABSOLUTA: SÓ INCLUIR SE TIVER LINK DE BOLETO VÁLIDO
        return allCriteria;
      });
      
      console.log(`✅ Registros com boleto encontrados ANTES do filtro de faixa: ${clientsWithBoleto.length}`);

      // Aplicar filtro de faixa se não for "Todas"
      if (boletoFilter !== "Todas") {
        console.log(`🎛️ Aplicando filtro de faixa: ${boletoFilter}`);
        if (boletoFilter === "1-7") {
          clientsWithBoleto = clientsWithBoleto.filter(record => {
            const inSubRange = record.atraso >= 1 && record.atraso <= 7;
            console.log(`📋 Cliente ${record.cliente} (atraso ${record.atraso}): ${inSubRange ? 'INCLUÍDO' : 'EXCLUÍDO'} no filtro 1-7`);
            return inSubRange;
          });
        } else if (boletoFilter === "8-15") {
          clientsWithBoleto = clientsWithBoleto.filter(record => {
            const inSubRange = record.atraso >= 8 && record.atraso <= 15;
            console.log(`📋 Cliente ${record.cliente} (atraso ${record.atraso}): ${inSubRange ? 'INCLUÍDO' : 'EXCLUÍDO'} no filtro 8-15`);
            return inSubRange;
          });
        }
      }

      // NOVA LÓGICA: Contar clientes únicos, mas considerar todos os telefones
      const uniqueClients = new Set(clientsWithBoleto.map(record => record.cpfCnpjDisparo));
      console.log(`📞 Total de registros (incluindo múltiplos telefones): ${clientsWithBoleto.length}`);
      console.log(`👥 Clientes únicos: ${uniqueClients.size}`);
      console.log(`📋 Para contagem, usamos registros totais (cada telefone = linha separada)`);
      
      // Retorna total de registros (cada telefone é uma linha separada)
      return clientsWithBoleto.length;
    } else if (day.includes("-")) {
      // Para faixas como d31-60, d61-120
      const [start, end] = day.replace("d", "").split("-").map(Number);
      // Excluir clientes que já estão no parâmetro de link de boleto
      const clientsWithBoleto = new Set(
        importedData
          .filter(record => 
            record.qtdeContratos === 1 && 
            record.linkBoleto && 
            record.linkBoleto.trim() !== '' &&
            record.atraso >= 1 && 
            record.atraso <= 15
          )
          .map(record => record.cpfCnpjDisparo)
      );
      
      return messagesSent.filter(msg => {
        const atraso = parseInt(msg.atraso?.toString() || "0");
        return atraso >= start && atraso <= end && !clientsWithBoleto.has(msg.cpfCnpjDisparo);
      }).length;
    } else {
      // Para dias individuais como d1, d2, etc.
      const dayNumber = parseInt(day.replace("d", ""));
      // Excluir clientes que já estão no parâmetro de link de boleto
      const clientsWithBoleto = new Set(
        importedData
          .filter(record => 
            record.qtdeContratos === 1 && 
            record.linkBoleto && 
            record.linkBoleto.trim() !== '' &&
            record.atraso >= 1 && 
            record.atraso <= 15
          )
          .map(record => record.cpfCnpjDisparo)
      );
      
      return messagesSent.filter(msg => {
        const atraso = parseInt(msg.atraso?.toString() || "0");
        return atraso === dayNumber && !clientsWithBoleto.has(msg.cpfCnpjDisparo);
      }).length;
    }
  };

  // Função para exportar todos os D's separadamente
  const exportAllDsSeparately = () => {
    dispatchConfigByDay.forEach((config) => {
      const dispatchCount = getDispatchCountByDay(config.day);
      if (dispatchCount > 0) {
        exportCSVByDay(config.day, config.parameters);
      }
    });
  };

  // Função para exportar todos os D's com dados (função original)
  const exportAllRangesWithData = () => {
    const rangesWithData = [{
      range: "d1-30",
      start: 1,
      end: 30
    }, {
      range: "d31-60",
      start: 31,
      end: 60
    }, {
      range: "d61-120",
      start: 61,
      end: 120
    }];
    rangesWithData.forEach(({
      range,
      start,
      end
    }) => {
      const filteredData = messagesSent.filter(msg => {
        const atraso = parseInt(msg.atraso?.toString() || "0");
        return atraso >= start && atraso <= end;
      });
      if (filteredData.length > 0) {
        const parameters = ["Telefone", "Nome", "Vencimento", "CPF/CNPJ DISPARO", "Valor"];
        const headers = parameters;
        const csvContent = [headers.join(","), ...filteredData.map(msg => {
          return parameters.map(param => {
            switch (param) {
              case "Telefone":
                return msg.telefone || "";
              case "Nome":
                return cleanClientName(msg.cliente || ""); // NORMALIZAÇÃO COMPLETA
              case "Vencimento":
                // Buscar vencimento nos dados importados
                const importedRecord = importedData.find(record => 
                  record.cpfCnpjDisparo === msg.cpfCnpjDisparo && 
                  record.contrato === msg.contrato
                );
                if (importedRecord?.vencimento) {
                  // Verificar se é um número serial do Excel (mais de 5 dígitos)
                  if (typeof importedRecord.vencimento === 'string' && /^\d{5,}$/.test(importedRecord.vencimento)) {
                    // Converter número serial do Excel para data
                    const excelEpoch = new Date(1900, 0, 1);
                    const daysOffset = parseInt(importedRecord.vencimento) - 2; // Excel tem bug no ano 1900
                    const date = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
                    return isNaN(date.getTime()) ? "" : date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                  } else {
                    // Se é uma string de data válida
                    if (typeof importedRecord.vencimento === 'string') {
                      // Tentar diferentes formatos de data
                      const dateStr = importedRecord.vencimento.trim();
                      let date;
                      
                      // Formato DD/MM/YYYY
                      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) {
                        const [day, month, year] = dateStr.split('/');
                        date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                      } 
                      // Formato YYYY-MM-DD
                      else if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(dateStr)) {
                        date = new Date(dateStr);
                      }
                      // Outros formatos
                      else {
                        date = new Date(dateStr);
                      }
                      
                       return isNaN(date.getTime()) ? "" : date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                    }
                  }
                }
                return "";
              case "Risco Total":
                // Buscar risco total nos dados importados
                const importedRecordRisk = importedData.find(record => 
                  record.cpfCnpjDisparo === msg.cpfCnpjDisparo && 
                  record.contrato === msg.contrato
                );
                return importedRecordRisk?.riscoTotal || "";
              case "CPF/CNPJ DISPARO":
                return msg.cpfCnpjDisparo || "";
              case "Valor":
                return msg.valorAtualizado || "";
              default:
                return "";
            }
          }).join(",");
        })].join("\n");
        const blob = new Blob([csvContent], {
          type: "text/csv;charset=utf-8;"
        });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `disparo_${range}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    });
  };

  // Função para abrir prévia antes de exportar
  const openPreview = (day: string, parameters: string[]) => {
    setSelectedDay({ day, parameters });
    setPreviewModalOpen(true);
  };

  // Função para exportar CSV por dia (chamada diretamente ou via modal)
  const exportCSVByDay = (day: string, parameters: string[]) => {
    let filteredData;
    
    if (day === "1-15-boleto") {
      // Para clientes com link de boleto na faixa 1-15 dias, usar dados importados diretamente
      let clientsWithBoleto = importedData.filter(record => {
        const hasContract = record.qtdeContratos === 1;
        const linkBoleto = String(record.linkBoleto || '').trim();
        
        // VALIDAÇÃO MAIS RIGOROSA DO LINK (mesma do count)
        const hasValidLink = linkBoleto !== '' && 
                           linkBoleto !== 'undefined' && 
                           linkBoleto !== 'null' && 
                           linkBoleto !== 'NULL' &&
                           linkBoleto !== '0' &&
                           linkBoleto.length > 5 && // Link deve ter pelo menos 6 caracteres
                           (linkBoleto.startsWith('http') || linkBoleto.startsWith('www')); // Deve parecer um link válido
        
        const inRange = record.atraso >= 1 && record.atraso <= 15;
        
        return hasContract && hasValidLink && inRange;
      });

      // Aplicar filtro de faixa se não for "Todas"
      if (boletoFilter !== "Todas") {
        if (boletoFilter === "1-7") {
          clientsWithBoleto = clientsWithBoleto.filter(record => record.atraso >= 1 && record.atraso <= 7);
        } else if (boletoFilter === "8-15") {
          clientsWithBoleto = clientsWithBoleto.filter(record => record.atraso >= 8 && record.atraso <= 15);
        }
      }
      
      if (clientsWithBoleto.length === 0) {
        toast({
          title: "Nenhum dado encontrado",
          description: "Nenhum cliente com link de boleto encontrado na faixa selecionada",
          variant: "destructive",
        });
        return;
      }

      // Criar CSV específico para clientes com link de boleto
      const headers = parameters;
      const csvContent = [headers.join(","), ...clientsWithBoleto.map(record => {
        return parameters.map(param => {
          switch (param) {
            case "Telefone":
              return record.telefone || "";
            case "Nome":
              return cleanClientName(record.cliente || ""); // NORMALIZAÇÃO COMPLETA
            case "Vencimento":
              // Verificar se é um número (serial do Excel) ou string  
              const vencimentoValue = record.vencimento;
              if (typeof vencimentoValue === 'number' || /^\d{5,}$/.test(String(vencimentoValue))) {
                const serialNumber = typeof vencimentoValue === 'number' ? vencimentoValue : parseInt(String(vencimentoValue));
                // Converter número serial do Excel para data
                const excelEpoch = new Date(1900, 0, 1);
                const daysOffset = serialNumber - 2; // Excel tem bug no ano 1900
                const date = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
                return isNaN(date.getTime()) ? "" : date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
              } else if (typeof vencimentoValue === 'string') {
                // Tentar diferentes formatos de data
                const dateStr = vencimentoValue.trim();
                let date;
                
                // Formato DD/MM/YYYY
                if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) {
                  const [day, month, year] = dateStr.split('/');
                  date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                } 
                // Formato YYYY-MM-DD
                else if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(dateStr)) {
                  date = new Date(dateStr);
                }
                // Outros formatos
                else {
                  date = new Date(dateStr);
                }
                
                return isNaN(date.getTime()) ? "" : date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
              }
              return "";
            case "Valor":
              return record.valorAtualizado || "";
            case "Link do Boleto":
              return record.linkBoleto || "";
            default:
              return "";
          }
        }).join(",");
      })].join("\n");

      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
      });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `1-15-boleto_${boletoFilter.toLowerCase()}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    
    // Lógica original para outros dias
    if (day.includes("-")) {
      const [start, end] = day.replace("d", "").split("-").map(Number);
      // Excluir clientes que já estão no parâmetro de link de boleto
      const clientsWithBoleto = new Set(
        importedData
          .filter(record => 
            record.qtdeContratos === 1 && 
            record.linkBoleto && 
            record.linkBoleto.trim() !== '' &&
            record.atraso >= 1 && 
            record.atraso <= 15
          )
          .map(record => record.cpfCnpjDisparo)
      );
      
      filteredData = messagesSent.filter(msg => {
        const atraso = parseInt(msg.atraso?.toString() || "0");
        return atraso >= start && atraso <= end && !clientsWithBoleto.has(msg.cpfCnpjDisparo);
      });
    } else {
      const dayNumber = parseInt(day.replace("d", ""));
      // Excluir clientes que já estão no parâmetro de link de boleto
      const clientsWithBoleto = new Set(
        importedData
          .filter(record => 
            record.qtdeContratos === 1 && 
            record.linkBoleto && 
            record.linkBoleto.trim() !== '' &&
            record.atraso >= 1 && 
            record.atraso <= 15
          )
          .map(record => record.cpfCnpjDisparo)
      );
      
      filteredData = messagesSent.filter(msg => {
        const atraso = parseInt(msg.atraso?.toString() || "0");
        return atraso === dayNumber && !clientsWithBoleto.has(msg.cpfCnpjDisparo);
      });
    }
    
    if (filteredData.length === 0) {
      toast({
        title: "Nenhum dado encontrado",
        description: `Nenhum dado encontrado para ${day}`,
        variant: "destructive",
      });
      return;
    }

    // Criar CSV com base nos parâmetros solicitados
    const headers = parameters;
    const csvContent = [headers.join(","), ...filteredData.map(msg => {
      return parameters.map(param => {
        switch (param) {
          case "Telefone":
            return msg.telefone || "";
          case "Nome":
            return cleanClientName(msg.cliente || ""); // NORMALIZAÇÃO COMPLETA
          case "Vencimento":
            // Buscar vencimento nos dados importados
            const importedRecord = importedData.find(record => 
              record.cpfCnpjDisparo === msg.cpfCnpjDisparo && 
              record.contrato === msg.contrato
            );
            if (importedRecord?.vencimento) {
              // Verificar se é um número (serial do Excel) ou string
              const vencimentoValue = importedRecord.vencimento;
              
              // Se é um número (incluindo número serial do Excel)
              if (typeof vencimentoValue === 'number' || /^\d{5,}$/.test(String(vencimentoValue))) {
                const serialNumber = typeof vencimentoValue === 'number' ? vencimentoValue : parseInt(String(vencimentoValue));
                // Converter número serial do Excel para data
                const excelEpoch = new Date(1900, 0, 1);
                const daysOffset = serialNumber - 2; // Excel tem bug no ano 1900
                const date = new Date(excelEpoch.getTime() + daysOffset * 24 * 60 * 60 * 1000);
                return isNaN(date.getTime()) ? "" : date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
              } else {
                // Se é uma string de data válida
                if (typeof vencimentoValue === 'string') {
                  // Tentar diferentes formatos de data
                  const dateStr = vencimentoValue.trim();
                  let date;
                  
                  // Formato DD/MM/YYYY
                  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) {
                    const [day, month, year] = dateStr.split('/');
                    date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                  } 
                  // Formato YYYY-MM-DD
                  else if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(dateStr)) {
                    date = new Date(dateStr);
                  }
                  // Outros formatos
                  else {
                    date = new Date(dateStr);
                  }
                  
                  return isNaN(date.getTime()) ? "" : date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                }
              }
            }
            return "";
          case "Risco Total":
            // Buscar risco total nos dados importados
            const importedRecordRisk = importedData.find(record => 
              record.cpfCnpjDisparo === msg.cpfCnpjDisparo && 
              record.contrato === msg.contrato
            );
            return importedRecordRisk?.riscoTotal || "";
          case "CPF/CNPJ DISPARO":
            return msg.cpfCnpjDisparo || "";
          case "Valor":
            return msg.valorAtualizado || "";
          case "Link do Boleto":
            // Buscar link do boleto nos dados importados
            const importedRecordLink = importedData.find(record => 
              record.cpfCnpjDisparo === msg.cpfCnpjDisparo && 
              record.contrato === msg.contrato
            );
            return importedRecordLink?.linkBoleto || "";
          default:
            return "";
        }
      }).join(",");
    })].join("\n");

    // Download do arquivo
    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `disparo_${day}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtrar dados de acordo com a busca
  const filteredDispatchData = dispatchConfigByDay.filter(item => searchTerm === "" || item.day.toLowerCase().includes(searchTerm.toLowerCase()));
  const getParameterColor = (param: string) => {
    const colors = {
      "Telefone": "bg-blue-100 text-blue-800 border-blue-200",
      "Nome": "bg-green-100 text-green-800 border-green-200",
      "Vencimento": "bg-orange-100 text-orange-800 border-orange-200",
      "Risco Total": "bg-red-100 text-red-800 border-red-200",
      "CPF/CNPJ DISPARO": "bg-purple-100 text-purple-800 border-purple-200",
      "Valor": "bg-yellow-100 text-yellow-800 border-yellow-200",
      "Link do Boleto": "bg-teal-100 text-teal-800 border-teal-200"
    };
    return colors[param as keyof typeof colors] || "bg-gray-100 text-gray-800 border-gray-200";
  };
  return <div className="p-6 space-y-6">
      {/* Alerta de Block List */}
      <BlockListAlert />

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Configuração de Disparo</h1>
          <p className="text-muted-foreground">
            Configure parâmetros de mensagem por dia de atraso (d1 a d120)
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setTrocarTelefoneOpen(true)}
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Phone className="w-4 h-4 mr-2" />
            Trocar Telefone
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setIncluirBlockListOpen(true)}
            className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            <Shield className="w-4 h-4 mr-2" />
            Incluir em Block List
          </Button>
          <Button className="bg-gradient-primary text-white shadow-custom-md hover:scale-105 transition-all duration-300" onClick={() => exportAllDsSeparately()}>
            <Download className="w-4 h-4 mr-2" />
            Baixar todos
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card className="bg-card/80 backdrop-blur-xl border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Buscar Configuração
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Buscar por dia</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input id="search" placeholder="Ex: d1, d30, d61-120..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabela de Parâmetros por Dia */}
      <Card className="bg-card/80 backdrop-blur-xl border-border/50">
        <CardHeader>
          <CardTitle>Parâmetros por Dia de Atraso</CardTitle>
          <CardDescription>
            Configuração detalhada dos parâmetros exigidos para cada dia de atraso
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dia</TableHead>
                <TableHead>Parâmetros Exigidos</TableHead>
                <TableHead>Quantidade de Disparos</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDispatchData.map((config, index) => {
              const dispatchCount = getDispatchCountByDay(config.day);
              return <TableRow key={index}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono">
                          {config.day}
                        </Badge>
                        {config.hasFilter && (
                          <Select value={boletoFilter} onValueChange={setBoletoFilter}>
                            <SelectTrigger className="w-20 h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {config.filterOptions?.map((option) => (
                                <SelectItem key={option} value={option} className="text-xs">
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {config.parameters.map((param, paramIndex) => <Badge key={paramIndex} variant="secondary" className={getParameterColor(param)}>
                            {param}
                          </Badge>)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={dispatchCount > 0 ? "default" : "secondary"}>
                        {dispatchCount} {dispatchCount === 1 ? "disparo" : "disparos"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => openPreview(config.day, config.parameters)} 
                          disabled={dispatchCount === 0}
                          className="hover:bg-blue-50 hover:border-blue-200"
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          Prévia
                        </Button>
                        <Button 
                          size="sm" 
                          onClick={() => exportCSVByDay(config.day, config.parameters)}
                          disabled={dispatchCount === 0}
                          className="bg-gradient-success text-white shadow-custom-sm hover:scale-105 transition-all duration-200"
                        >
                          <Download className="w-3 h-3 mr-1" />
                          CSV
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>;
            })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Diálogos */}
      <DispatchPreviewModal
        open={previewModalOpen}
        onOpenChange={setPreviewModalOpen}
        day={selectedDay.day}
        parameters={selectedDay.parameters}
      />
      <TrocarTelefoneDialog 
        open={trocarTelefoneOpen} 
        onOpenChange={setTrocarTelefoneOpen} 
      />
      <IncluirBlockListDialog 
        open={incluirBlockListOpen} 
        onOpenChange={setIncluirBlockListOpen}
      />
    </div>;
};
export default Dispatch;