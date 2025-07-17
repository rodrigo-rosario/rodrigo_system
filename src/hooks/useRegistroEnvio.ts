import { supabase } from "@/integrations/supabase/client";
import * as XLSX from 'xlsx';
import type { ImportData } from "@/types/data";

export interface RegistroEnvioArquivo {
  id: string;
  data_importacao: string;
  nome_arquivo: string;
  arquivo_url: string;
  total_registros: number;
  status: string;
  created_at: string;
}

export const useRegistroEnvio = () => {
  // Buscar todos os registros de envio disponíveis
  const getRegistrosEnvio = async (): Promise<RegistroEnvioArquivo[]> => {
    const { data, error } = await supabase
      .from('registros_envio_arquivos')
      .select('*')
      .order('data_importacao', { ascending: false });

    if (error) {
      console.error('Erro ao buscar registros de envio:', error);
      return [];
    }

    return data || [];
  };

  // Gerar arquivo XLSX e salvar no Storage
  const gerarRegistroEnvio = async (
    dadosImportados: ImportData[],
    dataImportacao: string,
    nomeArquivoOriginal: string
  ) => {
    try {
      console.log('🔄 Gerando registro de envio...', { 
        totalRegistros: dadosImportados.length,
        dataImportacao,
        nomeArquivoOriginal 
      });

      // Preparar dados para o Excel
      const dadosExcel = dadosImportados.map((item, index) => ({
        'Linha': index + 1,
        'Data de Envio': new Date(item.dataEnvio).toLocaleDateString('pt-BR'),
        'CPF/CNPJ': item.cpfCnpj,
        'Cliente': item.cliente,
        'Contrato': item.contrato,
        'Telefone': item.telefone,
        'Atraso (dias)': item.atraso,
        'Valor Original': item.valor?.toLocaleString('pt-BR', { 
          style: 'currency', 
          currency: 'BRL' 
        }) || 'R$ 0,00',
        'Valor Atualizado': item.valorAtualizado?.toLocaleString('pt-BR', { 
          style: 'currency', 
          currency: 'BRL' 
        }) || 'R$ 0,00',
        'Risco Total': item.riscoTotal?.toLocaleString('pt-BR', { 
          style: 'currency', 
          currency: 'BRL' 
        }) || 'R$ 0,00',
        'Score WhatsApp': item.scoreWhatsapp,
        'Vencimento': item.vencimento,
        'Blocklist': item.blocklist === 'sim' ? 'SIM' : 'NÃO',
        'Status': 'PROCESSADO'
      }));

      // Criar workbook
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(dadosExcel);

      // Ajustar largura das colunas
      const columnWidths = [
        { wch: 8 },   // Linha
        { wch: 12 },  // Data de Envio
        { wch: 18 },  // CPF/CNPJ
        { wch: 30 },  // Cliente
        { wch: 15 },  // Contrato
        { wch: 15 },  // Telefone
        { wch: 12 },  // Atraso
        { wch: 15 },  // Valor Original
        { wch: 15 },  // Valor Atualizado
        { wch: 15 },  // Risco Total
        { wch: 10 },  // Score
        { wch: 12 },  // Vencimento
        { wch: 10 },  // Blocklist
        { wch: 12 }   // Status
      ];
      worksheet['!cols'] = columnWidths;

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Registro de Envio');

      // Converter para buffer
      const excelBuffer = XLSX.write(workbook, { 
        bookType: 'xlsx', 
        type: 'array',
        cellStyles: true 
      });

      // Criar nome do arquivo
      const dataFormatada = new Date(dataImportacao).toLocaleDateString('pt-BR').replace(/\//g, '-');
      const nomeArquivo = `registro-envio-${dataFormatada}.xlsx`;

      // Upload para Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('registros-envio')
        .upload(nomeArquivo, excelBuffer, {
          contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          upsert: true
        });

      if (uploadError) {
        console.error('Erro no upload:', uploadError);
        throw uploadError;
      }

      // Obter URL do arquivo
      const { data: urlData } = supabase.storage
        .from('registros-envio')
        .getPublicUrl(nomeArquivo);

      // Salvar registro na tabela
      const { error: insertError } = await supabase
        .from('registros_envio_arquivos')
        .insert({
          data_importacao: dataImportacao,
          nome_arquivo: nomeArquivo,
          arquivo_url: urlData.publicUrl,
          total_registros: dadosImportados.length,
          status: 'gerado'
        });

      if (insertError) {
        console.error('Erro ao salvar registro:', insertError);
        throw insertError;
      }

      console.log('✅ Registro de envio gerado com sucesso:', nomeArquivo);
      return {
        nomeArquivo,
        url: urlData.publicUrl,
        totalRegistros: dadosImportados.length
      };

    } catch (error) {
      console.error('❌ Erro ao gerar registro de envio:', error);
      throw error;
    }
  };

  // Download do arquivo
  const downloadRegistroEnvio = async (arquivo: RegistroEnvioArquivo) => {
    try {
      // Criar signed URL para download
      const { data, error } = await supabase.storage
        .from('registros-envio')
        .createSignedUrl(arquivo.nome_arquivo, 3600); // 1 hora

      if (error) {
        throw error;
      }

      // Fazer download
      const response = await fetch(data.signedUrl);
      const blob = await response.blob();
      
      // Criar link para download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = arquivo.nome_arquivo;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log('✅ Download realizado:', arquivo.nome_arquivo);
    } catch (error) {
      console.error('❌ Erro no download:', error);
      throw error;
    }
  };

  return {
    getRegistrosEnvio,
    gerarRegistroEnvio,
    downloadRegistroEnvio
  };
};