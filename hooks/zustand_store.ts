import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import { Well } from "@/types/well";

// Helper: get last valid depth from parsed rows
function getLastValidDepth(rows: any[]): number {
  if (!Array.isArray(rows) || rows.length === 0) return 0;

  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    let raw = row.Depth ?? row.depth ?? row["Depth(m)"] ?? row["Depth (m)"];
    if (raw == null || String(raw).trim() === "") continue;

    const cleaned =
      typeof raw === "string"
        ? raw.replace(/[^\d.-]/g, "").trim()
        : String(raw);
    const num = cleaned ? Number(cleaned) : NaN;
    if (Number.isFinite(num)) return Math.round(num);
  }

  return 0;
}

type WellStore = {
  wells: Well[];
  selectedWell: Well | null;
  addWell: (fileName: string, size: number, parsedData: any[]) => void;
  removeWell: (id: string) => void;
  setSelectedWell: (id: string) => void;
  clearSelectedWell: () => void;
};

export const useWellStore = create<WellStore>()(
  persist(
    (set, get) => ({
      wells: [],
      selectedWell: null,

      addWell: (fileName, size, parsedData) => {
        let lastDepth = 0;

        if (Array.isArray(parsedData) && parsedData.length > 0) {
          const lastRow = parsedData[parsedData.length - 1];

          // 🔑 Find the depth column key (case-insensitive)
          const depthKey = Object.keys(lastRow).find(
            (k) => k.toLowerCase().trim() === "depth"
          );

          if (depthKey) {
            const raw = lastRow[depthKey];
            if (raw != null) {
              const cleaned =
                typeof raw === "string"
                  ? raw.replace(/[^\d.-]/g, "").trim()
                  : String(raw);
              const num = cleaned ? Number(cleaned) : NaN;
              if (Number.isFinite(num)) {
                lastDepth = Math.round(num);
              }
            }
          }
        }

        const newWell = {
          id: nanoid(),
          size,
          name: fileName.replace(/\.[^/.]+$/, ""),
          depth: lastDepth, // ✅ always last depth value
          data: parsedData,
        };

        set((state) => ({
          wells: [...state.wells, newWell],
        }));
      },

      removeWell: (idOrName) =>
        set((state) => {
          const clean = idOrName.replace(/\.[^/.]+$/, "");
          const byId = state.wells.some((w) => w.id === idOrName);

          const newWells = byId
            ? state.wells.filter((w) => w.id !== idOrName)
            : state.wells.filter((w) => w.name !== clean);

          const selected = state.selectedWell;
          const newSelected =
            selected &&
            ((byId && selected.id === idOrName) ||
              (!byId && selected.name === clean))
              ? null
              : selected;

          return { wells: newWells, selectedWell: newSelected };
        }),

      setSelectedWell: (id) => {
        const well = get().wells.find((w) => w.id === id) || null;
        set({ selectedWell: well });
      },

      clearSelectedWell: () => set({ selectedWell: null }),
    }),
    {
      name: "well-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
