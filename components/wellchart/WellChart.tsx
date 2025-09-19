"use client";

import dynamic from "next/dynamic";
import { useWellStore } from "@/hooks/zustand_store";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

export default function WellPlotPage() {
  const { selectedWell } = useWellStore();

  if (!selectedWell)
    return (
      <div className="flex  justify-self-center items-center h-screen text-2xl">
        Please Upload and select a well to display the chart.
      </div>
    );

  // Split the data: left panel = dt, right panel = gr
  const dtValues = selectedWell.data.map((d) => d.dt);
  const grValues = selectedWell.data.map((d) => d.gr);
  const xValues = selectedWell.data.map((_, i) => i); // index for vertical heartbeat line
  return (
    <div className="p-8   min-h-screen space-y-6 animate-slide-up-fade">
      <h1 className="text-2xl font-bold">{selectedWell.name}</h1>
      <p>{selectedWell.depth} Depth</p>
      {/* Plotly Subplots */}

      <Plot
        data={[
          // Left panel: dt
          {
            x: dtValues,
            y: xValues,
            type: "scatter",
            mode: "lines",
            line: { color: "orange", width: 2, shape: "linear" },
            name: "Delta-T",
            xaxis: "x1",
            yaxis: "y1",
          },
          // Right panel: gr
          {
            x: grValues,
            y: xValues,
            type: "scatter",
            mode: "lines",
            line: { color: "green", width: 2, shape: "linear" },
            name: "Gamma Ray",
            xaxis: "x2",
            yaxis: "y2",
          },
        ]}
        layout={{
          width: 1000,
          height: 500,
          title: { text: `Well: ${selectedWell.name} EKG View` },
          showlegend: true,
          grid: {
            rows: 1,
            columns: 2,
            pattern: "independent",
          },
        }}
      />
    </div>
  );
}
