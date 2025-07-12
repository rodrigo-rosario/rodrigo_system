import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Database,
  Search,
  Filter,
  AlertTriangle,
  Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useData } from "@/contexts/DataContext";
import * as XLSX from 'xlsx';

export default function DataView() {
  const { importedData } = useData();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredData = importedData.filter(item => 
    !searchTerm || 
    item.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.cpfCnpj.includes(searchTerm) ||
    item.contrato.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const blockedData = importedData.filter(item => item.isBlocked);

  const exportBlockedData = () => {
    const blockedContacts = JSON.parse(localStorage.getItem('blockedContacts') || '[]');
    
    const dataToExport = blockedData.map(item => {
      const blocked = blockedContacts.find((contact: any) => 
        contact.telefone === item.telefoneCelular || 
        contact.telefone === item.telefoneComercial ||
        contact.telefone === item.telefone
      );
      
      return {
        'CNPJ': item.cpfCnpj,
        'Nome': item.cliente,
        'Atraso': `${item.atraso} dias`,
        'Vendedor': blocked?.vendedor || '',
        'Coordenador': blocked?.coordenador || '',
        'Supervisor': blocked?.supervisor || ''
      };
    });

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Clientes Bloqueados");
    XLSX.writeFile(wb, "clientes_bloqueados.xlsx");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Base de Dados Importada
        </h1>
        <p className="text-muted-foreground">
          Visualize todos os dados importados do arquivo
        </p>
      </div>

      {/* Alerta de bloqueados */}
      {blockedData.length > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="flex items-center justify-between">
            <span className="text-orange-800">
              {blockedData.length} cliente(s) encontrado(s) na block list
            </span>
            <Button 
              onClick={exportBlockedData}
              variant="outline" 
              size="sm"
              className="ml-4"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar Bloqueados
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Search and Cross Reference */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Buscar Dados
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por cliente, CPF/CNPJ ou contrato..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button 
            className="w-full bg-gradient-primary text-white shadow-custom-md hover:scale-105 transition-all duration-300"
          >
            Cruzamento com Retorno
          </Button>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Dados Importados
          </CardTitle>
          <CardDescription>
            {filteredData.length} de {importedData.length} registros
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredData.length === 0 ? (
            <div className="text-center py-8">
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {importedData.length === 0 
                  ? "Nenhum dado foi importado ainda." 
                  : "Nenhum registro encontrado com os filtros aplicados."
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                     <TableHead>Cliente</TableHead>
                     <TableHead>CPF/CNPJ</TableHead>
                     <TableHead>Contrato</TableHead>
                     <TableHead>Atraso</TableHead>
                     <TableHead>Valor</TableHead>
                     <TableHead>Telefone</TableHead>
                     <TableHead>Score</TableHead>
                     <TableHead>Status</TableHead>
                     <TableHead>Bloqueado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.slice(0, 50).map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">
                        {item.cliente}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {item.cpfCnpj}
                      </TableCell>
                      <TableCell className="font-mono">
                        {item.contrato}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={item.atraso > 90 ? "destructive" : item.atraso > 30 ? "secondary" : "outline"}
                        >
                          {item.atraso}d
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono">
                        R$ {item.valorAtualizado.toLocaleString()}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {item.telefone}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {item.scoreWhatsapp}
                        </Badge>
                      </TableCell>
                       <TableCell>
                         <Badge 
                           variant={item.blocklist === "sim" ? "destructive" : "default"}
                         >
                           {item.blocklist === "sim" ? "Bloqueado" : "Ativo"}
                         </Badge>
                       </TableCell>
                       <TableCell>
                         <Badge 
                           variant={item.blocklist === "sim" || item.isBlocked ? "destructive" : "default"}
                         >
                           {item.blocklist === "sim" || item.isBlocked ? (
                             <>
                               <AlertTriangle className="w-3 h-3 mr-1" />
                               Sim
                             </>
                           ) : "Não"}
                         </Badge>
                       </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredData.length > 50 && (
                <p className="text-center text-sm text-muted-foreground mt-4">
                  Mostrando primeiros 50 registros de {filteredData.length}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}