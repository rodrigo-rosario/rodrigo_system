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
    combinedElement.style.background = 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)';
    combinedElement.style.padding = '40px';
    combinedElement.style.width = '1400px';
    combinedElement.style.minHeight = '800px';
    combinedElement.style.fontFamily = 'Playfair Display, serif';
    combinedElement.style.position = 'relative';

    // Adicionar logo da Cayena (usando a imagem real)
    const logoContainer = document.createElement('div');
    logoContainer.style.position = 'absolute';
    logoContainer.style.top = '30px';
    logoContainer.style.left = '40px';
    logoContainer.style.zIndex = '10';
    logoContainer.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.95); padding: 16px 24px; border-radius: 16px; box-shadow: 0 8px 32px rgba(0,0,0,0.1); backdrop-filter: blur(10px);">
        <img src="/lovable-uploads/e100430e-673a-46aa-a99b-1daa09a3732b.png" alt="Cayena Logo" style="height: 40px; width: auto;">
      </div>
    `;

    // Elemento decorativo de fundo
    const decorativeElement = document.createElement('div');
    decorativeElement.style.position = 'absolute';
    decorativeElement.style.top = '0';
    decorativeElement.style.right = '0';
    decorativeElement.style.width = '300px';
    decorativeElement.style.height = '300px';
    decorativeElement.style.background = 'linear-gradient(135deg, rgba(30, 64, 175, 0.05), rgba(59, 130, 246, 0.1))';
    decorativeElement.style.borderRadius = '50%';
    decorativeElement.style.transform = 'translate(150px, -150px)';

    // Header elegante
    const headerElement = document.createElement('div');
    headerElement.style.textAlign = 'center';
    headerElement.style.marginBottom = '50px';
    headerElement.style.marginTop = '100px';
    headerElement.innerHTML = `
      <div style="display: inline-block; padding: 20px 40px; background: linear-gradient(135deg, #1e40af, #3b82f6); border-radius: 20px; margin-bottom: 24px;">
        <h1 style="font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: white; margin: 0; letter-spacing: -0.5px;">
          Análise de Faixa de Atraso
        </h1>
      </div>
      <p style="font-family: 'Inter', sans-serif; color: #475569; font-size: 18px; margin: 0; font-weight: 400;">
        Relatório executivo de quantidade e valor por faixa de dias em atraso
      </p>
      <div style="width: 60px; height: 3px; background: linear-gradient(90deg, #1e40af, #3b82f6); margin: 20px auto; border-radius: 2px;"></div>
    `;

    // Container principal
    const contentContainer = document.createElement('div');
    contentContainer.style.display = 'grid';
    contentContainer.style.gridTemplateColumns = '1.2fr 0.8fr';
    contentContainer.style.gap = '60px';
    contentContainer.style.marginTop = '40px';

    // Visão do gráfico melhorada
    const chartContainer = document.createElement('div');
    chartContainer.innerHTML = `
      <div style="background: white; border-radius: 20px; padding: 32px; box-shadow: 0 12px 40px rgba(0,0,0,0.08); border: 1px solid rgba(30, 64, 175, 0.1);">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #f1f5f9;">
          <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #1e40af, #3b82f6); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="white" stroke-width="2"/>
              <rect x="7" y="8" width="3" height="8" fill="white"/>
              <rect x="14" y="8" width="3" height="8" fill="white"/>
            </svg>
          </div>
          <div>
            <h3 style="font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 600; margin: 0; color: #1e40af;">Visualização Gráfica</h3>
            <p style="font-family: 'Inter', sans-serif; font-size: 14px; color: #64748b; margin: 4px 0 0 0;">Distribuição visual dos dados</p>
          </div>
        </div>
        <div style="background: linear-gradient(135deg, #f8fafc, #ffffff); padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0;">
          <svg width="100%" height="320" viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="barGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style="stop-color:#1e40af;stop-opacity:0.9"/>
                <stop offset="100%" style="stop-color:#10344e;stop-opacity:1"/>
              </linearGradient>
              <linearGradient id="barGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:0.9"/>
                <stop offset="100%" style="stop-color:#4d7c9e;stop-opacity:1"/>
              </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="white"/>
            <g transform="translate(80,40)">
              ${data.map((item, index) => {
                const maxValue = Math.max(...data.map(d => d.count));
                const maxValueBar = Math.max(...data.map(d => d.value));
                const countHeight = (item.count / maxValue) * 200;
                const valueHeight = (item.value / maxValueBar) * 200;
                const x = index * 90;
                return `
                  <rect x="${x}" y="${220 - countHeight}" width="30" height="${countHeight}" fill="url(#barGrad1)" rx="4"/>
                  <rect x="${x + 35}" y="${220 - valueHeight}" width="30" height="${valueHeight}" fill="url(#barGrad2)" rx="4"/>
                  <text x="${x + 32}" y="245" text-anchor="middle" font-family="Inter" font-size="13" font-weight="600" fill="#475569">${item.range}</text>
                  <text x="${x + 15}" y="${205 - countHeight}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="600" fill="#1e40af">${item.count}</text>
                  <text x="${x + 50}" y="${205 - valueHeight}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="600" fill="#3b82f6">R$ ${(item.value/1000).toFixed(0)}k</text>
                `;
              }).join('')}
              <text x="240" y="275" text-anchor="middle" font-family="Playfair Display" font-size="16" font-weight="600" fill="#1e40af">Faixas de Atraso (dias)</text>
            </g>
            <g transform="translate(400, 280)">
              <rect x="0" y="0" width="18" height="18" fill="url(#barGrad1)" rx="3"/>
              <text x="25" y="14" font-family="Inter" font-size="13" font-weight="500" fill="#475569">Quantidade</text>
              <rect x="110" y="0" width="18" height="18" fill="url(#barGrad2)" rx="3"/>
              <text x="135" y="14" font-family="Inter" font-size="13" font-weight="500" fill="#475569">Valor</text>
            </g>
          </svg>
        </div>
      </div>
    `;

    // Visão da tabela melhorada
    const tableContainer = document.createElement('div');
    const totalQuantity = data.reduce((sum, item) => sum + item.count, 0);
    const totalValue = data.reduce((sum, item) => sum + item.value, 0);
    
    tableContainer.innerHTML = `
      <div style="background: white; border-radius: 20px; padding: 32px; box-shadow: 0 12px 40px rgba(0,0,0,0.08); border: 1px solid rgba(30, 64, 175, 0.1);">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #f1f5f9;">
          <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #059669, #10b981); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="white" stroke-width="2"/>
              <line x1="9" y1="9" x2="15" y2="9" stroke="white" stroke-width="2"/>
              <line x1="9" y1="15" x2="15" y2="15" stroke="white" stroke-width="2"/>
            </svg>
          </div>
          <div>
            <h3 style="font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 600; margin: 0; color: #1e40af;">Dados Detalhados</h3>
            <p style="font-family: 'Inter', sans-serif; font-size: 14px; color: #64748b; margin: 4px 0 0 0;">Informações numéricas precisas</p>
          </div>
        </div>
        <div style="background: linear-gradient(135deg, #f8fafc, #ffffff); border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0;">
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: linear-gradient(135deg, #1e40af, #3b82f6);">
                <th style="padding: 16px 20px; text-align: left; font-family: 'Playfair Display', serif; font-size: 16px; font-weight: 600; color: white; border: none;">Faixa</th>
                <th style="padding: 16px 20px; text-align: right; font-family: 'Playfair Display', serif; font-size: 16px; font-weight: 600; color: white; border: none;">Qtd.</th>
                <th style="padding: 16px 20px; text-align: right; font-family: 'Playfair Display', serif; font-size: 16px; font-weight: 600; color: white; border: none;">Valor</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((item, index) => `
                <tr style="background: ${index % 2 === 0 ? 'white' : 'rgba(248, 250, 252, 0.8)'}; border-bottom: 1px solid #f1f5f9;">
                  <td style="padding: 16px 20px; font-family: 'Inter', sans-serif; font-weight: 600; color: #1e40af; border: none;">${item.range} dias</td>
                  <td style="padding: 16px 20px; text-align: right; font-family: 'Inter', sans-serif; font-weight: 500; color: #475569; border: none;">${item.count.toLocaleString()}</td>
                  <td style="padding: 16px 20px; text-align: right; font-family: 'Inter', sans-serif; font-weight: 600; color: #059669; border: none;">R$ ${Number(item.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                </tr>
              `).join('')}
              <tr style="background: linear-gradient(135deg, #f1f5f9, #e2e8f0); border-top: 2px solid #1e40af;">
                <td style="padding: 20px; font-family: 'Playfair Display', serif; font-weight: 700; color: #1e40af; font-size: 16px; border: none;">TOTAL</td>
                <td style="padding: 20px; text-align: right; font-family: 'Inter', sans-serif; font-weight: 700; color: #1e40af; font-size: 16px; border: none;">${totalQuantity.toLocaleString()}</td>
                <td style="padding: 20px; text-align: right; font-family: 'Inter', sans-serif; font-weight: 700; color: #1e40af; font-size: 16px; border: none;">R$ ${totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Footer elegante
    const footerElement = document.createElement('div');
    footerElement.style.textAlign = 'center';
    footerElement.style.marginTop = '50px';
    footerElement.style.paddingTop = '30px';
    footerElement.style.borderTop = '2px solid #e2e8f0';
    footerElement.innerHTML = `
      <p style="font-family: 'Inter', sans-serif; color: #64748b; font-size: 14px; margin: 0;">
        Relatório gerado em ${new Date().toLocaleDateString('pt-BR', { 
          day: '2-digit', 
          month: 'long', 
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })} • Cayena Analytics
      </p>
    `;

    // Montar elementos
    combinedElement.appendChild(decorativeElement);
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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 px-2 text-xs"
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
      <CardContent>
        {viewMode === 'chart' ? (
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
        ) : (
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
        )}
      </CardContent>
    </Card>
  );
}