import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart3, TableIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChartTableToggleProps {
  chartComponent: React.ReactNode;
  tableData: any[];
  tableColumns: {
    key: string;
    label: string;
    formatter?: (value: any) => string;
  }[];
  title: string;
  viewMode?: 'chart' | 'table';
  onViewModeChange?: (mode: 'chart' | 'table') => void;
  showToggle?: boolean;
}

export default function ChartTableToggle({
  chartComponent,
  tableData,
  tableColumns,
  title,
  viewMode = 'chart',
  onViewModeChange,
  showToggle = true
}: ChartTableToggleProps) {
  const [currentViewMode, setCurrentViewMode] = useState<'chart' | 'table'>(viewMode);

  const handleViewModeChange = (mode: 'chart' | 'table') => {
    setCurrentViewMode(mode);
    onViewModeChange?.(mode);
  };

  const activeViewMode = onViewModeChange ? viewMode : currentViewMode;

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        {showToggle && (
          <div className="flex gap-2">
            <Button
              variant={activeViewMode === 'chart' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleViewModeChange('chart')}
              className="flex items-center gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Gráfico
            </Button>
            <Button
              variant={activeViewMode === 'table' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleViewModeChange('table')}
              className="flex items-center gap-2"
            >
              <TableIcon className="h-4 w-4" />
              Tabela
            </Button>
          </div>
        )}
      </CardHeader>
      
      <CardContent>
        {activeViewMode === 'chart' ? (
          chartComponent
        ) : (
          <div className="max-h-96 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {tableColumns.map((column) => (
                    <TableHead key={column.key}>{column.label}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableData.map((row, index) => (
                  <TableRow key={index}>
                    {tableColumns.map((column) => (
                      <TableCell key={column.key}>
                        {column.formatter ? column.formatter(row[column.key]) : row[column.key]}
                      </TableCell>
                    ))}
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