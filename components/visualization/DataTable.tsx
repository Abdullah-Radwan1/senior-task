import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Download } from "lucide-react";
import type { WellData } from "@/src/types/well";

// Mock data for demonstration
const mockData: WellData[] = [
  { depth: 1000, rockComposition: "Sandstone", dt: 85.2, gr: 45.8 },
  { depth: 1050, rockComposition: "Shale", dt: 110.5, gr: 120.3 },
  { depth: 1100, rockComposition: "Limestone", dt: 65.8, gr: 25.4 },
  { depth: 1150, rockComposition: "Sandstone", dt: 88.9, gr: 52.1 },
  { depth: 1200, rockComposition: "Shale", dt: 125.3, gr: 135.7 },
  { depth: 1250, rockComposition: "Sandstone", dt: 82.4, gr: 41.2 },
  { depth: 1300, rockComposition: "Limestone", dt: 70.1, gr: 30.8 },
  { depth: 1350, rockComposition: "Shale", dt: 118.7, gr: 128.9 },
  { depth: 1400, rockComposition: "Sandstone", dt: 90.2, gr: 48.6 },
  { depth: 1450, rockComposition: "Limestone", dt: 68.5, gr: 28.3 },
];

interface DataTableProps {
  data?: WellData[];
}

export function DataTable({ data = mockData }: DataTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredData = data.filter(
    (item) =>
      item.rockComposition.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.depth.toString().includes(searchTerm)
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleExport = () => {
    const csvContent = [
      ["Depth (m)", "Rock Composition", "DT (μs/ft)", "GR (API)"],
      ...filteredData.map((row) => [
        row.depth,
        row.rockComposition,
        row.dt,
        row.gr,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "well-data.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle>Well Data Analysis</CardTitle>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by depth or rock type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full sm:w-64"
              />
            </div>
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-medium">Depth (m)</TableHead>
                <TableHead className="font-medium">Rock Composition</TableHead>
                <TableHead className="font-medium">DT (μs/ft)</TableHead>
                <TableHead className="font-medium">GR (API)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No data found matching your search criteria.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{row.depth}</TableCell>
                    <TableCell>{row.rockComposition}</TableCell>
                    <TableCell>{row.dt.toFixed(1)}</TableCell>
                    <TableCell>{row.gr.toFixed(1)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, filteredData.length)} of{" "}
              {filteredData.length} entries
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
