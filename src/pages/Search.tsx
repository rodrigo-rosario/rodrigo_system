import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Phone, User, Calendar, MessageSquare, ArrowLeft, Home } from "lucide-react";
import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { useNavigate } from "react-router-dom";
import type { SearchResult } from "@/types/data";

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const { searchByPhone, searchByCpf } = useData();
  const navigate = useNavigate();

  const handleSearch = () => {
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    const cleanTerm = searchTerm.replace(/\D/g, '');

    let results: SearchResult[] = [];

    // Verificar se é telefone (11 dígitos) ou CPF/CNPJ (11 ou 14 dígitos)
    if (cleanTerm.length === 11 && cleanTerm.startsWith('11')) {
      // É telefone
      const result = searchByPhone(cleanTerm);
      if (result) results = [result];
    } else if (cleanTerm.length === 11 || cleanTerm.length === 14) {
      // É CPF ou CNPJ
      results = searchByCpf(cleanTerm);
    }

    setSearchResults(results);
    setIsSearching(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  return (
    <div className="space-y-6">
      {/* Header com navegação */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Home
          </Button>
        </div>
        
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Pesquisa Individual
          </h1>
          <p className="text-muted-foreground">
            Busque informações por CPF/CNPJ ou telefone
          </p>
        </div>
      </div>

      {/* Campo de busca */}
      <Card className="bg-gradient-card border-0 shadow-custom-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Buscar Informações
          </CardTitle>
          <CardDescription>
            Digite o CPF/CNPJ ou número de telefone para pesquisar
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Input
              placeholder="Digite CPF/CNPJ (11 ou 14 dígitos) ou telefone (11 dígitos)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button 
              onClick={handleSearch} 
              disabled={!searchTerm.trim() || isSearching}
              className="px-8"
            >
              <Search className="h-4 w-4 mr-2" />
              Buscar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Resultados da pesquisa */}
      {searchResults.length > 0 && (
        <div className="space-y-4">
          <Separator />
          <h2 className="text-xl font-semibold">
            Resultados encontrados ({searchResults.length})
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {searchResults.map((result, index) => (
              <Card key={index} className="bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-200">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Header do resultado */}
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{result.cliente}</h3>
                        <p className="text-sm text-muted-foreground">
                          CPF/CNPJ: {result.cpfCnpj}
                        </p>
                      </div>
                    </div>

                    {/* Informações de contato */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{result.telefone}</span>
                      </div>
                    </div>

                    {/* Estatísticas */}
                    <div className="grid grid-cols-1 gap-3">
                      <div className="p-3 bg-background/50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <MessageSquare className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium">Total de Disparos</span>
                        </div>
                        <p className="text-2xl font-bold text-primary">
                          {result.totalDisparos}
                        </p>
                      </div>
                    </div>

                    {/* Histórico de envios */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Histórico de Envios:</span>
                      </div>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {result.datasEnvio.slice(0, 5).map((data, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-background/30 rounded">
                            <span className="text-xs">{formatDate(data)}</span>
                            <Badge 
                              variant={
                                result.statusEntrega[idx] === 'Entregue' ? 'default' :
                                result.statusEntrega[idx] === 'Falha' ? 'destructive' : 'secondary'
                              }
                              className="text-xs"
                            >
                              {result.statusEntrega[idx]}
                            </Badge>
                          </div>
                        ))}
                        {result.datasEnvio.length > 5 && (
                          <p className="text-xs text-muted-foreground text-center">
                            +{result.datasEnvio.length - 5} outros envios
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Nenhum resultado */}
      {searchResults.length === 0 && searchTerm && !isSearching && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardContent className="p-12 text-center">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">Nenhum resultado encontrado</h3>
            <p className="text-muted-foreground">
              Verifique se o CPF/CNPJ ou telefone foi digitado corretamente.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Estado inicial */}
      {!searchTerm && searchResults.length === 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardContent className="p-12 text-center">
            <Search className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Faça sua primeira pesquisa</h3>
            <p className="text-muted-foreground mb-4">
              Digite um CPF/CNPJ ou telefone no campo acima para começar.
            </p>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>• CPF: 11 dígitos (ex: 12345678901)</p>
              <p>• CNPJ: 14 dígitos (ex: 12345678000123)</p>
              <p>• Telefone: 11 dígitos (ex: 11999887766)</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}