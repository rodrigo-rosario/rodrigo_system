import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Activity, 
  Calendar as CalendarIcon, 
  Download, 
  Filter, 
  Search, 
  FileText,
  Database,
  Trash2,
  Upload,
  Eye,
  Shield,
  RefreshCw,
  User,
  Clock
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface SystemLog {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  action: string;
  description: string | null;
  details: any;
  created_at: string;
}

const actionIcons: Record<string, any> = {
  IMPORT_DATA: Upload,
  EXPORT_DATA: Download,
  DELETE_DATA: Trash2,
  HYGIENE: Shield,
  CREATE_VIEW: Eye,
  UPDATE_DATA: RefreshCw,
  LOGIN: User,
  LOGOUT: User,
  CREATE_STRATEGY: FileText,
  DELETE_STRATEGY: Trash2,
  CREATE_TEMPLATE: FileText,
  DELETE_TEMPLATE: Trash2,
  MANUAL_DATA: Database,
  DEFAULT: Activity
};

const actionColors: Record<string, string> = {
  IMPORT_DATA: "bg-blue-100 text-blue-800 border-blue-200",
  EXPORT_DATA: "bg-green-100 text-green-800 border-green-200",
  DELETE_DATA: "bg-red-100 text-red-800 border-red-200",
  HYGIENE: "bg-purple-100 text-purple-800 border-purple-200",
  CREATE_VIEW: "bg-indigo-100 text-indigo-800 border-indigo-200",
  UPDATE_DATA: "bg-orange-100 text-orange-800 border-orange-200",
  LOGIN: "bg-emerald-100 text-emerald-800 border-emerald-200",
  LOGOUT: "bg-gray-100 text-gray-800 border-gray-200",
  CREATE_STRATEGY: "bg-cyan-100 text-cyan-800 border-cyan-200",
  DELETE_STRATEGY: "bg-red-100 text-red-800 border-red-200",
  CREATE_TEMPLATE: "bg-teal-100 text-teal-800 border-teal-200",
  DELETE_TEMPLATE: "bg-red-100 text-red-800 border-red-200",
  MANUAL_DATA: "bg-violet-100 text-violet-800 border-violet-200"
};

const actionLabels: Record<string, string> = {
  IMPORT_DATA: "Importação de Dados",
  EXPORT_DATA: "Exportação de Dados",
  DELETE_DATA: "Exclusão de Dados",
  HYGIENE: "Higienização",
  CREATE_VIEW: "Criação de Visão",
  UPDATE_DATA: "Atualização de Dados",
  LOGIN: "Login",
  LOGOUT: "Logout",
  CREATE_STRATEGY: "Criação de Estratégia",
  DELETE_STRATEGY: "Exclusão de Estratégia",
  CREATE_TEMPLATE: "Criação de Template",
  DELETE_TEMPLATE: "Exclusão de Template",
  MANUAL_DATA: "Dados Manuais"
};

