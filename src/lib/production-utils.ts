import { supabase } from '@/integrations/supabase/client';

export interface ProductionTestResult {
  test: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: any;
  timestamp: string;
}

export class ProductionMonitor {
  private static instance: ProductionMonitor;
  
  static getInstance(): ProductionMonitor {
    if (!ProductionMonitor.instance) {
      ProductionMonitor.instance = new ProductionMonitor();
    }
    return ProductionMonitor.instance;
  }

  private log(level: 'info' | 'error' | 'warning', message: string, data?: any) {
    const timestamp = new Date().toISOString();
    const environment = window.location.hostname === 'localhost' ? 'LOCAL' : 'PROD';
    
    console.log(`[PROD-MONITOR-${environment}] ${timestamp} [${level.toUpperCase()}]: ${message}`, data);
    
    // Salvar logs críticos em localStorage para produção
    if (environment === 'PROD' && level === 'error') {
      try {
        const logs = JSON.parse(localStorage.getItem('production-monitor-logs') || '[]');
        logs.push({ timestamp, level, message, data: JSON.stringify(data) });
        if (logs.length > 100) logs.shift(); // Manter apenas 100 logs
        localStorage.setItem('production-monitor-logs', JSON.stringify(logs));
      } catch (error) {
        console.error('Erro ao salvar log de produção:', error);
      }
    }
  }

