import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Phone,
  CheckCircle,
  AlertTriangle,
  Loader2,
  MessageSquare,
  Smartphone,
  Settings
} from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";

export default function Hygiene() {
  const { messagesSent, setMessagesSent } = useData();
  const { toast } = useToast();
  const [isValidating, setIsValidating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lemitApiKey, setLemitApiKey] = useState("");

  const validateWithLemit = async () => {
    if (!lemitApiKey.trim()) {
      toast({
        title: "API Key necessária",
        description: "Por favor, insira sua chave da API Lemit para continuar.",
        variant: "destructive",
      });
      return;
    }

    if (messagesSent.length === 0) {
      toast({
        title: "Nenhuma mensagem para validar",
        description: "Importe e processe dados primeiro.",
        variant: "destructive",
      });
      return;
    }

    setIsValidating(true);
    setProgress(0);

    try {
      // Simulação da validação com Lemit
      for (let i = 0; i < messagesSent.length; i++) {
        const message = messagesSent[i];
        
        // Simular chamada à API da Lemit
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Simular resposta da API
        const isValid = Math.random() > 0.2; // 80% de telefones válidos
        const hasWhatsapp = Math.random() > 0.3; // 70% com WhatsApp
        const lineType = Math.random() > 0.5 ? 'móvel' : 'fixo';

        // Atualizar dados da mensagem
        message.telefoneValido = isValid;
        message.possuiWhatsapp = hasWhatsapp;
        message.tipoLinha = lineType;

        setProgress(((i + 1) / messagesSent.length) * 100);
      }

      setMessagesSent([...messagesSent]);

      toast({
        title: "Validação concluída!",
        description: `${messagesSent.length} telefones foram validados com sucesso.`,
      });

    } catch (error) {
      toast({
        title: "Erro na validação",
        description: "Ocorreu um erro ao validar os telefones. Verifique sua API Key.",
        variant: "destructive",
      });
    } finally {
      setIsValidating(false);
      setProgress(0);
    }
  };

  const validatedCount = messagesSent.filter(m => m.telefoneValido !== undefined).length;
  const validPhones = messagesSent.filter(m => m.telefoneValido === true).length;
  const invalidPhones = messagesSent.filter(m => m.telefoneValido === false).length;
  const withWhatsapp = messagesSent.filter(m => m.possuiWhatsapp === true).length;
  const mobileLines = messagesSent.filter(m => m.tipoLinha === 'móvel').length;

  const stats = [
    {
      title: "Total Validados",
      value: validatedCount,
      total: messagesSent.length,
      color: "text-primary",
      icon: Phone
    },
    {
      title: "Telefones Válidos",
      value: validPhones,
      total: validatedCount,
      color: "text-success",
      icon: CheckCircle
    },
    {
      title: "Com WhatsApp",
      value: withWhatsapp,
      total: validatedCount,
      color: "text-success",
      icon: MessageSquare
    },
    {
      title: "Linhas Móveis",
      value: mobileLines,
      total: validatedCount,
      color: "text-warning",
      icon: Smartphone
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Higienização de Telefones
        </h1>
        <p className="text-muted-foreground">
          Valide telefones e verifique disponibilidade do WhatsApp com a API Lemit
        </p>
      </div>

      {/* API Configuration */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuração da API Lemit
          </CardTitle>
          <CardDescription>
            Insira sua chave de API para validar os telefones
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="lemit-api">Chave da API Lemit</Label>
            <Input
              id="lemit-api"
              type="password"
              placeholder="Insira sua API key..."
              value={lemitApiKey}
              onChange={(e) => setLemitApiKey(e.target.value)}
              disabled={isValidating}
            />
          </div>
          
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Esta é uma demonstração. Em produção, a API Key deve ser armazenada de forma segura nas configurações do sistema.
            </AlertDescription>
          </Alert>

          <Button 
            onClick={validateWithLemit}
            disabled={isValidating || messagesSent.length === 0}
            className="w-full"
          >
            {isValidating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Validando...
              </>
            ) : (
              <>
                <Phone className="h-4 w-4 mr-2" />
                Validar com Lemit
              </>
            )}
          </Button>

          {isValidating && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progresso da validação</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-gradient-card border-0 shadow-custom-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {stat.value.toLocaleString()}
                  </p>
                  {stat.total > 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {((stat.value / stat.total) * 100).toFixed(1)}% do total
                    </p>
                  )}
                </div>
                <div className={`p-3 rounded-lg bg-background/50 ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Validation Results */}
      {validatedCount > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              Resultados da Validação
            </CardTitle>
            <CardDescription>
              Resumo detalhado da higienização dos telefones
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Validity Distribution */}
              <div className="space-y-4">
                <h3 className="font-semibold">Distribuição de Validade</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-success-light rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span className="text-sm font-medium">Telefones Válidos</span>
                    </div>
                    <Badge variant="default">
                      {validPhones} ({validatedCount > 0 ? ((validPhones / validatedCount) * 100).toFixed(1) : 0}%)
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-danger-light rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-danger" />
                      <span className="text-sm font-medium">Telefones Inválidos</span>
                    </div>
                    <Badge variant="destructive">
                      {invalidPhones} ({validatedCount > 0 ? ((invalidPhones / validatedCount) * 100).toFixed(1) : 0}%)
                    </Badge>
                  </div>
                </div>
              </div>

              {/* WhatsApp Distribution */}
              <div className="space-y-4">
                <h3 className="font-semibold">Disponibilidade WhatsApp</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-success-light rounded-lg">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-success" />
                      <span className="text-sm font-medium">Com WhatsApp</span>
                    </div>
                    <Badge variant="default">
                      {withWhatsapp} ({validatedCount > 0 ? ((withWhatsapp / validatedCount) * 100).toFixed(1) : 0}%)
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-warning-light rounded-lg">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-warning" />
                      <span className="text-sm font-medium">Linhas Móveis</span>
                    </div>
                    <Badge variant="secondary">
                      {mobileLines} ({validatedCount > 0 ? ((mobileLines / validatedCount) * 100).toFixed(1) : 0}%)
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sample Results */}
      {validatedCount > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle>Amostra dos Resultados</CardTitle>
            <CardDescription>
              Primeiros 5 telefones validados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {messagesSent
                .filter(m => m.telefoneValido !== undefined)
                .slice(0, 5)
                .map((message) => (
                  <div key={message.id} className="flex items-center justify-between p-3 bg-background/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        message.telefoneValido ? 'bg-success/10' : 'bg-danger/10'
                      }`}>
                        {message.telefoneValido ? (
                          <CheckCircle className="h-4 w-4 text-success" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-danger" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{message.cliente}</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {message.telefone}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge 
                        variant={message.telefoneValido ? "default" : "destructive"}
                        className="text-xs"
                      >
                        {message.telefoneValido ? "Válido" : "Inválido"}
                      </Badge>
                      {message.possuiWhatsapp !== undefined && (
                        <Badge 
                          variant={message.possuiWhatsapp ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {message.possuiWhatsapp ? "WhatsApp" : "Sem WPP"}
                        </Badge>
                      )}
                      {message.tipoLinha && (
                        <Badge variant="outline" className="text-xs">
                          {message.tipoLinha}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}