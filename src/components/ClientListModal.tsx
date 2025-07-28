import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Phone, Calendar, CreditCard } from "lucide-react";
import type { MessageSent } from "@/types/data";

interface ClientListModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: MessageSent[];
  title: string;
  statusType: 'entregues' | 'enviadas' | 'falhas';
}

const getStatusColor = (statusType: string) => {
  switch (statusType) {
    case 'entregues':
      return 'bg-success/10 border-success/20 text-success';
    case 'enviadas':
      return 'bg-warning/10 border-warning/20 text-warning';
    case 'falhas':
      return 'bg-danger/10 border-danger/20 text-danger';
    default:
      return 'bg-muted/10 border-muted/20 text-muted-foreground';
  }
};

const getStatusIcon = (statusType: string) => {
  switch (statusType) {
    case 'entregues':
      return '✓';
    case 'enviadas':
      return '⏳';
    case 'falhas':
      return '✗';
    default:
      return '○';
  }
};

export default function ClientListModal({ isOpen, onClose, clients, title, statusType }: ClientListModalProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }
    return phone;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-lg">{getStatusIcon(statusType)}</span>
            {title}
          </DialogTitle>
          <DialogDescription>
            {clients.length} cliente{clients.length !== 1 ? 's' : ''} encontrado{clients.length !== 1 ? 's' : ''}
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-3">
            {clients.map((client, index) => (
              <Card key={client.id || index} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-3">
                      {/* Cliente e CPF/CNPJ */}
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <User className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg leading-tight">
                            {client.cliente}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <CreditCard className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {client.cpfCnpjDisparo}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Informações adicionais */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {formatPhone(client.telefone)}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {client.atraso} dia{client.atraso !== 1 ? 's' : ''} em atraso
                          </span>
                        </div>
                        
                        <div className="text-sm font-medium">
                           {formatCurrency(client.valorAtualizado || 0)}
                        </div>
                      </div>
                    </div>

                    {/* Status badge */}
                    <div className="ml-4">
                      <Badge 
                        className={`${getStatusColor(statusType)} font-medium`}
                        variant="outline"
                      >
                        {statusType === 'entregues' ? 'Disparado' : 
                         statusType === 'enviadas' ? 'Enviado' : 'Falha'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}