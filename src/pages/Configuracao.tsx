import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Calendar, Upload, Database, Download, AlertTriangle, Settings, Clock, Shield, List } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUserType } from "@/hooks/useUserType";
import { AccessRestricted } from "@/components/AccessRestricted";
import * as XLSX from 'xlsx';

interface BlockedContact {
  telefone: string;
  vendedor: string;
  coordenador: string;
  supervisor: string;
}

interface ImportRecord {
  data: string;
  hora: string;
  arquivo: string;
  registros: number;
}

export default function Configuracao() {
  const { toast } = useToast();
  const { isCayenaUser, loading } = useUserType();
  const [updateDate, setUpdateDate] = useState(localStorage.getItem('updateDate') || '');
  const [updateTime, setUpdateTime] = useState(localStorage.getItem('updateTime') || '');
  const [lemitApiKey, setLemitApiKey] = useState(localStorage.getItem('lemit_api_key') || '');
  const [lemitUserId, setLemitUserId] = useState(localStorage.getItem('lemit_user_id') || '');
  const [blockedContacts, setBlockedContacts] = useState<BlockedContact[]>(
    JSON.parse(localStorage.getItem('blockedContacts') || '[]')
  );
  const [importRecords, setImportRecords] = useState<ImportRecord[]>(
    JSON.parse(localStorage.getItem('importRecords') || '[]')
  );

  // Mostrar loading enquanto verifica o tipo de usuário
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Se não for usuário Cayena, mostrar página de acesso restrito
  if (!isCayenaUser) {
    return (
      <AccessRestricted 
        title="Configurações - Acesso Restrito"
        message="As configurações do sistema estão disponíveis apenas para Usuários Cayena. Entre em contato com um administrador para obter acesso."
      />
    );
  }
  
  // Paginação para Block List
  const [blockListPage, setBlockListPage] = useState(1);
  const [blockListItemsPerPage, setBlockListItemsPerPage] = useState(25);
  const blockListTotalPages = Math.ceil(blockedContacts.length / blockListItemsPerPage);
  const blockListStartIndex = (blockListPage - 1) * blockListItemsPerPage;
  const blockListEndIndex = blockListStartIndex + blockListItemsPerPage;
  const paginatedBlockedContacts = blockedContacts.slice(blockListStartIndex, blockListEndIndex);

  // Paginação para Registro de Dados
  const [importRecordsPage, setImportRecordsPage] = useState(1);
  const [importRecordsItemsPerPage, setImportRecordsItemsPerPage] = useState(25);
  const importRecordsTotalPages = Math.ceil(importRecords.length / importRecordsItemsPerPage);
  const importRecordsStartIndex = (importRecordsPage - 1) * importRecordsItemsPerPage;
  const importRecordsEndIndex = importRecordsStartIndex + importRecordsItemsPerPage;
  const paginatedImportRecords = importRecords.slice(importRecordsStartIndex, importRecordsEndIndex);

  const handleUpdateDateTime = () => {
    localStorage.setItem('updateDate', updateDate);
    localStorage.setItem('updateTime', updateTime);
    toast({
      title: "Data de atualização salva",
      description: "A data será exibida no canto superior direito"
    });
  };

  const handleSaveLemitApi = () => {
    if (lemitApiKey && lemitUserId) {
      localStorage.setItem('lemit_api_key', lemitApiKey);
      localStorage.setItem('lemit_user_id', lemitUserId);
      toast({
        title: "Credenciais salvas!",
        description: "Configuração da API Lemit foi salva com sucesso"
      });
    } else {
      toast({
        title: "Erro",
        description: "Preencha tanto a API Key quanto o User ID",
        variant: "destructive"
      });
    }
  };

  const handleBlockListUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

        const blocked = jsonData.map(row => ({
          telefone: String(row.Telefone || row.telefone || '').trim(),
          vendedor: String(row.Vendedor || row.vendedor || '').trim(),
          coordenador: String(row['Coordenador (a)'] || row.coordenador || '').trim(),
          supervisor: String(row['Supervisor (a)'] || row.supervisor || '').trim()
        }));

        setBlockedContacts(blocked);
        localStorage.setItem('blockedContacts', JSON.stringify(blocked));
        setBlockListPage(1); // Reset para primeira página
        
        toast({
          title: "Block list importada",
          description: `${blocked.length} contatos bloqueados carregados`
        });
      } catch (error) {
        toast({
          title: "Erro ao importar",
          description: "Verifique o formato do arquivo",
          variant: "destructive"
        });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const exportBlockedData = () => {
    // Aqui você integraria com os dados importados para filtrar bloqueados
    // Por enquanto, vou criar um exemplo
    const blockedData = [
      {
        CNPJ: "12.345.678/0001-90",
        Nome: "Empresa Exemplo",
        Atraso: "30 dias",
        Vendedor: "João Silva",
        Coordenador: "Maria Santos",
        Supervisor: "Pedro Costa"
      }
    ];

    const ws = XLSX.utils.json_to_sheet(blockedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bloqueados");
    XLSX.writeFile(wb, "clientes_bloqueados.xlsx");

    toast({
      title: "Relatório exportado",
      description: "Arquivo de clientes bloqueados baixado"
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-primary rounded-xl">
          <Settings className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
          <p className="text-muted-foreground">Gerencie as configurações e dados do sistema</p>
        </div>
      </div>

      {/* Data de Atualização */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Data de Atualização</h2>
        </div>
        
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
            <Button onClick={handleUpdateDateTime} className="w-full md:w-auto">
              Salvar Data de Atualização
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* API Lemit */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="h-5 w-5 text-orange-600" />
          <h2 className="text-xl font-semibold text-foreground">Configuração da API</h2>
        </div>
        
        <Card className="bg-gradient-card border-0 shadow-custom-sm border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700">
              <AlertTriangle className="h-5 w-5" />
              API Lemit - Validação de Telefones
            </CardTitle>
            <CardDescription className="text-orange-600">
              ⚠️ <strong>Aviso de Segurança:</strong> Configure suas credenciais para validação de telefones. 
              As credenciais são armazenadas localmente no navegador. Para produção, recomende usar Supabase.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lemit-api-key">API Key Lemit</Label>
                <Input
                  id="lemit-api-key"
                  type="password"
                  placeholder="Sua API Key da Lemit"
                  value={lemitApiKey}
                  onChange={(e) => setLemitApiKey(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lemit-user-id">User ID</Label>
                <Input
                  id="lemit-user-id"
                  placeholder="Seu User ID da Lemit"
                  value={lemitUserId}
                  onChange={(e) => setLemitUserId(e.target.value)}
                />
              </div>
            </div>
            <Button onClick={handleSaveLemitApi} className="w-full md:w-auto">
              Salvar Credenciais da API
            </Button>
            
            {(lemitApiKey && lemitUserId) && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-green-700">
                  <Database className="h-4 w-4" />
                  <span className="font-medium">Credenciais configuradas</span>
                </div>
                <p className="text-green-600 text-sm mt-1">
                  As credenciais da API Lemit estão configuradas e prontas para uso na higienização.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Block List */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <List className="h-5 w-5 text-destructive" />
          <h2 className="text-xl font-semibold text-foreground">Gerenciamento de Block List</h2>
        </div>
        
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle>Block List - Telefones Bloqueados</CardTitle>
            <CardDescription>
              Importe uma lista de telefones bloqueados (Telefone, Vendedor, Coordenador, Supervisor)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="block-list-file">Arquivo Excel</Label>
              <Input
                id="block-list-file"
                type="file"
                accept=".xlsx,.xls"
                onChange={handleBlockListUpload}
              />
            </div>

            {blockedContacts.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    {blockedContacts.length} contatos bloqueados carregados
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="block-list-per-page" className="text-sm">Linhas por página:</Label>
                      <Select 
                        value={blockListItemsPerPage.toString()} 
                        onValueChange={(value) => {
                          setBlockListItemsPerPage(Number(value));
                          setBlockListPage(1);
                        }}
                      >
                        <SelectTrigger className="w-20" id="block-list-per-page">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="25">25</SelectItem>
                          <SelectItem value="50">50</SelectItem>
                          <SelectItem value="100">100</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={exportBlockedData} variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Exportar Bloqueados
                    </Button>
                  </div>
                </div>

                <div className="max-h-60 overflow-auto border rounded-lg">
                  <div className="grid grid-cols-4 gap-2 p-2 bg-muted font-semibold text-sm">
                    <div>Telefone</div>
                    <div>Vendedor</div>
                    <div>Coordenador</div>
                    <div>Supervisor</div>
                  </div>
                  {paginatedBlockedContacts.map((contact, index) => (
                    <div key={blockListStartIndex + index} className="grid grid-cols-4 gap-2 p-2 text-sm border-t">
                      <div>{contact.telefone}</div>
                      <div>{contact.vendedor}</div>
                      <div>{contact.coordenador}</div>
                      <div>{contact.supervisor}</div>
                    </div>
                  ))}
                </div>

                {/* Paginação Block List */}
                {blockListTotalPages > 1 && (
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Página {blockListPage} de {blockListTotalPages} ({blockedContacts.length} total)
                    </p>
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setBlockListPage(1)}
                            className={blockListPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          >
                            Início
                          </PaginationPrevious>
                        </PaginationItem>
                        
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setBlockListPage(p => Math.max(1, p - 1))}
                            className={blockListPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                        
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => setBlockListPage(p => Math.min(blockListTotalPages, p + 1))}
                            className={blockListPage === blockListTotalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                        
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => setBlockListPage(blockListTotalPages)}
                            className={blockListPage === blockListTotalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          >
                            Fim
                          </PaginationNext>
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Registro de Dados */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Database className="h-5 w-5 text-info" />
          <h2 className="text-xl font-semibold text-foreground">Histórico de Importações</h2>
        </div>
        
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle>Registro de Dados Importados</CardTitle>
            <CardDescription>
              Histórico de importações realizadas no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            {importRecords.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Database className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <h3 className="text-lg font-medium mb-2">Nenhuma importação registrada</h3>
                <p className="text-sm">Quando você importar dados, eles aparecerão aqui</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium text-muted-foreground">
                    {importRecords.length} importações realizadas
                  </p>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="import-records-per-page" className="text-sm">Linhas por página:</Label>
                    <Select 
                      value={importRecordsItemsPerPage.toString()} 
                      onValueChange={(value) => {
                        setImportRecordsItemsPerPage(Number(value));
                        setImportRecordsPage(1);
                      }}
                    >
                      <SelectTrigger className="w-20" id="import-records-per-page">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="25">25</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                        <SelectItem value="100">100</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="max-h-96 overflow-auto border rounded-lg">
                  <div className="grid grid-cols-4 gap-4 p-3 bg-muted rounded-t-lg font-semibold text-sm">
                    <div>Data</div>
                    <div>Hora</div>
                    <div>Arquivo</div>
                    <div>Registros</div>
                  </div>
                  {paginatedImportRecords.map((record, index) => (
                    <div key={importRecordsStartIndex + index} className="grid grid-cols-4 gap-4 p-3 border-t hover:bg-muted/30 transition-colors">
                      <div className="font-medium">{record.data}</div>
                      <div className="text-muted-foreground">{record.hora}</div>
                      <div className="truncate" title={record.arquivo}>{record.arquivo}</div>
                      <div className="font-semibold text-primary">{record.registros.toLocaleString()}</div>
                    </div>
                  ))}
                </div>

                {/* Paginação Registro de Dados */}
                {importRecordsTotalPages > 1 && (
                  <div className="flex items-center justify-between pt-4">
                    <p className="text-sm text-muted-foreground">
                      Página {importRecordsPage} de {importRecordsTotalPages} ({importRecords.length} total)
                    </p>
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setImportRecordsPage(1)}
                            className={importRecordsPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          >
                            Início
                          </PaginationPrevious>
                        </PaginationItem>
                        
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setImportRecordsPage(p => Math.max(1, p - 1))}
                            className={importRecordsPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                        
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => setImportRecordsPage(p => Math.min(importRecordsTotalPages, p + 1))}
                            className={importRecordsPage === importRecordsTotalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          />
                        </PaginationItem>
                        
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => setImportRecordsPage(importRecordsTotalPages)}
                            className={importRecordsPage === importRecordsTotalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                          >
                            Fim
                          </PaginationNext>
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}