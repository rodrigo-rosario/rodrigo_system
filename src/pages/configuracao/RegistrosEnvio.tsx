import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, FileSpreadsheet, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRegistroEnvio, type RegistroEnvioArquivo } from "@/hooks/useRegistroEnvio";

export default function RegistrosEnvio() {
  const [registros, setRegistros] = useState<RegistroEnvioArquivo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  
  const { getRegistrosEnvio, downloadRegistroEnvio } = useRegistroEnvio();
  const { toast } = useToast();

  // Carregar registros ao montar o componente
  useEffect(() => {
    carregarRegistros();
  }, []);

  const carregarRegistros = async () => {
    try {
      setIsLoading(true);
      const dados = await getRegistrosEnvio();
      setRegistros(dados);
    } catch (error) {
      console.error('Erro ao carregar registros:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os registros de envio.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (arquivo: RegistroEnvioArquivo) => {
    try {
      setDownloadingId(arquivo.id);
      await downloadRegistroEnvio(arquivo);
      
      toast({
        title: "Download realizado",
        description: `Arquivo ${arquivo.nome_arquivo} baixado com sucesso.`
      });
    } catch (error) {
      console.error('Erro no download:', error);
      toast({
        title: "Erro no download",
        description: "Não foi possível baixar o arquivo. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-BR');
  };

  const formatarDataHora = (data: string) => {
    return new Date(data).toLocaleString('pt-BR');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Registros de Envio</h1>
        <p className="text-muted-foreground">
          Histórico de arquivos XLSX gerados automaticamente durante as importações
        </p>
      </div>

      {/* Card principal */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Arquivos Disponíveis para Download
          </CardTitle>
          <CardDescription>
            Clique no botão de download para baixar o arquivo XLSX correspondente à data de importação.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">Carregando registros...</div>
            </div>
          ) : registros.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <FileSpreadsheet className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                Nenhum registro encontrado
              </h3>
              <p className="text-muted-foreground max-w-md">
                Os arquivos de registro de envio são gerados automaticamente quando você importa dados. 
                Realize uma importação para ver os registros aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Resumo */}
              <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Total de registros:</span>
                  <Badge variant="outline">{registros.length}</Badge>
                </div>
              </div>

              {/* Tabela */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data da Importação</TableHead>
                      <TableHead>Nome do Arquivo</TableHead>
                      <TableHead>Total de Registros</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Criado em</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {registros.map((registro) => (
                      <TableRow key={registro.id}>
                        <TableCell className="font-medium">
                          {formatarData(registro.data_importacao)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <FileSpreadsheet className="h-4 w-4 text-green-600" />
                            {registro.nome_arquivo}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {registro.total_registros.toLocaleString()} registros
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={registro.status === 'gerado' ? 'default' : 'secondary'}
                          >
                            {registro.status.charAt(0).toUpperCase() + registro.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatarDataHora(registro.created_at)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            onClick={() => handleDownload(registro)}
                            disabled={downloadingId === registro.id}
                            className="flex items-center gap-2"
                          >
                            <Download className="h-4 w-4" />
                            {downloadingId === registro.id ? 'Baixando...' : 'Baixar'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Card de informações */}
      <Card>
        <CardHeader>
          <CardTitle>ℹ️ Informações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              • Os arquivos de registro de envio são gerados automaticamente sempre que você importa dados no sistema.
            </p>
            <p>
              • Cada arquivo contém todos os registros processados da importação correspondente.
            </p>
            <p>
              • Os arquivos estão em formato XLSX e podem ser abertos no Excel ou qualquer planilha compatível.
            </p>
            <p>
              • Os registros são organizados por data de importação para facilitar a localização.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}