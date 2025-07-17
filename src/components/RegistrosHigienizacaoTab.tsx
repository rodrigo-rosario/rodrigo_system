import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';

interface RegistroHigienizacao {
  id: string;
  cpf_cnpj: string;
  telefone_original: string;
  telefone_substituido: string;
  data_troca: string;
  usuario_id: string | null;
}

export function RegistrosHigienizacaoTab() {
  const [registros, setRegistros] = useState<RegistroHigienizacao[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    carregarRegistros();
  }, []);

  const carregarRegistros = async () => {
    try {
      const { data, error } = await supabase
        .from('telefones_substituidos')
        .select('*')
        .order('data_troca', { ascending: false });

      if (error) throw error;

      setRegistros(data || []);
    } catch (error) {
      console.error('Erro ao carregar registros:', error);
      toast({
        title: "Erro ao carregar registros",
        description: "Ocorreu um erro ao carregar os registros de higienização.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const exportarRegistros = () => {
    if (registros.length === 0) {
      toast({
        title: "Nenhum registro para exportar",
        description: "Não há registros de higienização para exportar.",
        variant: "destructive",
      });
      return;
    }

    const dados = registros.map(registro => ({
      'Data e Hora da Substituição': new Date(registro.data_troca).toLocaleString('pt-BR'),
      'CPF/CNPJ': registro.cpf_cnpj,
      'Telefone Substituído': registro.telefone_original,
      'Telefone Novo': registro.telefone_substituido,
      'Operador': registro.usuario_id || 'Sistema'
    }));

    const ws = XLSX.utils.json_to_sheet(dados);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Registros de Higienização');

    // Ajustar largura das colunas
    const colWidths = [
      { wch: 20 }, // Data e Hora
      { wch: 15 }, // CPF/CNPJ
      { wch: 15 }, // Telefone Substituído
      { wch: 15 }, // Telefone Novo
      { wch: 15 }  // Operador
    ];
    ws['!cols'] = colWidths;

    // Gerar arquivo
    const fileName = `registros-higienizacao-${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);

    toast({
      title: "Arquivo exportado!",
      description: `Registros exportados para ${fileName}`,
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">Carregando registros...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5" />
              Registros de Higienização
            </CardTitle>
            <CardDescription>
              Histórico de todas as substituições de telefones realizadas
            </CardDescription>
          </div>
          <Button onClick={exportarRegistros} disabled={registros.length === 0}>
            <Download className="w-4 h-4 mr-2" />
            Exportar XLSX
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {registros.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Nenhum registro de higienização encontrado
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data e Hora</TableHead>
                <TableHead>CPF/CNPJ</TableHead>
                <TableHead>Telefone Substituído</TableHead>
                <TableHead>Telefone Novo</TableHead>
                <TableHead>Operador</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registros.map((registro) => (
                <TableRow key={registro.id}>
                  <TableCell>
                    {new Date(registro.data_troca).toLocaleString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {registro.cpf_cnpj}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-red-600">
                    {registro.telefone_original}
                  </TableCell>
                  <TableCell className="text-green-600 font-medium">
                    {registro.telefone_substituido}
                  </TableCell>
                  <TableCell>
                    {registro.usuario_id || 'Sistema'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}