  async testSupabaseConnection(): Promise<ProductionTestResult> {
    try {
      this.log('info', 'Testando conexão com Supabase');
      
      const { data, error } = await supabase
        .from('profiles')
        .select('count(*)', { count: 'exact' })
        .limit(1);

      if (error) {
        this.log('error', 'Falha na conexão com Supabase', error);
        return {
          test: 'Conexão Supabase',
          status: 'error',
          message: `Erro: ${error.message}`,
          details: error,
          timestamp: new Date().toISOString()
        };
      }

      this.log('info', 'Conexão com Supabase bem-sucedida', { count: data });
      return {
        test: 'Conexão Supabase',
        status: 'success',
        message: `Conectado - ${data} perfis encontrados`,
        details: { count: data },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.log('error', 'Exceção ao testar conexão Supabase', error);
      return {
        test: 'Conexão Supabase',
        status: 'error',
        message: `Exceção: ${error}`,
        details: error,
        timestamp: new Date().toISOString()
      };
    }
  }

  async testRLSPolicies(): Promise<ProductionTestResult[]> {
    const results: ProductionTestResult[] = [];
    
    // Teste 1: Maiores Valores
    try {
      this.log('info', 'Testando RLS para maiores_valores_data');
      const { data: mvData, error: mvError } = await supabase
        .from('maiores_valores_data')
        .select('count(*)', { count: 'exact' })
        .limit(1);

      if (mvError) {
        this.log('error', 'Erro RLS maiores_valores_data', mvError);
        results.push({
          test: 'RLS Maiores Valores',
          status: 'error',
          message: `Erro: ${mvError.message}`,
          details: mvError,
          timestamp: new Date().toISOString()
        });
      } else {
        this.log('info', 'RLS maiores_valores_data OK', { count: mvData });
        results.push({
          test: 'RLS Maiores Valores',
          status: 'success',
          message: `Acesso OK - ${mvData} registros`,
          details: { count: mvData },
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      this.log('error', 'Exceção RLS maiores_valores_data', error);
      results.push({
        test: 'RLS Maiores Valores',
        status: 'error',
        message: `Exceção: ${error}`,
        details: error,
        timestamp: new Date().toISOString()
      });
    }

    // Teste 2: Action Planning
    try {
      this.log('info', 'Testando RLS para action_campaigns');
      const { data: actionData, error: actionError } = await supabase
        .from('action_campaigns')
        .select('count(*)', { count: 'exact' })
        .limit(1);

      if (actionError) {
        this.log('error', 'Erro RLS action_campaigns', actionError);
        results.push({
          test: 'RLS Action Planning',
          status: 'error',
          message: `Erro: ${actionError.message}`,
          details: actionError,
          timestamp: new Date().toISOString()
        });
      } else {
        this.log('info', 'RLS action_campaigns OK', { count: actionData });
        results.push({
          test: 'RLS Action Planning',
          status: 'success',
          message: `Acesso OK - ${actionData} campanhas`,
          details: { count: actionData },
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      this.log('error', 'Exceção RLS action_campaigns', error);
      results.push({
        test: 'RLS Action Planning',
        status: 'error',
        message: `Exceção: ${error}`,
        details: error,
        timestamp: new Date().toISOString()
      });
    }

    // Teste 3: Manual Indicators
    try {
      this.log('info', 'Testando RLS para manual_indicators');
      const { data: indicatorData, error: indicatorError } = await supabase
        .from('manual_indicators')
        .select('count(*)', { count: 'exact' })
        .limit(1);

      if (indicatorError) {
        this.log('error', 'Erro RLS manual_indicators', indicatorError);
        results.push({
          test: 'RLS Manual Indicators',
          status: 'error',
          message: `Erro: ${indicatorError.message}`,
          details: indicatorError,
          timestamp: new Date().toISOString()
        });
      } else {
        this.log('info', 'RLS manual_indicators OK', { count: indicatorData });
        results.push({
          test: 'RLS Manual Indicators',
          status: 'success',
          message: `Acesso OK - ${indicatorData} indicadores`,
          details: { count: indicatorData },
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      this.log('error', 'Exceção RLS manual_indicators', error);
      results.push({
        test: 'RLS Manual Indicators',
        status: 'error',
        message: `Exceção: ${error}`,
        details: error,
        timestamp: new Date().toISOString()
      });
    }

    return results;
  }

  async runFullDiagnostic(): Promise<ProductionTestResult[]> {
    this.log('info', '🚀 Iniciando diagnóstico completo de produção');
    
    const results: ProductionTestResult[] = [];

    // Informações do ambiente
    const environment = window.location.hostname === 'localhost' ? 'LOCAL' : 'PROD';
    results.push({
      test: 'Ambiente',
      status: 'success',
      message: `Executando em: ${environment}`,
      details: { 
        hostname: window.location.hostname, 
        url: window.location.href,
        userAgent: navigator.userAgent
      },
      timestamp: new Date().toISOString()
    });

    // Testar conexão
    const connectionTest = await this.testSupabaseConnection();
    results.push(connectionTest);

    // Testar RLS apenas se a conexão estiver OK
    if (connectionTest.status === 'success') {
      const rlsTests = await this.testRLSPolicies();
      results.push(...rlsTests);
    }

    this.log('info', '✅ Diagnóstico completo finalizado', { 
      total: results.length,
      success: results.filter(r => r.status === 'success').length,
      errors: results.filter(r => r.status === 'error').length,
      warnings: results.filter(r => r.status === 'warning').length
    });

    return results;
  }

  getStoredLogs(): any[] {
    try {
      return JSON.parse(localStorage.getItem('production-monitor-logs') || '[]');
    } catch (error) {
      console.error('Erro ao recuperar logs salvos:', error);
      return [];
    }
  }

  clearStoredLogs(): void {
    try {
      localStorage.removeItem('production-monitor-logs');
      localStorage.removeItem('auth-debug-logs');
      localStorage.removeItem('data-context-errors');
      localStorage.removeItem('maiores-valores-errors');
      localStorage.removeItem('maiores-valores-success');
      this.log('info', 'Logs limpos com sucesso');
    } catch (error) {
      this.log('error', 'Erro ao limpar logs', error);
    }
  }

  exportDiagnosticReport(): string {
    const report = {
      timestamp: new Date().toISOString(),
      environment: window.location.hostname === 'localhost' ? 'LOCAL' : 'PROD',
      url: window.location.href,
      userAgent: navigator.userAgent,
      storedLogs: this.getStoredLogs(),
      authLogs: JSON.parse(localStorage.getItem('auth-debug-logs') || '[]'),
      dataErrors: JSON.parse(localStorage.getItem('data-context-errors') || '[]'),
      maioresValoresErrors: JSON.parse(localStorage.getItem('maiores-valores-errors') || '[]'),
      maioresValoresSuccess: JSON.parse(localStorage.getItem('maiores-valores-success') || '[]')
    };

    return JSON.stringify(report, null, 2);
  }
}

// Export singleton instance
export const productionMonitor = ProductionMonitor.getInstance();