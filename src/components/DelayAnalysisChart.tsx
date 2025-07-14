import React, { useRef, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Clock, Download, BarChart3, TableIcon, FileImage, FileText, ChevronDown } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface DelayData {
  range: string;
  count: number;
  value: number;
}

interface DelayAnalysisChartProps {
  data: DelayData[];
  viewMode: 'chart' | 'table';
  onViewModeChange: (mode: 'chart' | 'table') => void;
}

export default function DelayAnalysisChart({ data, viewMode, onViewModeChange }: DelayAnalysisChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  const downloadAsPNG = async () => {
    if (!chartRef.current) return;

    try {
      const combinedElement = await createReportElement();
      
      // Adicionar ao DOM temporariamente
      document.body.appendChild(combinedElement);

      // Capturar imagem
      const canvas = await html2canvas(combinedElement, {
        backgroundColor: 'white',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: 1400,
        height: 800
      });

      // Remover elemento temporário
      document.body.removeChild(combinedElement);

      // Download
      const link = document.createElement('a');
      link.download = `cayena-analise-faixa-atraso-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();

    } catch (error) {
      console.error('Erro ao gerar relatório PNG:', error);
    }
  };

  const downloadAsPDF = async () => {
    if (!chartRef.current) return;

    try {
      const combinedElement = await createReportElement();
      
      // Adicionar ao DOM temporariamente
      document.body.appendChild(combinedElement);

      // Capturar imagem
      const canvas = await html2canvas(combinedElement, {
        backgroundColor: 'white',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: 1400,
        height: 800
      });

      // Remover elemento temporário
      document.body.removeChild(combinedElement);

      // Criar PDF
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const imgWidth = 297; // A4 landscape width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`cayena-analise-faixa-atraso-${new Date().toISOString().split('T')[0]}.pdf`);

    } catch (error) {
      console.error('Erro ao gerar relatório PDF:', error);
    }
  };

  const createReportElement = async () => {
    // Criar um elemento temporário com as duas visões
    const combinedElement = document.createElement('div');
    combinedElement.style.position = 'absolute';
    combinedElement.style.left = '-9999px';
    combinedElement.style.background = '#ffffff';
    combinedElement.style.padding = '40px';
    combinedElement.style.width = '1400px';
    combinedElement.style.minHeight = '800px';
    combinedElement.style.fontFamily = 'Inter, sans-serif';

    // Logo da Cayena minimalista
    const logoContainer = document.createElement('div');
    logoContainer.style.display = 'flex';
    logoContainer.style.justifyContent = 'flex-start';
    logoContainer.style.marginBottom = '40px';
    logoContainer.innerHTML = `
      <img src="/lovable-uploads/e100430e-673a-46aa-a99b-1daa09a3732b.png" alt="Cayena Logo" style="height: 40px; width: auto;">
    `;

    // Header minimalista
    const headerElement = document.createElement('div');
    headerElement.style.textAlign = 'center';
    headerElement.style.marginBottom = '60px';
    headerElement.style.paddingBottom = '20px';
    headerElement.style.borderBottom = '1px solid #e2e8f0';
    headerElement.innerHTML = `
      <h1 style="font-family: 'Inter', sans-serif; font-size: 28px; font-weight: 600; color: #1e40af; margin: 0 0 8px 0;">
        Análise de Faixa de Atraso
      </h1>
      <p style="font-family: 'Inter', sans-serif; color: #64748b; font-size: 16px; margin: 0; font-weight: 400;">
        Relatório de quantidade e valor por faixa de dias em atraso
      </p>
    `;

    // Container principal
    const contentContainer = document.createElement('div');
    contentContainer.style.display = 'grid';
    contentContainer.style.gridTemplateColumns = '1.2fr 0.8fr';
    contentContainer.style.gap = '40px';

    // Visão do gráfico minimalista
    const chartContainer = document.createElement('div');
    chartContainer.innerHTML = `
      <div style="background: white; border-radius: 8px; padding: 24px; border: 1px solid #e2e8f0;">
        <h3 style="font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 600; margin: 0 0 20px 0; color: #1e40af;">Visualização Gráfica</h3>
        <div style="background: #fafafa; padding: 20px; border-radius: 6px;">
          <svg width="100%" height="280" viewBox="0 0 600 280" xmlns="http://www.w3.org/2000/svg">
            <rect width="100%" height="100%" fill="white"/>
            <g transform="translate(80,20)">
              ${data.map((item, index) => {
                const maxValue = Math.max(...data.map(d => d.count));
                const maxValueBar = Math.max(...data.map(d => d.value));
                const countHeight = (item.count / maxValue) * 180;
                const valueHeight = (item.value / maxValueBar) * 180;
                const x = index * 90;
                return `
                  <rect x="${x}" y="${200 - countHeight}" width="28" height="${countHeight}" fill="#1e40af" rx="2"/>
                  <rect x="${x + 32}" y="${200 - valueHeight}" width="28" height="${valueHeight}" fill="#64748b" rx="2"/>
                  <text x="${x + 30}" y="220" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="#475569">${item.range}</text>
                  <text x="${x + 14}" y="${190 - countHeight}" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="500" fill="#1e40af">${item.count}</text>
                  <text x="${x + 46}" y="${190 - valueHeight}" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="500" fill="#64748b">R$ ${(item.value/1000).toFixed(0)}k</text>
                `;
              }).join('')}
              <text x="240" y="250" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="#475569">Faixas de Atraso (dias)</text>
            </g>
            <g transform="translate(420, 250)">
              <rect x="0" y="0" width="14" height="14" fill="#1e40af" rx="2"/>
              <text x="20" y="12" font-family="Inter, sans-serif" font-size="12" font-weight="400" fill="#475569">Quantidade</text>
              <rect x="90" y="0" width="14" height="14" fill="#64748b" rx="2"/>
              <text x="110" y="12" font-family="Inter, sans-serif" font-size="12" font-weight="400" fill="#475569">Valor</text>
            </g>
          </svg>
        </div>
      </div>
    `;

    // Visão da tabela minimalista
    const tableContainer = document.createElement('div');
    const totalQuantity = data.reduce((sum, item) => sum + item.count, 0);
    const totalValue = data.reduce((sum, item) => sum + item.value, 0);
    
    tableContainer.innerHTML = `
      <div style="background: white; border-radius: 8px; padding: 24px; border: 1px solid #e2e8f0;">
        <h3 style="font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 600; margin: 0 0 20px 0; color: #1e40af;">Dados Detalhados</h3>
        <div style="background: #fafafa; border-radius: 6px; overflow: hidden;">
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: #f1f5f9;">
                <th style="padding: 12px 16px; text-align: left; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600; color: #374151; border: none;">Faixa</th>
                <th style="padding: 12px 16px; text-align: right; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600; color: #374151; border: none;">Qtd.</th>
                <th style="padding: 12px 16px; text-align: right; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600; color: #374151; border: none;">Valor</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((item, index) => `
                <tr style="background: ${index % 2 === 0 ? 'white' : '#fafafa'}; border-bottom: 1px solid #f1f5f9;">
                  <td style="padding: 12px 16px; font-family: 'Inter', sans-serif; font-weight: 500; color: #1e40af; border: none;">${item.range} dias</td>
                  <td style="padding: 12px 16px; text-align: right; font-family: 'Inter', sans-serif; font-weight: 400; color: #475569; border: none;">${item.count.toLocaleString()}</td>
                  <td style="padding: 12px 16px; text-align: right; font-family: 'Inter', sans-serif; font-weight: 500; color: #059669; border: none;">R$ ${Number(item.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                </tr>
              `).join('')}
              <tr style="background: #e2e8f0; border-top: 1px solid #d1d5db;">
                <td style="padding: 16px; font-family: 'Inter', sans-serif; font-weight: 600; color: #1e40af; font-size: 14px; border: none;">TOTAL</td>
                <td style="padding: 16px; text-align: right; font-family: 'Inter', sans-serif; font-weight: 600; color: #1e40af; font-size: 14px; border: none;">${totalQuantity.toLocaleString()}</td>
                <td style="padding: 16px; text-align: right; font-family: 'Inter', sans-serif; font-weight: 600; color: #1e40af; font-size: 14px; border: none;">R$ ${totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Footer minimalista
    const footerElement = document.createElement('div');
    footerElement.style.textAlign = 'center';
    footerElement.style.marginTop = '40px';
    footerElement.style.paddingTop = '20px';
    footerElement.style.borderTop = '1px solid #e2e8f0';
    footerElement.innerHTML = `
      <p style="font-family: 'Inter', sans-serif; color: #9ca3af; font-size: 12px; margin: 0;">
        Relatório gerado em ${new Date().toLocaleDateString('pt-BR', { 
          day: '2-digit', 
          month: 'long', 
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </p>
    `;

    // Montar elementos (sem elementos decorativos)
    combinedElement.appendChild(logoContainer);
    combinedElement.appendChild(headerElement);
    contentContainer.appendChild(chartContainer);
    contentContainer.appendChild(tableContainer);
    combinedElement.appendChild(contentContainer);
    combinedElement.appendChild(footerElement);

    return combinedElement;
  };

  return (
    <Card className="bg-gradient-card border-0 shadow-custom-sm" ref={chartRef}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Análise de Faixa de Atraso
            </CardTitle>
            <CardDescription>
              Quantidade e valor por faixa de dias
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border p-0.5 bg-background">
              <Button
                variant={viewMode === 'chart' ? 'default' : 'ghost'}
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => onViewModeChange('chart')}
              >
                <BarChart3 className="h-3 w-3 mr-1" />
                Gráfico
              </Button>
              <Button
                variant={viewMode === 'table' ? 'default' : 'ghost'}
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => onViewModeChange('table')}
              >
                <TableIcon className="h-3 w-3 mr-1" />
                Tabela
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative">
        {viewMode === 'chart' ? (
          <>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis yAxisId="left" orientation="left" />
                <YAxis yAxisId="right" orientation="right" />
                <RechartsTooltip
                  formatter={(value, name) => {
                    if (name === 'Quantidade') {
                      return [value.toLocaleString(), 'Quantidade'];
                    } else {
                      return [`R$ ${Number(value).toLocaleString('pt-BR', {
                        minimumFractionDigits: 2
                      })}`, 'Valor'];
                    }
                  }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="count" fill="#10344e" name="Quantidade" />
                <Bar yAxisId="right" dataKey="value" fill="#4d7c9e" name="Valor" />
              </BarChart>
            </ResponsiveContainer>
            {/* Botão de download no rodapé direito */}
            <div className="absolute bottom-4 right-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs shadow-md"
                    title="Escolher formato de download"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Baixar
                    <ChevronDown className="h-3 w-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={downloadAsPNG} className="flex items-center gap-2">
                    <FileImage className="h-4 w-4" />
                    Baixar PNG
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={downloadAsPDF} className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Baixar PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </>
        ) : (
          <>
            <div className="max-h-96 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Faixa de Dias</TableHead>
                    <TableHead className="text-right">Quantidade</TableHead>
                    <TableHead className="text-right">Valor Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{item.range}</TableCell>
                      <TableCell className="text-right">{item.count.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        R$ {Number(item.value).toLocaleString('pt-BR', {
                          minimumFractionDigits: 2
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {/* Botão de download no rodapé direito da tabela */}
            <div className="absolute bottom-4 right-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs shadow-md"
                    title="Escolher formato de download"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Baixar
                    <ChevronDown className="h-3 w-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={downloadAsPNG} className="flex items-center gap-2">
                    <FileImage className="h-4 w-4" />
                    Baixar PNG
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={downloadAsPDF} className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Baixar PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}