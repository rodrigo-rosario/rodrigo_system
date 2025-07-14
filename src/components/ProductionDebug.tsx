import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Database, 
  User, 
  Key, 
  Globe, 
  ChevronDown,
  RefreshCw,
  Download
} from 'lucide-react';

interface DiagnosticResult {
  test: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: any;
}

export function ProductionDebug() {
  const { user, session, profile } = useAuth();
  const [diagnostics, setDiagnostics] = useState<DiagnosticResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const runDiagnostics = async () => {
    setLoading(true);
    const results: DiagnosticResult[] = [];

    // 1. Verificar ambiente
    const environment = window.location.hostname === 'localhost' ? 'LOCAL' : 'PROD';
    results.push({
      test: 'Ambiente',
      status: 'success',
      message: `Executando em: ${environment}`,
      details: { hostname: window.location.hostname, url: window.location.href }
    });

    // 2. Verificar autenticação
    if (!user || !session) {
      results.push({
        test: 'Autenticação',
        status: 'error',
        message: 'Usuário não autenticado',
        details: { hasUser: !!user, hasSession: !!session }
      });
    } else {
      results.push({
        test: 'Autenticação',
        status: 'success',
        message: `Usuário logado: ${user.email}`,
        details: { 
          userId: user.id, 
          email: user.email,
          sessionExpiry: new Date(session.expires_at! * 1000).toISOString()
        }
      });
    }

    // 3. Verificar perfil
    if (user && !profile) {
      results.push({
        test: 'Perfil do Usuário',
        status: 'warning',
        message: 'Perfil não carregado',
        details: { userId: user.id }
      });
    } else if (profile) {
      results.push({
        test: 'Perfil do Usuário',
        status: 'success',
        message: `Perfil carregado: ${profile.full_name || 'Sem nome'}`,
        details: profile
      });
    }

    // 4. Testar conexão com Supabase
    try {
      const { data, error } = await supabase.from('profiles').select('count(*)', { count: 'exact' });
      if (error) {
        results.push({
          test: 'Conexão Supabase',
          status: 'error',
          message: `Erro na conexão: ${error.message}`,
          details: error
        });
      } else {
        results.push({
          test: 'Conexão Supabase',
          status: 'success',
          message: `Conexão ativa - ${data} perfis na base`,
          details: { count: data }
        });
      }
    } catch (error) {
      results.push({
        test: 'Conexão Supabase',
        status: 'error',
        message: `Exceção na conexão: ${error}`,
        details: error
      });
    }

    // 5. Testar políticas RLS
    try {
      const { data: maioresValores, error: mvError } = await supabase
        .from('maiores_valores_data')
        .select('count(*)', { count: 'exact' });

      if (mvError) {
        results.push({
          test: 'RLS Maiores Valores',
          status: 'error',
          message: `Erro RLS: ${mvError.message}`,
          details: mvError
        });
      } else {
        results.push({
          test: 'RLS Maiores Valores',
          status: 'success',
          message: `Acesso OK - ${maioresValores} registros`,
          details: { count: maioresValores }
        });
      }
    } catch (error) {
      results.push({
        test: 'RLS Maiores Valores',
        status: 'error',
        message: `Exceção RLS: ${error}`,
        details: error
      });
    }

    // 6. Testar Action Planning
    try {
      const { data: actionData, error: actionError } = await supabase
        .from('action_campaigns')
        .select('count(*)', { count: 'exact' });

      if (actionError) {
        results.push({
          test: 'RLS Action Planning',
          status: 'error',
          message: `Erro RLS: ${actionError.message}`,
          details: actionError
        });
      } else {
        results.push({
          test: 'RLS Action Planning',
          status: 'success',
          message: `Acesso OK - ${actionData} campanhas`,
          details: { count: actionData }
        });
      }
    } catch (error) {
      results.push({
        test: 'RLS Action Planning',
        status: 'error',
        message: `Exceção RLS: ${error}`,
        details: error
      });
    }

    // 7. Verificar logs de debug salvos
    try {
      const authLogs = JSON.parse(localStorage.getItem('auth-debug-logs') || '[]');
      results.push({
        test: 'Logs de Debug',
        status: authLogs.length > 0 ? 'success' : 'warning',
        message: `${authLogs.length} logs salvos`,
        details: { logsCount: authLogs.length, lastLogs: authLogs.slice(-3) }
      });
    } catch (error) {
      results.push({
        test: 'Logs de Debug',
        status: 'error',
        message: 'Erro ao acessar logs',
        details: error
      });
    }

    setDiagnostics(results);
    setLoading(false);
  };

  const downloadDebugReport = () => {
    const report = {
      timestamp: new Date().toISOString(),
      environment: window.location.hostname === 'localhost' ? 'LOCAL' : 'PROD',
      url: window.location.href,
      user: user ? { id: user.id, email: user.email } : null,
      diagnostics,
      authLogs: JSON.parse(localStorage.getItem('auth-debug-logs') || '[]')
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debug-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (isOpen) {
      runDiagnostics();
    }
  }, [isOpen]);

  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-warning" />;
    }
  };

  const getStatusBadge = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <Badge variant="default" className="bg-success text-white">OK</Badge>;
      case 'error':
        return <Badge variant="destructive">ERRO</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-warning text-white">AVISO</Badge>;
    }
  };

  return (
    <Card className="w-full max-w-4xl">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5" />
                🔍 Diagnóstico de Produção
              </div>
              <div className="flex items-center gap-2">
                {diagnostics.length > 0 && (
                  <div className="flex gap-1">
                    {diagnostics.filter(d => d.status === 'success').length > 0 && (
                      <Badge variant="default" className="bg-success text-white text-xs">
                        {diagnostics.filter(d => d.status === 'success').length} OK
                      </Badge>
                    )}
                    {diagnostics.filter(d => d.status === 'error').length > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        {diagnostics.filter(d => d.status === 'error').length} ERRO
                      </Badge>
                    )}
                    {diagnostics.filter(d => d.status === 'warning').length > 0 && (
                      <Badge variant="secondary" className="bg-warning text-white text-xs">
                        {diagnostics.filter(d => d.status === 'warning').length} AVISO
                      </Badge>
                    )}
                  </div>
                )}
                <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </div>
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button 
                onClick={runDiagnostics} 
                disabled={loading}
                size="sm"
                variant="outline"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Executando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Executar Diagnóstico
                  </>
                )}
              </Button>
              
              {diagnostics.length > 0 && (
                <Button 
                  onClick={downloadDebugReport}
                  size="sm"
                  variant="outline"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar Relatório
                </Button>
              )}
            </div>

            {diagnostics.length > 0 && (
              <div className="space-y-3">
                {diagnostics.map((diagnostic, index) => (
                  <div key={index} className="flex items-start justify-between p-3 border rounded-lg">
                    <div className="flex items-start gap-3 flex-1">
                      {getStatusIcon(diagnostic.status)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{diagnostic.test}</span>
                          {getStatusBadge(diagnostic.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">{diagnostic.message}</p>
                        {diagnostic.details && (
                          <details className="mt-2">
                            <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                              Ver detalhes
                            </summary>
                            <pre className="text-xs bg-muted p-2 rounded mt-1 overflow-auto">
                              {JSON.stringify(diagnostic.details, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium mb-2">📋 Como usar este diagnóstico:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Execute o diagnóstico para verificar problemas</li>
                <li>• ❌ <strong>ERRO</strong>: Problema crítico que impede funcionamento</li>
                <li>• ⚠️ <strong>AVISO</strong>: Problema menor ou configuração subótima</li>
                <li>• ✅ <strong>OK</strong>: Funcionando corretamente</li>
                <li>• Baixe o relatório completo para enviar para suporte</li>
              </ul>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}