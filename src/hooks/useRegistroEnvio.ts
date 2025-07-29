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

      // DEBUG: Verificar estrutura dos dados
      console.log('📊 Amostra dos dados importados:', dadosImportados.slice(0, 3));
      console.log('📊 Campos disponíveis no primeiro registro:', Object.keys(dadosImportados[0] || {}));

      // Preparar dados para o Excel no formato específico solicitado
      const dataImportacaoFormatada = new Date(dataImportacao).toLocaleDateString('pt-BR');
      const dataHoraFixa = `${dataImportacaoFormatada} 10:00:00`;
      
      const dadosExcel = dadosImportados.map((item, index) => {
        // DEBUG: Log para verificar cada item
        if (index < 3) {
          console.log(`📋 Item ${index}:`, {
            contrato: item.contrato,
            cpfCnpj: item.cpfCnpj,
            cpfCnpjDisparo: item.cpfCnpjDisparo
          });
        }

        return {
          'CPF/CNPJ': item.cpfCnpjDisparo || item.cpfCnpj || '',  // CPF/CNPJ - preencher
          'CONTRATO': item.contrato || '',                        // CONTRATO - preencher
          'DATA E HORA': dataHoraFixa,                           // DATA E HORA - data do dia + 10:00:00
          'EVENTO': 'Envio em massa de WhatsApp',                // EVENTO
          'DESCRIÇÃO': '',                                        // DESCRIÇÃO - em branco
          'OPERADOR': ''                                          // OPERADOR - em branco
        };
      });

      // Criar workbook
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(dadosExcel);

      // Ajustar largura das colunas
      const columnWidths = [
        { wch: 18 },  // CPF/CNPJ
        { wch: 15 },  // CONTRATO
        { wch: 20 },  // DATA E HORA
        { wch: 30 },  // EVENTO
        { wch: 20 },  // DESCRIÇÃO
        { wch: 15 }   // OPERADOR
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