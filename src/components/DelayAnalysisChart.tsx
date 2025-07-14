import React, { useRef } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Download, BarChart3, TableIcon } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import html2canvas from 'html2canvas';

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

  const downloadCombinedView = async () => {
    if (!chartRef.current) return;

    try {
      // Criar um elemento temporário com as duas visões
      const combinedElement = document.createElement('div');
      combinedElement.style.position = 'absolute';
      combinedElement.style.left = '-9999px';
      combinedElement.style.background = 'white';
      combinedElement.style.padding = '20px';
      combinedElement.style.width = '1200px';
      combinedElement.style.fontFamily = 'Inter, sans-serif';

      // Adicionar logo da Cayena
      const logoContainer = document.createElement('div');
      logoContainer.style.position = 'absolute';
      logoContainer.style.top = '20px';
      logoContainer.style.left = '20px';
      logoContainer.style.zIndex = '10';
      logoContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.9); padding: 8px 12px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #1e40af, #3b82f6); border-radius: 6px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 16px;">C</div>
          <span style="font-weight: 600; color: #1e40af; font-size: 18px;">Cayena</span>
        </div>
      `;

      // Título
      const titleElement = document.createElement('div');
      titleElement.style.textAlign = 'center';
      titleElement.style.marginBottom = '30px';
      titleElement.style.marginTop = '60px';
      titleElement.innerHTML = `
        <h2 style="font-size: 24px; font-weight: 600; color: #1e40af; margin-bottom: 8px; display: flex; align-items: center; justify-content: center; gap: 8px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
            <polyline points="12,6 12,12 16,14" stroke="currentColor" stroke-width="2"/>
          </svg>
          Análise de Faixa de Atraso
        </h2>
        <p style="color: #64748b; font-size: 14px;">Quantidade e valor por faixa de dias</p>
      `;

      // Container para as duas visões lado a lado
      const contentContainer = document.createElement('div');
      contentContainer.style.display = 'grid';
      contentContainer.style.gridTemplateColumns = '1fr 1fr';
      contentContainer.style.gap = '40px';
      contentContainer.style.marginTop = '20px';

      // Visão do gráfico
      const chartContainer = document.createElement('div');
      chartContainer.innerHTML = `
        <h3 style="font-size: 18px; font-weight: 600; margin-bottom: 16px; color: #1e40af; display: flex; align-items: center; gap: 8px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" stroke-width="2"/>
            <rect x="7" y="8" width="3" height="8" fill="currentColor"/>
            <rect x="14" y="8" width="3" height="8" fill="currentColor"/>
          </svg>
          Visualização Gráfica
        </h3>
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <div style="width: 100%; height: 300px; background: url('data:image/svg+xml;base64,${btoa(`
            <svg width="500" height="300" xmlns="http://www.w3.org/2000/svg">
              <rect width="100%" height="100%" fill="white"/>
              <g transform="translate(60,20)">
                ${data.map((item, index) => {
                  const maxValue = Math.max(...data.map(d => d.count));
                  const maxValueBar = Math.max(...data.map(d => d.value));
                  const countHeight = (item.count / maxValue) * 200;
                  const valueHeight = (item.value / maxValueBar) * 200;
                  const x = index * 80;
                  return `
                    <rect x="${x}" y="${220 - countHeight}" width="25" height="${countHeight}" fill="#10344e"/>
                    <rect x="${x + 30}" y="${220 - valueHeight}" width="25" height="${valueHeight}" fill="#4d7c9e"/>
                    <text x="${x + 27}" y="240" text-anchor="middle" font-size="12" fill="#64748b">${item.range}</text>
                    <text x="${x + 12}" y="${210 - countHeight}" text-anchor="middle" font-size="10" fill="#10344e">${item.count}</text>
                    <text x="${x + 42}" y="${210 - valueHeight}" text-anchor="middle" font-size="10" fill="#4d7c9e">R$ ${(item.value/1000).toFixed(0)}k</text>
                  `;
                }).join('')}
                <text x="200" y="270" text-anchor="middle" font-size="14" font-weight="600" fill="#1e40af">Faixas de Atraso (dias)</text>
              </g>
              <rect x="350" y="250" width="15" height="15" fill="#10344e"/>
              <text x="370" y="262" font-size="12" fill="#64748b">Quantidade</text>
              <rect x="450" y="250" width="15" height="15" fill="#4d7c9e"/>
              <text x="470" y="262" font-size="12" fill="#64748b">Valor</text>
            </svg>
          `)}')"></div>
        </div>
      `;

      // Visão da tabela
      const tableContainer = document.createElement('div');
      tableContainer.innerHTML = `
        <h3 style="font-size: 18px; font-weight: 600; margin-bottom: 16px; color: #1e40af; display: flex; align-items: center; gap: 8px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" stroke-width="2"/>
            <line x1="9" y1="9" x2="15" y2="9" stroke="currentColor" stroke-width="2"/>
            <line x1="9" y1="15" x2="15" y2="15" stroke="currentColor" stroke-width="2"/>
          </svg>
          Dados Detalhados
        </h3>
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: #1e40af; color: white;">
                <th style="padding: 12px; text-align: left; border: 1px solid #1e40af;">Faixa de Dias</th>
                <th style="padding: 12px; text-align: right; border: 1px solid #1e40af;">Quantidade</th>
                <th style="padding: 12px; text-align: right; border: 1px solid #1e40af;">Valor Total</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((item, index) => `
                <tr style="background: ${index % 2 === 0 ? 'white' : '#f1f5f9'};">
                  <td style="padding: 12px; border: 1px solid #e2e8f0; font-weight: 500;">${item.range}</td>
                  <td style="padding: 12px; text-align: right; border: 1px solid #e2e8f0;">${item.count.toLocaleString()}</td>
                  <td style="padding: 12px; text-align: right; border: 1px solid #e2e8f0;">R$ ${Number(item.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      // Montar elementos
      combinedElement.appendChild(logoContainer);
      combinedElement.appendChild(titleElement);
      contentContainer.appendChild(chartContainer);
      contentContainer.appendChild(tableContainer);
      combinedElement.appendChild(contentContainer);

      // Adicionar ao DOM temporariamente
      document.body.appendChild(combinedElement);

      // Capturar imagem
      const canvas = await html2canvas(combinedElement, {
        backgroundColor: 'white',
        scale: 2,
        useCORS: true,
        allowTaint: true
      });

      // Remover elemento temporário
      document.body.removeChild(combinedElement);

      // Download
      const link = document.createElement('a');
      link.download = `analise-faixa-atraso-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL();
      link.click();

    } catch (error) {
      console.error('Erro ao gerar imagem:', error);
    }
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
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={downloadCombinedView}
              title="Baixar visão combinada (gráfico + tabela)"
            >
              <Download className="h-3 w-3 mr-1" />
              Baixar
            </Button>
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