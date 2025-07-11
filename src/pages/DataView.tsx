import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Database,
  Search,
  Filter
} from "lucide-react";
import { useData } from "@/contexts/DataContext";

export default function DataView() {
  const { importedData } = useData();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredData = importedData.filter(item => 
    !searchTerm || 
    item.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.cpfCnpj.includes(searchTerm) ||
    item.contrato.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

      {/* Search */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Buscar Dados
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por cliente, CPF/CNPJ ou contrato..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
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