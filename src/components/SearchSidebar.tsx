import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Phone, User, Calendar, MessageSquare } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import type { SearchResult } from "@/types/data";

export default function SearchSidebar() {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const { searchByPhone, searchByCpf } = useData();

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
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { 
      timeZone: 'America/Sao_Paulo' 
    });
  };

  return (
    <Card className="w-80 h-fit bg-gradient-card border-0 shadow-custom-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Search className="h-5 w-5" />
          Pesquisa Individual
        </CardTitle>
        <CardDescription>
          Busque por Cpf/Cnpj ou Telefone
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Digite Cpf/Cnpj ou Telefone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button 
            onClick={handleSearch} 
            disabled={!searchTerm.trim() || isSearching}
            size="icon"
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {searchResults.length > 0 && (
          <div className="space-y-4">
            <Separator />
            <div className="space-y-3">
              {searchResults.map((result, index) => (
                <Card key={index} className="p-4 bg-background/50">
                  <div className="space-y-3">
                    {/* Header do resultado */}
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" />
                      <span className="font-medium text-sm">{result.cliente}</span>
                    </div>

                    {/* Informações básicas */}
                    <div className="grid grid-cols-1 gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Phone className="h-3 w-3 text-muted-foreground" />
                        <span>{result.telefone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Cpf/Cnpj:</span>
                        <span>{result.cpfCnpj}</span>
                      </div>
                    </div>

                    {/* Total de disparos */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">
                          {result.totalDisparos} disparo(s)
                        </span>
                      </div>
                    </div>

                    {/* Datas de envio */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs font-medium">Datas de envio:</span>
                      </div>
                      <div className="space-y-1 max-h-20 overflow-y-auto">
                        {result.datasEnvio.map((data, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs">
                            <span>{formatDate(data)}</span>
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
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {searchResults.length === 0 && searchTerm && !isSearching && (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">
              Nenhum resultado encontrado
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}