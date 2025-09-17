import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import { Well } from "@/types/well";

type WellStore = {
  wells: Well[];
  selectedWell: Well | null; // ✅ added
  addWell: (fileName: string, size: number, parsedData: any[]) => void;
  removeWell: (id: string) => void;
  setSelectedWell: (id: string) => void; // ✅ added
  clearSelectedWell: () => void; // ✅ added
};

export const useWellStore = create<WellStore>()(
  persist(
    (set, get) => ({
      wells: [],
      selectedWell: null, // ✅ initial state

      addWell: (fileName, size, parsedData) => {
        const newWell = {
          id: nanoid(),
          size,
          name: fileName.replace(/\.[^/.]+$/, ""),
          depth: Math.floor(Math.random() * 5000) + 1000,
          data: parsedData,
        };

        set((state) => ({
          wells: [...state.wells, newWell],
        }));
      },

      removeWell: (idOrName) =>
        set((state) => {
          const clean = idOrName.replace(/\.[^/.]+$/, "");
          // Remove file extension if passed a filename (e.g. "file.xlsx" -> "file")

          const byId = state.wells.some((w) => w.id === idOrName);
          // Check if the argument matches a well's id (true if it's an id, false if it's a name)

          const newWells = byId
            ? state.wells.filter((w) => w.id !== idOrName)
            : state.wells.filter((w) => w.name !== clean);
          // If argument is an id -> remove by id
          // If argument is a name -> remove by name (extension stripped)

          const selected = state.selectedWell;
          // Store the current selected well

          const newSelected =
            selected &&
            ((byId && selected.id === idOrName) ||
              (!byId && selected.name === clean))
              ? null
              : selected;
          // If the removed well was the selected one -> clear selection (set to null)
          // Otherwise -> keep the same selected well

          return { wells: newWells, selectedWell: newSelected };
          // Return the updated state with wells and the updated selectedWell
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