export default function Logs() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedLog, setSelectedLog] = useState<SystemLog | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  
  // Filtros
  const [actionFilter, setActionFilter] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);
  
  const logsPerPage = 50;

  useEffect(() => {
    if (user) {
      checkAdminStatus();
    }
  }, [user]);

  useEffect(() => {
    if (isAdmin) {
      fetchLogs();
    }
  }, [isAdmin, actionFilter, dateFrom, dateTo, currentPage]);

  const checkAdminStatus = async () => {
    if (!user) return;

    try {
      const { data } = await supabase.rpc('current_user_has_role', { _role: 'admin' });
      const { data: masterData } = await supabase.rpc('current_user_has_role', { _role: 'master' });
      setIsAdmin(data || masterData || false);
    } catch (error) {
      console.error('Erro ao verificar status de admin:', error);
      setIsAdmin(false);
    }
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_system_logs', {
        _limit: logsPerPage,
        _offset: (currentPage - 1) * logsPerPage,
        _action_filter: actionFilter || null,
        _date_from: dateFrom ? dateFrom.toISOString() : null,
        _date_to: dateTo ? dateTo.toISOString() : null
      });

      if (error) throw error;

      setLogs(data || []);
    } catch (error) {
      console.error('Erro ao buscar logs:', error);
      toast({
        title: "Erro ao carregar logs",
        description: "Não foi possível carregar os logs do sistema",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action: string) => {
    const Icon = actionIcons[action] || actionIcons.DEFAULT;
    return <Icon className="w-4 h-4" />;
  };

  const getActionColor = (action: string) => {
    return actionColors[action] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const getActionLabel = (action: string) => {
    return actionLabels[action] || action;
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = !searchTerm || 
      log.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const openLogDetails = (log: SystemLog) => {
    setSelectedLog(log);
    setDetailsOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-r from-red-500 to-red-600 rounded-xl">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Acesso Negado</h1>
            <p className="text-muted-foreground">Você não tem permissão para acessar os logs do sistema</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Logs do Sistema</h1>
          <p className="text-muted-foreground">Histórico de todas as ações realizadas no sistema</p>
        </div>
      </div>

      {/* Filtros */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Nome, email ou descrição..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tipo de Ação</Label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas as ações" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(actionLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Data Início</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "justify-start text-left font-normal",
                      !dateFrom && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, "dd/MM/yyyy", { locale: ptBR }) : "Selecionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateFrom}
                    onSelect={(date) => {
                      if (date) {
                        // Garantir que a data seja preservada no timezone de São Paulo
                        const saoPauloDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
                        setDateFrom(saoPauloDate);
                      } else {
                        setDateFrom(undefined);
                      }
                    }}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Data Fim</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "justify-start text-left font-normal",
                      !dateTo && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, "dd/MM/yyyy", { locale: ptBR }) : "Selecionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateTo}
                    onSelect={(date) => {
                      if (date) {
                        // Garantir que a data seja preservada no timezone de São Paulo
                        const saoPauloDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
                        setDateTo(saoPauloDate);
                      } else {
                        setDateTo(undefined);
                      }
                    }}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={fetchLogs}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                setActionFilter("");
                setSearchTerm("");
                setDateFrom(undefined);
                setDateTo(undefined);
                setCurrentPage(1);
              }}
            >
              Limpar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabela de Logs */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle>Logs do Sistema</CardTitle>
          <CardDescription>
            {filteredLogs.length} registros encontrados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ação</TableHead>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Detalhes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={`flex items-center gap-1 w-fit ${getActionColor(log.action)}`}
                      >
                        {getActionIcon(log.action)}
                        {getActionLabel(log.action)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{log.user_name}</p>
                        <p className="text-sm text-muted-foreground">{log.user_email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="max-w-xs truncate">{log.description || "Sem descrição"}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Clock className="w-3 h-3" />
                        {format(new Date(log.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </div>
                    </TableCell>
                    <TableCell>
                      {log.details && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openLogDetails(log)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Paginação */}
          <div className="flex items-center justify-between mt-4">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Anterior
            </Button>
            <span className="text-sm text-muted-foreground">
              Página {currentPage}
            </span>
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => prev + 1)}
              disabled={filteredLogs.length < logsPerPage}
            >
              Próximo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de Detalhes */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Detalhes do Log
            </DialogTitle>
            <DialogDescription>
              Informações detalhadas da ação realizada
            </DialogDescription>
          </DialogHeader>
          
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Ação</Label>
                  <Badge 
                    variant="outline" 
                    className={`flex items-center gap-1 w-fit mt-1 ${getActionColor(selectedLog.action)}`}
                  >
                    {getActionIcon(selectedLog.action)}
                    {getActionLabel(selectedLog.action)}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Data/Hora</Label>
                  <p className="text-sm mt-1">
                    {format(new Date(selectedLog.created_at), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })}
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Usuário</Label>
                <div className="mt-1">
                  <p className="font-medium">{selectedLog.user_name}</p>
                  <p className="text-sm text-muted-foreground">{selectedLog.user_email}</p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Descrição</Label>
                <p className="text-sm mt-1">{selectedLog.description || "Sem descrição"}</p>
              </div>

              {selectedLog.details && (
                <div>
                  <Label className="text-sm font-medium">Detalhes Técnicos</Label>
                  <ScrollArea className="h-32 w-full mt-1 border rounded-md p-3">
                    <pre className="text-xs">
                      {JSON.stringify(selectedLog.details, null, 2)}
                    </pre>
                  </ScrollArea>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}