import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  { depth: 1500, rockComposition: "Sandstone", dt: 87.3, gr: 47.9 },
  { depth: 1550, rockComposition: "Shale", dt: 115.8, gr: 132.4 },
];

interface WellChartProps {
  data?: WellData[];
  title?: string;
}

export function WellChart({
  data = mockData,
  title = "Well Log Analysis",
}: WellChartProps) {
  // Custom tooltip for better data presentation
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-background border rounded-lg shadow-lg p-3">
          <p className="font-medium">{`Depth: ${label}m`}</p>
          <p className="text-sm text-muted-foreground mb-2">{`Rock: ${dataPoint.rockComposition}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.name}: ${entry.value.toFixed(1)} ${
                entry.name === "DT" ? "μs/ft" : "API"
              }`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Calculate statistics
  const avgDT = data.reduce((sum, item) => sum + item.dt, 0) / data.length;
  const avgGR = data.reduce((sum, item) => sum + item.gr, 0) / data.length;
  const depthRange = `${Math.min(...data.map((d) => d.depth))}m - ${Math.max(
    ...data.map((d) => d.depth)
  )}m`;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <CardTitle>{title}</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Depth: {depthRange}</Badge>
            <Badge variant="outline">Avg DT: {avgDT.toFixed(1)} μs/ft</Badge>
            <Badge variant="outline">Avg GR: {avgGR.toFixed(1)} API</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="dt"
                label={{
                  value: "Delta Time (μs/ft)",
                  position: "insideBottom",
                  offset: -5,
                }}
                className="text-muted-foreground"
              />
              <YAxis
                dataKey="depth"
                reversed={true} // Depth increases downward
                label={{
                  value: "Depth (m)",
                  angle: -90,
                  position: "insideLeft",
                }}
                className="text-muted-foreground"
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="dt"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                name="Delta Time"
              />
              <Line
                type="monotone"
                dataKey="gr"
                stroke="hsl(var(--destructive))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--destructive))", strokeWidth: 2, r: 4 }}
                name="Gamma Ray"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 text-sm text-muted-foreground">
          <p>
            <strong>Chart Guide:</strong> Y-axis shows depth (increasing
            downward), blue line represents Delta Time (DT), red line represents
            Gamma Ray (GR). Hover over data points for detailed information.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
