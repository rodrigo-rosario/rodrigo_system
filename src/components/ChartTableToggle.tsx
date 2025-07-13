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
  viewMode: 'chart' | 'table';
}

export default function ChartTableToggle({
  chartComponent,
  tableData,
  tableColumns,
  title,
  viewMode
}: ChartTableToggleProps) {

  return (
    <div>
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