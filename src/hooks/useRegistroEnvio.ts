import { supabase } from "@/integrations/supabase/client";
import * as XLSX from 'xlsx';
import type { ImportData } from "@/types/data";
import { removeCpfCnpjMask } from "@/lib/utils";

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
      
      // Filtrar apenas registros válidos (com CPF/CNPJ e contrato)
      const dadosValidos = dadosImportados.filter(item => {
        const temCpfCnpj = item.cpfCnpjDisparo || item.cpfCnpj || item.cpfCnpjInformativo;
        const temContrato = item.contrato && item.contrato.trim() !== '';
        
        if (!temCpfCnpj || !temContrato) {
          console.warn('⚠️ Registro inválido ignorado:', {
            cpfCnpjDisparo: item.cpfCnpjDisparo,
            cpfCnpj: item.cpfCnpj,
            cpfCnpjInformativo: item.cpfCnpjInformativo,
            contrato: item.contrato,
            cliente: item.cliente
          });
          return false;
        }
        return true;
      });
      
      console.log(`📊 Registros válidos para exportação: ${dadosValidos.length} de ${dadosImportados.length} total`);
      
      // Remover duplicados por CPF/CNPJ + CONTRATO
      const uniqueKeys = new Set<string>();
      const dadosExcel = dadosValidos.reduce((acc: any[], item, index) => {
        const cpfCnpjFinal = item.cpfCnpjPesquisa || '';
        const key = `${cpfCnpjFinal}-${item.contrato || ''}`;
        if (uniqueKeys.has(key)) return acc;
        uniqueKeys.add(key);
        if (index < 3) {
          console.log(`📋 Item único ${index}:`, {
            contrato: item.contrato,
            cpfCnpjFinal,
            cliente: item.cliente
          });
        }
        acc.push({
          'CPF/CNPJ': cpfCnpjFinal,
          'CONTRATO': item.contrato || '',
          'DATA E HORA': dataHoraFixa,
          'EVENTO': 'Envio em massa de WhatsApp',
          'DESCRIÇÃO': '',
          'OPERADOR': ''
        });
        return acc;
      }, [] as any[]);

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
      // Evitar duplicações no histórico: atualizar se já existir para a mesma data e nome
      const { data: existentes, error: findError } = await supabase
        .from('registros_envio_arquivos')
        .select('id')
        .eq('nome_arquivo', nomeArquivo)
        .eq('data_importacao', dataImportacao);

      if (findError) {
        console.error('Erro ao verificar registros existentes:', findError);
      }

      if (existentes && existentes.length > 0) {
        const { error: updateError } = await supabase
          .from('registros_envio_arquivos')
          .update({
            arquivo_url: urlData.publicUrl,
            total_registros: dadosExcel.length,
            status: 'gerado',
            updated_at: new Date().toISOString()
          })
          .in('id', existentes.map(r => r.id));
        if (updateError) {
          console.error('Erro ao atualizar registro de envio:', updateError);
          throw updateError;
        }
      } else {
        const { error: insertError } = await supabase
          .from('registros_envio_arquivos')
          .insert({
            data_importacao: dataImportacao,
            nome_arquivo: nomeArquivo,
            arquivo_url: urlData.publicUrl,
            total_registros: dadosExcel.length,
            status: 'gerado'
          });
        if (insertError) {
          console.error('Erro ao salvar registro:', insertError);
          throw insertError;
        }
      }

      if (insertError) {
        console.error('Erro ao salvar registro:', insertError);
        throw insertError;
      }

      console.log('✅ Registro de envio gerado com sucesso:', nomeArquivo);
      return {
        nomeArquivo,
        url: urlData.publicUrl,
        totalRegistros: dadosValidos.length // Usar contagem de registros válidos exportados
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