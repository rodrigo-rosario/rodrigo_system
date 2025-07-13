import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart3, TableIcon } from "lucide-react";

interface ChartTableToggleProps {
  chartComponent: React.ReactNode;
  tableData: any[];
  tableColumns: {
    key: string;
    label: string;
    formatter?: (value: any) => string;
  }[];
  title: string;
}

export default function ChartTableToggle({
  chartComponent,
  tableData,
  tableColumns,
  title
}: ChartTableToggleProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');

  return (
    <div className="space-y-4">
      {/* Toggle Buttons - positioned in top right */}
      <div className="flex justify-end">
        <div className="inline-flex rounded-lg border p-1 bg-background">
          <Button
            variant={viewMode === 'chart' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('chart')}
            className="flex items-center gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            Gráfico
          </Button>
          <Button
            variant={viewMode === 'table' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('table')}
            className="flex items-center gap-2"
          >
            <TableIcon className="h-4 w-4" />
            Tabela
          </Button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'chart' ? (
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
    </div>
  );
}