import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Phone,
  CheckCircle,
  AlertTriangle,
  Loader2,
  MessageSquare,
  Smartphone,
  Download,
  ChevronLeft,
  ChevronRight,
  FileDown,
  User,
  Search,
  Filter
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import { formatCpfCnpj } from "@/lib/utils";
import * as XLSX from 'xlsx';
import { RegistrosHigienizacaoTab } from "@/components/RegistrosHigienizacaoTab";

import { useEffect } from "react";

export default function Hygiene() {
  const { messagesSent, setMessagesSent, importedData } = useData();
  const { toast } = useToast();
  const [isValidating, setIsValidating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [unitaryCpfCnpj, setUnitaryCpfCnpj] = useState("");
  const [unitaryPhone, setUnitaryPhone] = useState("");
  const [unitaryIsValidating, setUnitaryIsValidating] = useState(false);
  const [unitaryResult, setUnitaryResult] = useState<any>(null);
  const [foundClientData, setFoundClientData] = useState<any>(null);
  const [searchCpfCnpj, setSearchCpfCnpj] = useState("");
  const [searchIsLoading, setSearchIsLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<any>(null);
  
  // Estados para credenciais da API Lemit
  const [lemitApiKey, setLemitApiKey] = useState("");
  const [lemitUserId, setLemitUserId] = useState("");
  
  // Estados para filtro de faixa de atraso (mínimo e máximo)
  const [delayMin, setDelayMin] = useState("");
  const [delayMax, setDelayMax] = useState("");
  
  // Estados para higienização da base
  const [isHygienizing, setIsHygienizing] = useState(false);
  const [hygieneProgress, setHygieneProgress] = useState(0);

  // Carregar credenciais do localStorage
  useEffect(() => {
    const savedApiKey = localStorage.getItem('lemit_api_key');
    const savedUserId = localStorage.getItem('lemit_user_id');
    if (savedApiKey) setLemitApiKey(savedApiKey);
    if (savedUserId) setLemitUserId(savedUserId);
  }, []);

  // Função para validar telefone via API Lemit
  const validatePhoneLemit = async (phone: string) => {
    if (!lemitApiKey) {
      throw new Error('API Key da Lemit não configurada');
    }

    try {
      const response = await fetch('https://api.lemit.com.br/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${lemitApiKey}`,
          'User-ID': lemitUserId || ''
        },
        body: JSON.stringify({
          phone: phone
        })
      });

      if (!response.ok) {
        throw new Error(`Erro na API: ${response.status}`);
      }

      const data = await response.json();
      return {
        valido: data.valid || false,
        tipoLinha: (data.type === 'mobile' ? 'móvel' : data.type === 'fixed' ? 'fixo' : 'fixo') as 'móvel' | 'fixo',
        possuiWhatsapp: data.hasWhatsapp || false,
        operadora: data.carrier || 'desconhecida'
      };
    } catch (error) {
      console.error('Erro na validação Lemit:', error);
      throw error;
    }
  };

  // Função para filtrar mensagens por faixa de atraso (mínimo e máximo)
  const getFilteredMessagesByDelay = () => {
    if (!delayMin && !delayMax) return messagesSent;
    
    return messagesSent.filter(message => {
      const atraso = message.atraso;
      const min = delayMin ? parseInt(delayMin) : 0;
      const max = delayMax ? parseInt(delayMax) : Number.MAX_SAFE_INTEGER;
      
      return atraso >= min && atraso <= max;
    });
  };

  // Validação em lote usando API Lemit
  const validateWithLemit = async () => {
    if (!lemitApiKey || !lemitUserId) {
      toast({
        title: "Credenciais não configuradas",
        description: "Configure a API Key e User ID da Lemit primeiro.",
        variant: "destructive",
      });
      return;
    }

    const filteredMessages = getFilteredMessagesByDelay();
    
    if (filteredMessages.length === 0) {
      toast({
        title: "Nenhuma mensagem para validar",
        description: "Não há mensagens na faixa de atraso especificada.",
        variant: "destructive",
      });
      return;
    }

    setIsValidating(true);
    setProgress(0);

    try {
      const updatedMessages = [...messagesSent];
      let validated = 0;
      let errors = 0;

      for (let i = 0; i < filteredMessages.length; i++) {
        const message = filteredMessages[i];
        
        try {
          const validation = await validatePhoneLemit(message.telefone);
          
          const messageIndex = updatedMessages.findIndex(m => m.id === message.id);
          if (messageIndex !== -1) {
            updatedMessages[messageIndex] = {
              ...updatedMessages[messageIndex],
              telefoneValido: validation.valido,
              tipoLinha: validation.tipoLinha,
              possuiWhatsapp: validation.possuiWhatsapp,
              operadora: validation.operadora
            };
          }
          
          validated++;
        } catch (error) {
          errors++;
          console.error(`Erro ao validar ${message.telefone}:`, error);
        }

        setProgress(((i + 1) / filteredMessages.length) * 100);
        
        // Delay entre requisições para evitar rate limit
        if (i < filteredMessages.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      setMessagesSent(updatedMessages);

      toast({
        title: "Validação concluída!",
        description: `${validated} telefones validados, ${errors} erros.`,
      });

    } catch (error) {
      toast({
        title: "Erro na validação",
        description: "Ocorreu um erro durante a validação. Verifique suas credenciais.",
        variant: "destructive",
      });
    } finally {
      setIsValidating(false);
      setProgress(0);
    }
  };

  const searchClientData = (cpfCnpj: string) => {
    if (!cpfCnpj.trim()) {
      setFoundClientData(null);
      return;
    }

    // Normalizar CPF/CNPJ para busca (remover formatação)
    const normalizedInput = cpfCnpj.replace(/\D/g, '');
    
    // Buscar nos dados de mensagens enviadas
    const foundInMessages = messagesSent.find(message => {
      const normalizedCpf = String(message.cpfCnpjDisparo || '').replace(/\D/g, '');
      return normalizedCpf === normalizedInput;
    });

    // Buscar nos dados importados
    const foundInImported = importedData.find(data => {
      const normalizedCpf = String(data.cpfCnpjDisparo || data.cpfCnpj || '').replace(/\D/g, '');
      return normalizedCpf === normalizedInput;
    });

    const foundData = foundInMessages || foundInImported;
    
    if (foundData) {
      setFoundClientData(foundData);
      // Auto-preencher telefone se encontrado
      if (foundData.telefone && !unitaryPhone) {
        setUnitaryPhone(String(foundData.telefone));
      }
    } else {
      setFoundClientData(null);
    }
  };

  // Validação unitária usando API Lemit
  const validateUnitaryPhone = async () => {
    if (!unitaryCpfCnpj.trim() || !unitaryPhone.trim()) {
      toast({
        title: "Dados necessários",
        description: "Preencha tanto o CPF/CNPJ quanto o telefone.",
        variant: "destructive",
      });
      return;
    }

    if (!lemitApiKey || !lemitUserId) {
      toast({
        title: "Credenciais não configuradas",
        description: "Configure a API Key e User ID da Lemit primeiro.",
        variant: "destructive",
      });
      return;
    }

    setUnitaryIsValidating(true);

    try {
      const validation = await validatePhoneLemit(unitaryPhone);

      const result = {
        cpfCnpj: unitaryCpfCnpj,
        telefone: unitaryPhone,
        telefoneValido: validation.valido,
        possuiWhatsapp: validation.possuiWhatsapp,
        tipoLinha: validation.tipoLinha,
        operadora: validation.operadora,
        validatedAt: new Date().toLocaleString(),
        clientData: foundClientData
      };

      setUnitaryResult(result);

      toast({
        title: "Validação concluída!",
        description: `Telefone ${validation.valido ? 'válido' : 'inválido'} ${validation.possuiWhatsapp ? 'com WhatsApp' : 'sem WhatsApp'}.`,
      });

    } catch (error) {
      toast({
        title: "Erro na validação",
        description: "Ocorreu um erro ao validar o telefone. Verifique suas credenciais.",
        variant: "destructive",
      });
    } finally {
      setUnitaryIsValidating(false);
    }
  };

  const searchClientFullData = async () => {
    if (!searchCpfCnpj.trim()) {
      toast({
        title: "CPF/CNPJ necessário",
        description: "Digite um CPF ou CNPJ para pesquisar.",
        variant: "destructive",
      });
      return;
    }

    if (!lemitApiKey) {
      toast({
        title: "API Key não configurada",
        description: "Configure a API Key da Lemit primeiro.",
        variant: "destructive",
      });
      return;
    }

    setSearchIsLoading(true);

    try {
      // Normalizar CPF/CNPJ para busca
      const normalizedInput = searchCpfCnpj.replace(/\D/g, '');
      
      // Buscar nos dados locais primeiro
      const foundInMessages = messagesSent.find(message => {
        const normalizedCpf = String(message.cpfCnpjDisparo || '').replace(/\D/g, '');
        return normalizedCpf === normalizedInput;
      });

      const foundInImported = importedData.find(data => {
        const normalizedCpf = String(data.cpfCnpjDisparo || data.cpfCnpj || '').replace(/\D/g, '');
        return normalizedCpf === normalizedInput;
      });

      const localData = foundInMessages || foundInImported;

      // Fazer a consulta usando a Edge Function
      const response = await fetch('https://hjyerupixetyaozffjsi.supabase.co/functions/v1/lemit-consultation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqeWVydXBpeGV0eWFvemZmanNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzNjU1MjUsImV4cCI6MjA2Nzk0MTUyNX0.qb075v2LrRxsjCRb42tIHU8L91ipotyqAH_KSfErJ58`
        },
        body: JSON.stringify({
          cpfCnpj: searchCpfCnpj,
          apiKey: lemitApiKey
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `Erro ${response.status}`);
      }

      if (result.success && result.data) {
        // A API pode retornar estruturas diferentes para CPF e CNPJ
        const apiData = result.data.pessoa || result.data.empresa || result.data;
        const isCompany = searchCpfCnpj.replace(/\D/g, '').length === 14;

        // Mapear os dados da API para o formato esperado
        const fullData = {
          cpfCnpj: searchCpfCnpj,
          nomeRazaoSocial: isCompany ? 
            (apiData.razao_social || apiData.nome || "Não informado") : 
            (apiData.nome || apiData.razao_social || localData?.cliente || "Não informado"),
          nomeFantasia: apiData.nome_fantasia || "Não informado",
          tipo: result.tipo || (isCompany ? "Pessoa Jurídica" : "Pessoa Física"),
          situacao: apiData.situacao_cpf || apiData.situacao_cnpj || apiData.situacao || "Não informado",
          
          // Telefones - diferentes estruturas para CPF/CNPJ
          telefones: apiData.celulares ? apiData.celulares.map((cel: any) => ({
            numero: `(${cel.ddd}) ${cel.numero}`,
            tipo: "Celular",
            whatsapp: cel.whatsapp || false,
            ranking: cel.ranking || 1
          })) : (apiData.telefones ? apiData.telefones.map((tel: any) => ({
            numero: tel.numero || tel.telefone,
            tipo: tel.tipo || "Principal",
            whatsapp: tel.whatsapp || false
          })) : [
            { numero: localData?.telefone || "Não informado", tipo: "Principal", whatsapp: false }
          ]),
          
          // Emails
          emails: apiData.emails ? apiData.emails.map((email: any) => ({
            email: email.email,
            tipo: email.tipo || "Principal",
            ranking: email.ranking || 1,
            possui_cookie: email.possui_cookie || false
          })) : [
            { email: "Não informado", tipo: "Principal", ranking: 1 }
          ],
          
          // Endereços - estrutura mais completa
          enderecos: apiData.enderecos ? apiData.enderecos.map((end: any) => ({
            tipo: end.tipo || "Principal",
            logradouro: end.endereco || end.logradouro || "Não informado",
            numero: end.numero || "",
            complemento: end.complemento || "",
            bairro: end.bairro || "Não informado",
            cidade: end.cidade || "Não informado",
            uf: end.uf || "Não informado",
            cep: end.cep || "Não informado",
            ranking: end.ranking || 1
          })) : [
            {
              tipo: "Principal",
              logradouro: "Não informado",
              numero: "",
              complemento: "",
              bairro: "Não informado",
              cidade: "Não informado",
              uf: "Não informado",
              cep: "Não informado"
            }
          ],
          
          // Dados específicos por tipo
          dadosAdicionais: {
            dataConsulta: result.data.data_consulta || "Não informado",
            fonte: "API Lemit",
            
            // Dados pessoa física
            ...(isCompany ? {} : {
              dataNascimento: apiData.data_nascimento || "Não informado",
              sexo: apiData.sexo || "Não informado",
              nomeMae: apiData.nome_mae || "Não informado",
              renda: apiData.renda || "Não informado",
              ocupacao: apiData.ocupacao || "Não informado",
              falecido: apiData.falecido || false,
              riscoCredito: apiData.risco_credito?.score_credito || "Não informado",
              participacaoSocietaria: apiData.participacao_societaria || []
            }),
            
            // Dados pessoa jurídica
            ...(isCompany ? {
              cnae: apiData.cnae || "Não informado",
              atividadePrincipal: apiData.atividade_principal || "Não informado",
              capitalSocial: apiData.capital_social || "Não informado",
              dataAbertura: apiData.data_abertura || "Não informado",
              naturezaJuridica: apiData.natureza_juridica || "Não informado",
              porte: apiData.porte || "Não informado",
              socios: apiData.socios || []
            } : {}),
            
            // Dados brutos para debug
            dadosBrutos: apiData
          },
          localData: localData,
          consultadoEm: new Date().toLocaleString()
        };

        setSearchResult(fullData);

        toast({
          title: "Pesquisa concluída!",
          description: "Dados encontrados na API Lemit.",
        });
      } else {
        throw new Error("Dados não encontrados");
      }

    } catch (error) {
      console.error('Erro na consulta Lemit:', error);
      
      // Em caso de erro, mostrar dados locais se disponíveis
      const normalizedInput = searchCpfCnpj.replace(/\D/g, '');
      const foundInMessages = messagesSent.find(message => {
        const normalizedCpf = String(message.cpfCnpjDisparo || '').replace(/\D/g, '');
        return normalizedCpf === normalizedInput;
      });

      const foundInImported = importedData.find(data => {
        const normalizedCpf = String(data.cpfCnpjDisparo || data.cpfCnpj || '').replace(/\D/g, '');
        return normalizedCpf === normalizedInput;
      });

      const localData = foundInMessages || foundInImported;

      if (localData) {
        const fallbackData = {
          cpfCnpj: searchCpfCnpj,
          nomeRazaoSocial: localData.cliente || "Não informado",
          nomeFantasia: "Não informado",
          tipo: normalizedInput.length === 11 ? "Pessoa Física" : "Pessoa Jurídica",
          situacao: "Não consultado",
          telefones: [
            { numero: localData.telefone || "Não informado", tipo: "Principal", whatsapp: false }
          ],
          emails: [
            { email: "Não informado", tipo: "Principal" }
          ],
          enderecos: [
            {
              tipo: "Principal",
              logradouro: "Não informado",
              bairro: "Não informado",
              cidade: "Não informado",
              uf: "Não informado",
              cep: "Não informado"
            }
          ],
          dadosAdicionais: {
            fonte: "Dados locais",
            erro: error.message
          },
          localData: localData,
          consultadoEm: new Date().toLocaleString()
        };

        setSearchResult(fallbackData);

        toast({
          title: "Erro na API, dados locais exibidos",
          description: `${error.message}. Mostrando dados disponíveis localmente.`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Erro na pesquisa",
          description: error.message || "Não foi possível consultar os dados.",
          variant: "destructive",
        });
      }
    } finally {
      setSearchIsLoading(false);
    }
  };

  // Função para higienizar base de dados com Lemit
  const higienizarTelefones = async () => {
    if (!lemitApiKey) {
      toast({
        title: "API Key não configurada",
        description: "Configure a API Key da Lemit primeiro.",
        variant: "destructive",
      });
      return;
    }

    if (messagesSent.length === 0) {
      toast({
        title: "Nenhum dado para higienizar",
        description: "Não há dados de telefones para higienizar. Importe dados primeiro.",
        variant: "destructive",
      });
      return;
    }

    setIsHygienizing(true);
    setHygieneProgress(0);

    try {
      const updatedMessages = [...messagesSent];
      let validados = 0;
      let invalidos = 0;
      let comWhatsapp = 0;
      let erros = 0;
      
      for (let i = 0; i < updatedMessages.length; i++) {
        const item = updatedMessages[i];
        const telefone = item.telefone?.toString().replace(/\D/g, '');

        if (!telefone || telefone.length < 10) {
          erros++;
          setHygieneProgress(((i + 1) / updatedMessages.length) * 100);
          continue;
        }

        try {
          const response = await fetch('https://api.lemit.com.br/validate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${lemitApiKey}`,
              'User-ID': lemitUserId || ''
            },
            body: JSON.stringify({
              phone: telefone
            })
          });

          const result = await response.json();

          // Atualizar item com dados da validação
          updatedMessages[i] = {
            ...item,
            telefoneValido: result.valid || false,
            tipoLinha: (result.type === 'mobile' ? 'móvel' : result.type === 'fixed' ? 'fixo' : 'fixo') as 'móvel' | 'fixo',
            possuiWhatsapp: result.hasWhatsapp || false,
            operadora: result.carrier || 'desconhecida'
          };

          if (result.valid) validados++;
          else invalidos++;
          
          if (result.hasWhatsapp) comWhatsapp++;

        } catch (error) {
          console.error(`Erro ao validar ${telefone}:`, error);
          erros++;
          
          // Marcar como erro na validação
          updatedMessages[i] = {
            ...item,
            telefoneValido: false,
            tipoLinha: 'fixo' as 'móvel' | 'fixo',
            possuiWhatsapp: false,
            operadora: 'erro'
          };
        }

        setHygieneProgress(((i + 1) / updatedMessages.length) * 100);
        
        // Delay para evitar rate limit
        if (i < updatedMessages.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      setMessagesSent(updatedMessages);

      toast({
        title: "Higienização finalizada!",
        description: `${validados} válidos, ${invalidos} inválidos, ${comWhatsapp} com WhatsApp, ${erros} erros.`,
      });

    } catch (error) {
      toast({
        title: "Erro na higienização",
        description: "Ocorreu um erro durante a higienização. Verifique suas credenciais.",
        variant: "destructive",
      });
    } finally {
      setIsHygienizing(false);
      setHygieneProgress(0);
    }
  };

  // Função para exportar validação em lote
  const exportBulkValidation = () => {
    const validatedData = messagesSent.filter(m => m.telefoneValido !== undefined);
    
    if (validatedData.length === 0) {
      toast({
        title: "Nenhum dado para exportar",
        description: "Execute a validação em lote primeiro.",
        variant: "destructive",
      });
      return;
    }

    // Preparar dados para Excel
    const excelData = [
      // Cabeçalho
      ['CPF/CNPJ', 'TELEFONE', 'TIPO', 'OBSERVAÇÃO', 'STATUS', 'RETORNO URA', 'WHATSAPP', 'AUTORIZADO'],
      // Dados
      ...validatedData.map(item => {
        const cpfCnpj = formatCpfCnpj(item.cpfCnpjDisparo);
        const telefone = item.telefone;
        const tipo = item.tipoLinha === 'móvel' ? 'movel' : 'residencial';
        const observacao = '';
        const status = item.telefoneValido ? 'VÁLIDO' : 'INVÁLIDO';
        const retornoUra = '';
        const whatsapp = item.possuiWhatsapp ? '1' : '0';
        const autorizado = '1';
        
        return [cpfCnpj, telefone, tipo, observacao, status, retornoUra, whatsapp, autorizado];
      })
    ];

    // Criar workbook e worksheet
    const ws = XLSX.utils.aoa_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Validação Lote');

    // Gerar arquivo Excel
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `validacao_lote_${new Date().toISOString().split('T')[0]}.xlsx`;
    link.click();
    
    toast({
      title: "Exportação concluída!",
      description: `${validatedData.length} registros exportados em Excel.`,
    });
  };

  // Função para exportar telefones com erro
  const exportErrorPhones = () => {
    const errorPhones = messagesSent.filter(m => m.telefoneValido === false);
    
    if (errorPhones.length === 0) {
      toast({
        title: "Nenhum erro encontrado",
        description: "Não há telefones com erro para exportar.",
        variant: "destructive",
      });
      return;
    }

    // Preparar dados para Excel
    const excelData = [
      // Cabeçalho
      ['CNPJ/CPF', 'Nome', 'Telefone com erro'],
      // Dados
      ...errorPhones.map(phone => [
        formatCpfCnpj(phone.cpfCnpjDisparo),
        phone.cliente,
        phone.telefone
      ])
    ];

    // Criar workbook e worksheet
    const ws = XLSX.utils.aoa_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Telefones com Erro');

    // Gerar arquivo Excel
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `telefones_com_erro_${new Date().toISOString().split('T')[0]}.xlsx`;
    link.click();
    
    toast({
      title: "Exportação concluída!",
      description: `${errorPhones.length} telefones com erro foram exportados em Excel.`,
    });
  };

  const validatedCount = messagesSent.filter(m => m.telefoneValido !== undefined).length;
  const validPhones = messagesSent.filter(m => m.telefoneValido === true).length;
  const invalidPhones = messagesSent.filter(m => m.telefoneValido === false).length;
  const withWhatsapp = messagesSent.filter(m => m.possuiWhatsapp === true).length;
  const mobileLines = messagesSent.filter(m => m.tipoLinha === 'móvel').length;

  // Paginação
  const validatedMessages = messagesSent.filter(m => m.telefoneValido !== undefined);
  const totalPages = Math.ceil(validatedMessages.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentMessages = validatedMessages.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(totalPages, page)));
  };

  const stats = [
    {
      title: "Total Validados",
      value: validatedCount,
      total: messagesSent.length,
      color: "text-primary",
      icon: Phone
    },
    {
      title: "Telefones Válidos",
      value: validPhones,
      total: validatedCount,
      color: "text-success",
      icon: CheckCircle
    },
    {
      title: "Com WhatsApp",
      value: withWhatsapp,
      total: validatedCount,
      color: "text-success",
      icon: MessageSquare
    },
    {
      title: "Linhas Móveis",
      value: mobileLines,
      total: validatedCount,
      color: "text-warning",
      icon: Smartphone
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Higienização de Dados
        </h1>
        <p className="text-muted-foreground">
          Valide telefones e limpe sua base de dados usando a API Lemit
        </p>
        {(!lemitApiKey || !lemitUserId) && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mt-4">
            <div className="flex items-center gap-2 text-orange-700">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-medium">Configuração necessária</span>
            </div>
            <p className="text-orange-600 mt-1">
              Configure suas credenciais da API Lemit na página de <strong>Configurações</strong> para usar as funcionalidades de validação.
            </p>
          </div>
        )}
      </div>

      <Tabs defaultValue="bulk" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="bulk">Validação em Lote</TabsTrigger>
          <TabsTrigger value="unitary">Validação Unitária</TabsTrigger>
          <TabsTrigger value="search">Pesquisa de Dados</TabsTrigger>
        </TabsList>

        <TabsContent value="bulk" className="space-y-6">
          {/* Bulk Validation */}
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Validação em Lote
              </CardTitle>
              <CardDescription>
                Valide telefones filtrados por faixa de atraso
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filtro de Faixa de Atraso - Mínimo e Máximo */}
              <div className="space-y-4">
                <Label>Filtrar por Dias de Atraso</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="delay-min" className="text-sm text-muted-foreground">Mínimo</Label>
                    <Input
                      id="delay-min"
                      type="number"
                      min="0"
                      value={delayMin}
                      onChange={(e) => setDelayMin(e.target.value)}
                      placeholder="Ex: 1"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="delay-max" className="text-sm text-muted-foreground">Máximo</Label>
                    <Input
                      id="delay-max"
                      type="number"
                      min="0"
                      value={delayMax}
                      onChange={(e) => setDelayMax(e.target.value)}
                      placeholder="Ex: 30"
                    />
                  </div>
                </div>
                
                {/* Informação sobre quantos registros serão validados */}
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  <span>
                    {getFilteredMessagesByDelay().length} telefones serão validados
                    {(delayMin || delayMax) && ` (${delayMin || '0'} a ${delayMax || '∞'} dias)`}
                  </span>
                </div>
              </div>

              <Button 
                onClick={validateWithLemit}
                disabled={isValidating || getFilteredMessagesByDelay().length === 0 || !lemitApiKey || !lemitUserId}
                className="w-full"
              >
                {isValidating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Validando...
                  </>
                ) : (
                  <>
                    <Phone className="h-4 w-4 mr-2" />
                    Validar {getFilteredMessagesByDelay().length} Telefones
                  </>
                )}
              </Button>

              <Button 
                onClick={higienizarTelefones}
                disabled={isHygienizing || messagesSent.length === 0 || !lemitApiKey}
                variant="secondary"
                className="w-full"
              >
                {isHygienizing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Higienizando...
                  </>
                ) : (
                  <>
                    <Phone className="h-4 w-4 mr-2" />
                    Higienizar com Lemit ({messagesSent.length} registros)
                  </>
                )}
              </Button>

              {isHygienizing && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progresso da higienização</span>
                    <span>{Math.round(hygieneProgress)}%</span>
                  </div>
                  <Progress value={hygieneProgress} className="w-full" />
                </div>
              )}

              {/* Export Button and Summary - appears after validation */}
              {validatedCount > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button 
                    onClick={exportBulkValidation}
                    variant="outline"
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Exportar Validação ({validatedCount} registros)
                  </Button>
                  
                  {/* Resumo rápido da validação */}
                  <div className="bg-background/50 p-3 rounded-lg">
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Válidos:</span>
                        <span className="font-medium text-success">{validPhones}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Inválidos:</span>
                        <span className="font-medium text-destructive">{invalidPhones}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">WhatsApp:</span>
                        <span className="font-medium text-primary">{withWhatsapp}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isValidating && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progresso da validação</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="unitary" className="space-y-6">
          {/* Unitary Validation */}
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Validação Unitária
              </CardTitle>
              <CardDescription>
                Valide um telefone específico usando CPF ou CNPJ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="unitary-cpf-cnpj">CPF ou CNPJ</Label>
                  <Input
                    id="unitary-cpf-cnpj"
                    placeholder="000.000.000-00 ou 00.000.000/0000-00"
                    value={unitaryCpfCnpj}
                    onChange={(e) => {
                      setUnitaryCpfCnpj(e.target.value);
                      searchClientData(e.target.value);
                    }}
                    disabled={unitaryIsValidating}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unitary-phone">Telefone</Label>
                  <Input
                    id="unitary-phone"
                    placeholder="(11) 99999-9999"
                    value={unitaryPhone}
                    onChange={(e) => setUnitaryPhone(e.target.value)}
                    disabled={unitaryIsValidating}
                  />
                </div>
              </div>

              {/* Client Data Found */}
              {foundClientData && (
                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-primary">Cliente Encontrado</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-muted-foreground">Nome:</p>
                        <p className="font-medium">{foundClientData.cliente || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="font-medium text-muted-foreground">CPF/CNPJ:</p>
                        <p className="font-medium">{formatCpfCnpj(foundClientData.cpfCnpjDisparo || foundClientData.cpfCnpj)}</p>
                      </div>
                      {foundClientData.contrato && (
                        <div>
                          <p className="font-medium text-muted-foreground">Contrato:</p>
                          <p className="font-medium">{foundClientData.contrato}</p>
                        </div>
                      )}
                      {foundClientData.valorAtualizado && (
                        <div>
                          <p className="font-medium text-muted-foreground">Valor:</p>
                          <p className="font-medium">R$ {Number(foundClientData.valorAtualizado).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                        </div>
                      )}
                      {foundClientData.atraso && (
                        <div>
                          <p className="font-medium text-muted-foreground">Atraso:</p>
                          <p className="font-medium">{foundClientData.atraso} dias</p>
                        </div>
                      )}
                      {foundClientData.telefone && (
                        <div>
                          <p className="font-medium text-muted-foreground">Telefone Cadastrado:</p>
                          <p className="font-medium font-mono">{foundClientData.telefone}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button 
                onClick={validateUnitaryPhone}
                disabled={unitaryIsValidating || !unitaryCpfCnpj.trim() || !unitaryPhone.trim() || !lemitApiKey || !lemitUserId}
                className="w-full"
              >
                {unitaryIsValidating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Validando...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Validar Telefone
                  </>
                )}
              </Button>

              {/* Unitary Result */}
              {unitaryResult && (
                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle className="text-lg">Resultado da Validação</CardTitle>
                    <CardDescription>
                      Validado em {unitaryResult.validatedAt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {/* Client Info */}
                      {unitaryResult.clientData && (
                        <div className="flex items-center justify-between p-3 bg-background/30 rounded-lg">
                          <div>
                            <p className="font-medium">Cliente</p>
                            <p className="text-sm text-muted-foreground">
                              {unitaryResult.clientData.cliente}
                            </p>
                            {unitaryResult.clientData.contrato && (
                              <p className="text-xs text-muted-foreground">Contrato: {unitaryResult.clientData.contrato}</p>
                            )}
                          </div>
                          {unitaryResult.clientData.valorAtualizado && (
                            <div className="text-right">
                              <p className="text-sm font-medium">
                                R$ {Number(unitaryResult.clientData.valorAtualizado).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                              {unitaryResult.clientData.atraso && (
                                <p className="text-xs text-muted-foreground">{unitaryResult.clientData.atraso} dias atraso</p>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between p-3 bg-background/30 rounded-lg">
                        <div>
                          <p className="font-medium">CPF/CNPJ</p>
                          <p className="text-sm text-muted-foreground">{formatCpfCnpj(unitaryResult.cpfCnpj)}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-background/30 rounded-lg">
                        <div>
                          <p className="font-medium">Telefone Validado</p>
                          <p className="text-sm text-muted-foreground font-mono">{unitaryResult.telefone}</p>
                        </div>
                        <div className="flex gap-2">
                          <Badge 
                            variant={unitaryResult.telefoneValido ? "default" : "destructive"}
                            className="text-xs"
                          >
                            {unitaryResult.telefoneValido ? "Válido" : "Inválido"}
                          </Badge>
                          <Badge 
                            variant={unitaryResult.possuiWhatsapp ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {unitaryResult.possuiWhatsapp ? "WhatsApp" : "Sem WPP"}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {unitaryResult.tipoLinha}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="search" className="space-y-6">
          {/* Data Search */}
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Pesquisa de Dados Completos
              </CardTitle>
              <CardDescription>
                Consulte informações completas usando apenas CPF ou CNPJ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="search-cpf-cnpj">CPF ou CNPJ</Label>
                <Input
                  id="search-cpf-cnpj"
                  placeholder="000.000.000-00 ou 00.000.000/0000-00"
                  value={searchCpfCnpj}
                  onChange={(e) => setSearchCpfCnpj(e.target.value)}
                  disabled={searchIsLoading}
                />
              </div>

              <Button 
                onClick={searchClientFullData}
                disabled={searchIsLoading || !searchCpfCnpj.trim()}
                className="w-full"
              >
                {searchIsLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Consultando...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Pesquisar Dados
                  </>
                )}
              </Button>

              {/* Search Result */}
              {searchResult && (
                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle className="text-lg">Dados Encontrados</CardTitle>
                    <CardDescription>
                      Consultado em {searchResult.consultadoEm}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 bg-background/30 rounded-lg">
                      <div>
                        <p className="font-medium text-muted-foreground">Nome/Razão Social:</p>
                        <p className="font-medium">{searchResult.nomeRazaoSocial}</p>
                        {searchResult.nomeFantasia && (
                          <p className="text-sm text-muted-foreground">Fantasia: {searchResult.nomeFantasia}</p>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-muted-foreground">CPF/CNPJ:</p>
                        <p className="font-medium">{formatCpfCnpj(searchResult.cpfCnpj)}</p>
                        <p className="text-sm text-muted-foreground">{searchResult.tipo} - {searchResult.situacao}</p>
                      </div>
                    </div>

                    {/* Local Data */}
                    {searchResult.localData && (
                      <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
                        <h4 className="font-medium text-primary mb-2">Dados do Sistema</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                          {searchResult.localData.contrato && (
                            <div>
                              <p className="font-medium text-muted-foreground">Contrato:</p>
                              <p>{searchResult.localData.contrato}</p>
                            </div>
                          )}
                          {searchResult.localData.valorAtualizado && (
                            <div>
                              <p className="font-medium text-muted-foreground">Valor:</p>
                              <p>R$ {Number(searchResult.localData.valorAtualizado).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                            </div>
                          )}
                          {searchResult.localData.atraso && (
                            <div>
                              <p className="font-medium text-muted-foreground">Atraso:</p>
                              <p>{searchResult.localData.atraso} dias</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Dados Principais */}
                    <div>
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Dados {searchResult.tipo === 'Pessoa Jurídica' ? 'da Empresa' : 'Pessoais'}
                      </h4>
                      <div className="bg-background/30 rounded-lg p-4 space-y-3">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="font-medium text-muted-foreground text-xs">Nome/Razão Social</p>
                            <p className="font-medium">{searchResult.nomeRazaoSocial}</p>
                          </div>
                          {searchResult.nomeFantasia !== "Não informado" && (
                            <div>
                              <p className="font-medium text-muted-foreground text-xs">Nome Fantasia</p>
                              <p>{searchResult.nomeFantasia}</p>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-muted-foreground text-xs">Situação</p>
                            <Badge variant={searchResult.situacao === 'REGULAR' || searchResult.situacao === 'ATIVA' ? 'default' : 'destructive'}>
                              {searchResult.situacao}
                            </Badge>
                          </div>
                          <div>
                            <p className="font-medium text-muted-foreground text-xs">Consultado em</p>
                            <p className="text-sm">{searchResult.consultadoEm}</p>
                          </div>
                        </div>
                        
                        {/* Dados específicos para PJ */}
                        {searchResult.tipo === 'Pessoa Jurídica' && searchResult.dadosAdicionais && (
                          <div className="border-t pt-3 space-y-2">
                            <div className="grid grid-cols-2 gap-4">
                              {searchResult.dadosAdicionais.cnae && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">CNAE</p>
                                  <div className="text-sm">
                                    {typeof searchResult.dadosAdicionais.cnae === 'object' ? (
                                      <div className="space-y-1">
                                        <p className="font-medium">{searchResult.dadosAdicionais.cnae.numero || ''}</p>
                                        <p className="text-xs text-muted-foreground">{searchResult.dadosAdicionais.cnae.descricao || ''}</p>
                                        {searchResult.dadosAdicionais.cnae.tipo && (
                                          <Badge variant="outline" className="text-xs">{searchResult.dadosAdicionais.cnae.tipo}</Badge>
                                        )}
                                      </div>
                                    ) : (
                                      <p>{searchResult.dadosAdicionais.cnae}</p>
                                    )}
                                  </div>
                                </div>
                              )}
                              {searchResult.dadosAdicionais.dataAbertura && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">Data Abertura</p>
                                  <p className="text-sm">{searchResult.dadosAdicionais.dataAbertura}</p>
                                </div>
                              )}
                              {searchResult.dadosAdicionais.porte && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">Porte</p>
                                  <p className="text-sm">{searchResult.dadosAdicionais.porte}</p>
                                </div>
                              )}
                              {searchResult.dadosAdicionais.capitalSocial && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">Capital Social</p>
                                  <p className="text-sm">R$ {Number(searchResult.dadosAdicionais.capitalSocial).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        
                        {/* Dados específicos para PF */}
                        {searchResult.tipo === 'Pessoa Física' && searchResult.dadosAdicionais && (
                          <div className="border-t pt-3 space-y-2">
                            <div className="grid grid-cols-2 gap-4">
                              {searchResult.dadosAdicionais.dataNascimento && searchResult.dadosAdicionais.dataNascimento !== "Não informado" && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">Data Nascimento</p>
                                  <p className="text-sm">{new Date(searchResult.dadosAdicionais.dataNascimento).toLocaleDateString('pt-BR')}</p>
                                </div>
                              )}
                              {searchResult.dadosAdicionais.sexo && searchResult.dadosAdicionais.sexo !== "Não informado" && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">Sexo</p>
                                  <p className="text-sm">{searchResult.dadosAdicionais.sexo}</p>
                                </div>
                              )}
                              {searchResult.dadosAdicionais.nomeMae && searchResult.dadosAdicionais.nomeMae !== "Não informado" && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">Nome da Mãe</p>
                                  <p className="text-sm">{searchResult.dadosAdicionais.nomeMae}</p>
                                </div>
                              )}
                              {searchResult.dadosAdicionais.ocupacao && searchResult.dadosAdicionais.ocupacao !== "Não informado" && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">Ocupação</p>
                                  <p className="text-sm">{searchResult.dadosAdicionais.ocupacao}</p>
                                </div>
                              )}
                              {searchResult.dadosAdicionais.riscoCredito && searchResult.dadosAdicionais.riscoCredito !== "Não informado" && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">Risco de Crédito</p>
                                  <Badge variant="outline">{searchResult.dadosAdicionais.riscoCredito}</Badge>
                                </div>
                              )}
                              {searchResult.dadosAdicionais.renda && searchResult.dadosAdicionais.renda !== "Não informado" && (
                                <div>
                                  <p className="font-medium text-muted-foreground text-xs">Renda</p>
                                  <p className="text-sm">R$ {Number(searchResult.dadosAdicionais.renda).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Phones */}
                    <div>
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Telefones ({searchResult.telefones.length})
                      </h4>
                      <div className="space-y-2">
                        {searchResult.telefones.map((tel: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-background/30 rounded-lg">
                            <div>
                              <p className="font-mono text-sm font-medium">{tel.numero}</p>
                              <p className="text-xs text-muted-foreground">{tel.tipo} {tel.ranking && `• Ranking ${tel.ranking}`}</p>
                            </div>
                            <div className="flex gap-1">
                              {tel.whatsapp && (
                                <Badge variant="default" className="text-xs">
                                  <MessageSquare className="h-3 w-3 mr-1" />
                                  WhatsApp
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Emails */}
                    <div>
                      <h4 className="font-medium mb-3">E-mails ({searchResult.emails.length})</h4>
                      <div className="space-y-2">
                        {searchResult.emails.map((email: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-background/30 rounded-lg">
                            <div>
                              <p className="text-sm font-medium">{email.email}</p>
                              <p className="text-xs text-muted-foreground">{email.tipo} {email.ranking && `• Ranking ${email.ranking}`}</p>
                            </div>
                            {email.possui_cookie && (
                              <Badge variant="outline" className="text-xs">Cookie</Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Addresses */}
                    <div>
                      <h4 className="font-medium mb-3">Endereços ({searchResult.enderecos.length})</h4>
                      <div className="space-y-3">
                        {searchResult.enderecos.map((endereco: any, index: number) => (
                          <div key={index} className="p-3 bg-background/30 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="outline" className="text-xs">{endereco.tipo} {endereco.ranking && `• Ranking ${endereco.ranking}`}</Badge>
                            </div>
                            <div className="text-sm space-y-1">
                              <p className="font-medium">{endereco.logradouro} {endereco.numero && `, ${endereco.numero}`}</p>
                              {endereco.complemento && <p className="text-muted-foreground">{endereco.complemento}</p>}
                              <p>{endereco.bairro} - {endereco.cidade}/{endereco.uf}</p>
                              <p className="text-muted-foreground">CEP: {endereco.cep}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Statistics - Only for bulk validation */}
      {validatedCount > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <Card key={index} className="bg-gradient-card border-0 shadow-custom-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      {stat.value.toLocaleString()}
                    </p>
                    {stat.total > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {((stat.value / stat.total) * 100).toFixed(1)}% do total
                      </p>
                    )}
                  </div>
                  <div className={`p-3 rounded-lg bg-background/50 ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Validation Results */}
      {validatedCount > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-success" />
                  Resultados da Validação
                </CardTitle>
                <CardDescription>
                  Resumo detalhado da higienização dos telefones
                </CardDescription>
              </div>
              {invalidPhones > 0 && (
                <Button onClick={exportErrorPhones} variant="outline" size="sm">
                  <FileDown className="h-4 w-4 mr-2" />
                  Exportar Erros ({invalidPhones})
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Validity Distribution */}
              <div className="space-y-4">
                <h3 className="font-semibold">Distribuição de Validade</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-success-light rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span className="text-sm font-medium">Telefones Válidos</span>
                    </div>
                    <Badge variant="default">
                      {validPhones} ({validatedCount > 0 ? ((validPhones / validatedCount) * 100).toFixed(1) : 0}%)
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-danger-light rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-danger" />
                      <span className="text-sm font-medium">Telefones Inválidos</span>
                    </div>
                    <Badge variant="destructive">
                      {invalidPhones} ({validatedCount > 0 ? ((invalidPhones / validatedCount) * 100).toFixed(1) : 0}%)
                    </Badge>
                  </div>
                </div>
              </div>

              {/* WhatsApp Distribution */}
              <div className="space-y-4">
                <h3 className="font-semibold">Disponibilidade WhatsApp</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-success-light rounded-lg">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-success" />
                      <span className="text-sm font-medium">Com WhatsApp</span>
                    </div>
                    <Badge variant="default">
                      {withWhatsapp} ({validatedCount > 0 ? ((withWhatsapp / validatedCount) * 100).toFixed(1) : 0}%)
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-warning-light rounded-lg">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-warning" />
                      <span className="text-sm font-medium">Linhas Móveis</span>
                    </div>
                    <Badge variant="secondary">
                      {mobileLines} ({validatedCount > 0 ? ((mobileLines / validatedCount) * 100).toFixed(1) : 0}%)
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Results with Pagination */}
      {validatedCount > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Todos os Resultados</CardTitle>
                <CardDescription>
                  {validatedMessages.length} telefones validados ({startIndex + 1}-{Math.min(endIndex, validatedMessages.length)} de {validatedMessages.length})
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentMessages.map((message) => (
                <div key={message.id} className="flex items-center justify-between p-3 bg-background/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      message.telefoneValido ? 'bg-success/10' : 'bg-danger/10'
                    }`}>
                      {message.telefoneValido ? (
                        <CheckCircle className="h-4 w-4 text-success" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-danger" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{message.cliente}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatCpfCnpj(message.cpfCnpjDisparo)}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {message.telefone}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Badge 
                      variant={message.telefoneValido ? "default" : "destructive"}
                      className="text-xs"
                    >
                      {message.telefoneValido ? "Válido" : "Inválido"}
                    </Badge>
                    {message.possuiWhatsapp !== undefined && (
                      <Badge 
                        variant={message.possuiWhatsapp ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {message.possuiWhatsapp ? "WhatsApp" : "Sem WPP"}
                      </Badge>
                    )}
                    {message.tipoLinha && (
                      <Badge variant="outline" className="text-xs">
                        {message.tipoLinha}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Página {currentPage} de {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Anterior
                  </Button>
                  
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNumber;
                      if (totalPages <= 5) {
                        pageNumber = i + 1;
                      } else if (currentPage <= 3) {
                        pageNumber = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNumber = totalPages - 4 + i;
                      } else {
                        pageNumber = currentPage - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNumber}
                          variant={currentPage === pageNumber ? "default" : "outline"}
                          size="sm"
                          onClick={() => goToPage(pageNumber)}
                          className="w-8 h-8 p-0"
                        >
                          {pageNumber}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Próxima
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}