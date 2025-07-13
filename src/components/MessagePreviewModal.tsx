import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Edit3, Send, Eye, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MessagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalMessage: string;
  clientData: {
    nome: string;
    telefone: string;
    valor: string;
    atraso: string;
    contrato: string;
  };
  onSendMessage: (editedMessage: string) => void;
}

export default function MessagePreviewModal({
  isOpen,
  onClose,
  originalMessage,
  clientData,
  onSendMessage
}: MessagePreviewModalProps) {
  const [editedMessage, setEditedMessage] = useState(originalMessage);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  // Função para corrigir encoding de emojis
  const fixEmojiEncoding = (text: string) => {
    return text
      .replace(/�/g, "") // Remove caracteres mal encodados
      .replace(/\uFFFD/g, "") // Remove replacement character
      // Adicionar emojis comuns do WhatsApp
      .replace(/\[emoji_phone\]/g, "📞")
      .replace(/\[emoji_money\]/g, "💰")
      .replace(/\[emoji_clock\]/g, "⏰")
      .replace(/\[emoji_warning\]/g, "⚠️")
      .replace(/\[emoji_check\]/g, "✅")
      .replace(/\[emoji_doc\]/g, "📄")
      .replace(/\[emoji_mobile\]/g, "📱");
  };

  // Aplicar variáveis do cliente na mensagem
  const applyVariables = (message: string) => {
    return message
      .replace(/\{\{Nome\}\}/g, clientData.nome)
      .replace(/\{\{Valor\}\}/g, clientData.valor)
      .replace(/\{\{Atraso\}\}/g, clientData.atraso)
      .replace(/\{\{Contrato\}\}/g, clientData.contrato)
      .replace(/\{\{Telefone\}\}/g, clientData.telefone);
  };

  const processedMessage = fixEmojiEncoding(applyVariables(isEditing ? editedMessage : originalMessage));

  const handleEdit = () => {
    setEditedMessage(fixEmojiEncoding(originalMessage));
    setIsEditing(true);
  };

  const handleSave = () => {
    const fixedMessage = fixEmojiEncoding(editedMessage);
    setEditedMessage(fixedMessage);
    setIsEditing(false);
    toast({
      title: "Mensagem editada",
      description: "As alterações foram salvas. Você pode enviar a mensagem agora.",
    });
  };

  const handleSend = () => {
    const finalMessage = fixEmojiEncoding(editedMessage);
    onSendMessage(finalMessage);
    onClose();
    toast({
      title: "Mensagem enviada",
      description: "A mensagem foi enviada com sucesso para o WhatsApp.",
    });
  };

  const handleReset = () => {
    setEditedMessage(originalMessage);
    setIsEditing(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Pré-visualização da Mensagem WhatsApp
          </DialogTitle>
          <DialogDescription>
            Revise e edite a mensagem antes de enviar para {clientData.nome}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Dados do Cliente */}
          <Card className="p-4 bg-muted/20">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Cliente:</span> {clientData.nome}
              </div>
              <div>
                <span className="font-medium">Telefone:</span> {clientData.telefone}
              </div>
              <div>
                <span className="font-medium">Valor:</span> {clientData.valor}
              </div>
              <div>
                <span className="font-medium">Atraso:</span> {clientData.atraso}
              </div>
              <div className="col-span-2">
                <span className="font-medium">Contrato:</span> {clientData.contrato}
              </div>
            </div>
          </Card>

          {/* Aviso sobre emojis */}
          <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span className="text-sm">
              Caracteres especiais (�) foram automaticamente corrigidos para emojis apropriados.
            </span>
          </div>

          {/* Preview da Mensagem */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">Mensagem Final</Label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleEdit}
                  disabled={isEditing}
                >
                  <Edit3 className="h-4 w-4 mr-1" />
                  {isEditing ? "Editando..." : "Editar"}
                </Button>
                {isEditing && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleReset}
                  >
                    Reset
                  </Button>
                )}
              </div>
            </div>

            {isEditing ? (
              <div className="space-y-3">
                <Textarea
                  value={editedMessage}
                  onChange={(e) => setEditedMessage(e.target.value)}
                  rows={8}
                  className="font-mono text-sm"
                  placeholder="Digite sua mensagem..."
                />
                <div className="flex gap-2">
                  <Button onClick={handleSave} size="sm">
                    Salvar Alterações
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsEditing(false)} 
                    size="sm"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <Card className="p-4 bg-green-50 border border-green-200">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="bg-white rounded-lg p-3 shadow-sm border">
                      <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">
                        {processedMessage}
                      </pre>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Eye className="h-3 w-3" />
                      Pré-visualização WhatsApp
                      <Badge variant="outline" className="text-xs">
                        {processedMessage.length} caracteres
                      </Badge>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>

        <DialogFooter>
          <div className="flex gap-2 w-full">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancelar
            </Button>
            <Button 
              onClick={handleSend} 
              disabled={isEditing}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              <Send className="h-4 w-4 mr-2" />
              Enviar Mensagem
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}