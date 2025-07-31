import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface BatchProcessorOptions {
  batchSize?: number;
  onProgress?: (processed: number, total: number, stage: string) => void;
  onError?: (error: Error, batchIndex: number) => void;
}

interface BatchResult {
  success: boolean;
  processed: number;
  errors: Array<{ batch: number; error: string }>;
}

export const useBatchProcessor = (options: BatchProcessorOptions = {}) => {
  const { batchSize = 500, onProgress, onError } = options;
  const [isProcessing, setIsProcessing] = useState(false);

  const processBatch = async <T>(
    data: T[], 
    processor: (batch: T[]) => Promise<void>,
    stageName: string = 'Processando dados'
  ): Promise<BatchResult> => {
    setIsProcessing(true);
    const errors: Array<{ batch: number; error: string }> = [];
    let processed = 0;

    try {
      // Dividir dados em lotes
      const batches = [];
      for (let i = 0; i < data.length; i += batchSize) {
        batches.push(data.slice(i, i + batchSize));
      }

      console.log(`🔄 Iniciando processamento em lote: ${batches.length} lotes de até ${batchSize} registros`);
      
      // Processar cada lote
      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        
        try {
          await processor(batch);
          processed += batch.length;
          
          onProgress?.(processed, data.length, `${stageName} (${i + 1}/${batches.length})`);
          
          // Pequena pausa para não sobrecarregar o sistema
          if (i < batches.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 100));
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
          errors.push({ batch: i, error: errorMessage });
          onError?.(error instanceof Error ? error : new Error(errorMessage), i);
          
          console.error(`❌ Erro no lote ${i}:`, error);
        }
      }

      console.log(`✅ Processamento concluído: ${processed}/${data.length} registros processados`);
      
      return {
        success: errors.length === 0,
        processed,
        errors
      };
    } finally {
      setIsProcessing(false);
    }
  };

  const insertDataBatch = useCallback(async (
    tableName: string,
    data: any[],
    stageName: string = 'Salvando no banco de dados'
  ): Promise<BatchResult> => {
    return processBatch(
      data,
      async (batch) => {
        const { error } = await supabase
          .from(tableName as any)
          .insert(batch);
        
        if (error) {
          throw new Error(`Erro ao inserir lote: ${error.message}`);
        }
      },
      stageName
    );
  }, [processBatch]);

  const upsertDataBatch = useCallback(async (
    tableName: string,
    data: any[],
    conflictColumns: string[],
    stageName: string = 'Atualizando banco de dados'
  ): Promise<BatchResult> => {
    return processBatch(
      data,
      async (batch) => {
        const { error } = await supabase
          .from(tableName as any)
          .upsert(batch, {
            onConflict: conflictColumns.join(',')
          });
        
        if (error) {
          throw new Error(`Erro ao fazer upsert do lote: ${error.message}`);
        }
      },
      stageName
    );
  }, [processBatch]);

  const deleteDataBatch = useCallback(async (
    tableName: string,
    deleteCondition: (supabaseQuery: any) => any,
    stageName: string = 'Limpando dados antigos'
  ): Promise<void> => {
    onProgress?.(0, 1, stageName);
    
    const query = supabase.from(tableName as any).delete();
    const { error } = await deleteCondition(query);
    
    if (error) {
      throw new Error(`Erro ao deletar dados: ${error.message}`);
    }
    
    onProgress?.(1, 1, `${stageName} - Concluído`);
  }, [onProgress]);

  return {
    isProcessing,
    processBatch,
    insertDataBatch,
    upsertDataBatch,
    deleteDataBatch
  };
};