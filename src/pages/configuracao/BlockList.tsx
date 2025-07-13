import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { List, Upload, Download, FileSpreadsheet, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';

interface BlockedContact {
  telefone: string;
  vendedor: string;
  coordenador: string;
  supervisor: string;
}

export default function BlockList() {
  const { toast } = useToast();
  const [blockedContacts, setBlockedContacts] = useState<BlockedContact[]>(
    JSON.parse(localStorage.getItem('blockedContacts') || '[]')
  );
  
  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const totalPages = Math.ceil(blockedContacts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedContacts = blockedContacts.slice(startIndex, endIndex);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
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
        setCurrentPage(1);
        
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
    if (blockedContacts.length === 0) {
      toast({
        title: "Nenhum dado para exportar",
        description: "Importe uma block list primeiro",
        variant: "destructive"
      });
      return;
    }

    const ws = XLSX.utils.json_to_sheet(blockedContacts);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Block List");
    XLSX.writeFile(wb, `block_list_${new Date().toISOString().split('T')[0]}.xlsx`);

    toast({
      title: "Block list exportada",
      description: "Arquivo baixado com sucesso"
    });
  };

  const clearBlockList = () => {
    setBlockedContacts([]);
    localStorage.removeItem('blockedContacts');
    setCurrentPage(1);
    
    toast({
      title: "Block list limpa",
      description: "Todos os contatos bloqueados foram removidos"
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-red-500 to-red-600 rounded-xl shadow-lg">
          <List className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Block List</h1>
          <p className="text-muted-foreground">Gerencie a lista de telefones bloqueados</p>
        </div>
      </div>

      {/* Instruções */}
      <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
        <CardHeader>
          <CardTitle className="text-blue-700 dark:text-blue-400">Como usar a Block List</CardTitle>
        </CardHeader>
        <CardContent className="text-blue-600 dark:text-blue-300 text-sm space-y-2">
          <p>• Importe um arquivo Excel com as colunas: <strong>Telefone, Vendedor, Coordenador, Supervisor</strong></p>
          <p>• Os telefones na block list serão automaticamente excluídos dos disparos</p>
          <p>• Você pode exportar a lista atual para backup ou compartilhamento</p>
        </CardContent>
      </Card>

      {/* Upload e Ações */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Importar Block List
          </CardTitle>
          <CardDescription>
            Faça upload de um arquivo Excel com os telefones bloqueados
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="block-list-file">Arquivo Excel (.xlsx, .xls)</Label>
            <Input
              id="block-list-file"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
            />
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Button onClick={exportBlockedData} variant="outline" disabled={blockedContacts.length === 0}>
              <Download className="w-4 h-4 mr-2" />
              Exportar Lista
            </Button>
            <Button onClick={clearBlockList} variant="destructive" disabled={blockedContacts.length === 0}>
              Limpar Lista
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Estatísticas */}
      {blockedContacts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{blockedContacts.length}</p>
                  <p className="text-xs text-muted-foreground">Total Bloqueados</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-8 w-8 text-warning" />
                <div>
                  <p className="text-2xl font-bold">{new Set(blockedContacts.map(c => c.vendedor)).size}</p>
                  <p className="text-xs text-muted-foreground">Vendedores</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-success" />
                <div>
                  <p className="text-2xl font-bold">{new Set(blockedContacts.map(c => c.coordenador)).size}</p>
                  <p className="text-xs text-muted-foreground">Coordenadores</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Lista de Contatos */}
      {blockedContacts.length > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Contatos Bloqueados</CardTitle>
                <CardDescription>
                  {blockedContacts.length} contatos carregados
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="items-per-page" className="text-sm">Por página:</Label>
                <Select 
                  value={itemsPerPage.toString()} 
                  onValueChange={(value) => {
                    setItemsPerPage(Number(value));
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-20" id="items-per-page">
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
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-auto border rounded-lg">
              <div className="grid grid-cols-4 gap-2 p-3 bg-muted font-semibold text-sm sticky top-0">
                <div>Telefone</div>
                <div>Vendedor</div>
                <div>Coordenador</div>
                <div>Supervisor</div>
              </div>
              {paginatedContacts.map((contact, index) => (
                <div key={startIndex + index} className="grid grid-cols-4 gap-2 p-3 text-sm border-t hover:bg-muted/30 transition-colors">
                  <div className="font-mono">{contact.telefone}</div>
                  <div>{contact.vendedor}</div>
                  <div>{contact.coordenador}</div>
                  <div>{contact.supervisor}</div>
                </div>
              ))}
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Página {currentPage} de {totalPages} ({blockedContacts.length} total)
                </p>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => setCurrentPage(1)}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      >
                        Início
                      </PaginationPrevious>
                    </PaginationItem>
                    
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => setCurrentPage(totalPages)}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      >
                        Fim
                      </PaginationNext>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Estado vazio */}
      {blockedContacts.length === 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardContent className="text-center py-12">
            <List className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma block list carregada</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Importe um arquivo Excel para começar a gerenciar telefones bloqueados
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}