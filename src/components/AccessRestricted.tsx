import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock } from "lucide-react";

interface AccessRestrictedProps {
  title?: string;
  message?: string;
}

export function AccessRestricted({ 
  title = "Acesso Restrito", 
  message = "Esta funcionalidade está disponível apenas para Usuários Cayena. Entre em contato com um administrador para obter acesso." 
}: AccessRestrictedProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl">
          <Lock className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="text-muted-foreground">Funcionalidade restrita</p>
        </div>
      </div>

      <Alert className="border-orange-200 bg-orange-50">
        <Shield className="h-4 w-4 text-orange-600" />
        <AlertDescription className="text-orange-800">
          {message}
        </AlertDescription>
      </Alert>

      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Acesso Negado
          </CardTitle>
          <CardDescription>
            Você não possui as permissões necessárias para acessar esta página.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Para acessar esta funcionalidade, você precisa ser um <strong>Usuário Cayena</strong>. 
            Entre em contato com um administrador para solicitar as permissões necessárias.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}