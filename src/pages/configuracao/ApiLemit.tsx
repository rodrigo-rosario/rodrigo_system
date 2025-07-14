import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Database, AlertTriangle, Key, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ApiLemit() {
  const { toast } = useToast();
  const [lemitApiKey, setLemitApiKey] = useState(localStorage.getItem('lemit_api_key') || '');
  const [lemitUserId, setLemitUserId] = useState(localStorage.getItem('lemit_user_id') || '');

  const handleSaveLemitApi = () => {
    if (lemitApiKey) {
      localStorage.setItem('lemit_api_key', lemitApiKey);
      if (lemitUserId) {
        localStorage.setItem('lemit_user_id', lemitUserId);
      }
      toast({
        title: "Credenciais salvas!",
        description: "Configuração da API Lemit foi salva com sucesso"
      });
    } else {
      toast({
        title: "Erro",
        description: "Preencha a API Key para continuar",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl shadow-lg">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">API Lemit</h1>
          <p className="text-muted-foreground">Configure as credenciais para validação de telefones</p>
        </div>
      </div>

      {/* Aviso de Segurança */}
      <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
            <AlertTriangle className="h-5 w-5" />
            Aviso de Segurança
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-orange-600 dark:text-orange-300 text-sm">
            ⚠️ <strong>Importante:</strong> As credenciais são armazenadas localmente no navegador. 
            Para ambientes de produção, recomendamos usar variáveis de ambiente seguras no Supabase.
          </p>
        </CardContent>
      </Card>

      {/* Configuração da API */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle>Credenciais da API Lemit</CardTitle>
          <CardDescription>
            Configure suas credenciais para habilitar a validação de telefones via API Lemit
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="lemit-api-key" className="flex items-center gap-2">
                <Key className="h-4 w-4" />
                API Key Lemit
              </Label>
              <Input
                id="lemit-api-key"
                type="password"
                placeholder="Sua API Key da Lemit"
                value={lemitApiKey}
                onChange={(e) => setLemitApiKey(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Chave de acesso fornecida pela Lemit
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lemit-user-id" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                User ID (Opcional)
              </Label>
              <Input
                id="lemit-user-id"
                placeholder="Seu User ID da Lemit (opcional)"
                value={lemitUserId}
                onChange={(e) => setLemitUserId(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Identificador do usuário na plataforma Lemit (não obrigatório para esta API)
              </p>
            </div>
          </div>
          
          <div className="pt-4">
            <Button onClick={handleSaveLemitApi} className="w-full md:w-auto">
              Salvar Credenciais da API
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Status da Configuração */}
      {lemitApiKey && (
        <Card className="bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
                <Database className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-green-700 dark:text-green-400">
                  Credenciais Configuradas
                </h3>
                <p className="text-green-600 dark:text-green-300 text-sm">
                  As credenciais da API Lemit estão configuradas e prontas para uso na higienização.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Informações Adicionais */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle>Como usar a API Lemit</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                1
              </div>
              <div>
                <h4 className="font-medium">Configure as credenciais</h4>
                <p className="text-sm text-muted-foreground">
                  Insira sua API Key fornecida pela Lemit (User ID é opcional)
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                2
              </div>
              <div>
                <h4 className="font-medium">Importe seus dados</h4>
                <p className="text-sm text-muted-foreground">
                  Vá para a página de importação e carregue sua planilha
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                3
              </div>
              <div>
                <h4 className="font-medium">Execute a higienização</h4>
                <p className="text-sm text-muted-foreground">
                  Use a funcionalidade de higienização para validar os telefones
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}