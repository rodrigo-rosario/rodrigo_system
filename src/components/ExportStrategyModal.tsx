import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, FileSpreadsheet, Download } from "lucide-react";

interface ExportStrategyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (fileName: string, format: 'pdf' | 'xlsx' | 'csv') => void;
}

export function ExportStrategyModal({ open, onOpenChange, onExport }: ExportStrategyModalProps) {
  const [fileName, setFileName] = useState("");

  const handleExport = (format: 'pdf' | 'xlsx' | 'csv') => {
    if (!fileName.trim()) {
      return;
    }
    onExport(fileName.trim(), format);
    onOpenChange(false);
    setFileName("");
  };

  const handleClose = () => {
    onOpenChange(false);
    setFileName("");
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Exportar Estratégia</DialogTitle>
          <DialogDescription>
            Digite o nome do arquivo e escolha o formato de exportação
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fileName">Nome do arquivo</Label>
            <Input
              id="fileName"
              placeholder="Ex: estrategia_cobranca"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && fileName.trim()) {
                  handleExport('xlsx');
                }
              }}
            />
          </div>

          <div className="space-y-3">
            <Label>Formato de exportação</Label>
            <div className="grid grid-cols-1 gap-2">
              <Button
                variant="outline"
                className="justify-start h-12"
                onClick={() => handleExport('pdf')}
                disabled={!fileName.trim()}
              >
                <FileText className="w-4 h-4 mr-3" />
                <div className="text-left">
                  <div className="font-medium">PDF</div>
                  <div className="text-xs text-muted-foreground">Documento formatado</div>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="justify-start h-12"
                onClick={() => handleExport('xlsx')}
                disabled={!fileName.trim()}
              >
                <FileSpreadsheet className="w-4 h-4 mr-3" />
                <div className="text-left">
                  <div className="font-medium">Excel (.xlsx)</div>
                  <div className="text-xs text-muted-foreground">Planilha formatada</div>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="justify-start h-12"
                onClick={() => handleExport('csv')}
                disabled={!fileName.trim()}
              >
                <Download className="w-4 h-4 mr-3" />
                <div className="text-left">
                  <div className="font-medium">CSV</div>
                  <div className="text-xs text-muted-foreground">Valores separados por vírgula</div>
                </div>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}