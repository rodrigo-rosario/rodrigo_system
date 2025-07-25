import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { UserX, Edit, Download, Eye } from 'lucide-react';
import { useLGPD } from '@/hooks/useLGPD';

interface LGPDRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const requestTypeIcons = {
  deletion: UserX,
  correction: Edit,
  export: Download,
  access: Eye
};

const requestTypeLabels = {
  deletion: 'Exclusão de Dados',
  correction: 'Correção de Dados',
  export: 'Exportação de Dados',
  access: 'Acesso aos Dados'
};

const requestTypeDescriptions = {
  deletion: 'Solicitar a exclusão completa dos meus dados pessoais',
  correction: 'Solicitar correção de dados incorretos ou desatualizados',
  export: 'Solicitar uma cópia de todos os meus dados em formato digital',
  access: 'Solicitar informações sobre como meus dados são utilizados'
};

export const LGPDRequestDialog: React.FC<LGPDRequestDialogProps> = ({
  open,
  onOpenChange
}) => {
  const [formData, setFormData] = useState({
    requesterName: '',
    requesterEmail: '',
    requesterCpf: '',
    requestType: '' as 'deletion' | 'correction' | 'export' | 'access' | '',
    description: ''
  });

  const { requestDataAction, loading } = useLGPD();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.requesterName || !formData.requesterEmail || !formData.requestType) {
      return;
    }

    const success = await requestDataAction({
      requesterName: formData.requesterName,
      requesterEmail: formData.requesterEmail,
      requesterCpf: formData.requesterCpf || undefined,
      requestType: formData.requestType,
      description: formData.description || undefined
    });

    if (success) {
      setFormData({
        requesterName: '',
        requesterEmail: '',
        requesterCpf: '',
        requestType: '',
        description: ''
      });
      onOpenChange(false);
    }
  };

  const IconComponent = formData.requestType ? requestTypeIcons[formData.requestType] : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {IconComponent && <IconComponent className="h-5 w-5 text-primary" />}
            Exercer Direitos LGPD
          </DialogTitle>
          <DialogDescription>
            Solicite acesso, correção, exportação ou exclusão dos seus dados pessoais.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome Completo *</Label>
            <Input
              id="name"
              value={formData.requesterName}
              onChange={(e) => setFormData(prev => ({ ...prev, requesterName: e.target.value }))}
              placeholder="Seu nome completo"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">E-mail *</Label>
            <Input
              id="email"
              type="email"
              value={formData.requesterEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, requesterEmail: e.target.value }))}
              placeholder="seu@email.com"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cpf">CPF (opcional)</Label>
            <Input
              id="cpf"
              value={formData.requesterCpf}
              onChange={(e) => setFormData(prev => ({ ...prev, requesterCpf: e.target.value }))}
              placeholder="000.000.000-00"
              maxLength={14}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="request-type">Tipo de Solicitação *</Label>
            <Select
              value={formData.requestType}
              onValueChange={(value) => setFormData(prev => ({ ...prev, requestType: value as any }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo de solicitação" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(requestTypeLabels).map(([key, label]) => {
                  const IconComp = requestTypeIcons[key as keyof typeof requestTypeIcons];
                  return (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <IconComp className="h-4 w-4" />
                        {label}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {formData.requestType && (
            <Alert>
              <AlertDescription>
                {requestTypeDescriptions[formData.requestType]}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Detalhes Adicionais (opcional)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Descreva detalhes específicos sobre sua solicitação..."
              rows={3}
            />
          </div>

          <Alert>
            <AlertDescription className="text-sm">
              <strong>Prazo de resposta:</strong> Responderemos sua solicitação em até 15 dias úteis, 
              conforme estabelecido pela Lei Geral de Proteção de Dados (LGPD).
            </AlertDescription>
          </Alert>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={!formData.requesterName || !formData.requesterEmail || !formData.requestType || loading}
              className="min-w-[120px]"
            >
              {loading ? "Enviando..." : "Enviar Solicitação"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};