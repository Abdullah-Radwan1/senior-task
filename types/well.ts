// One measurement row for the well
export type WellLog = {
  dt: number; // Delta-T
  gr: number; // Gamma Ray
};

// A single uploaded well
export interface Well {
  id: string;
  name: string;
  depth: number; // overall well depth
  data: WellLog[]; // parsed rows (each row has dt + gr)
  size?: number; // optional: file size
  progress?: number; // optional: upload progress %
  status?: "uploading" | "success" | "error"; // optional: upload state
  error?: string; // optional: error message
}

// Zustand store state + actions
export interface WellStore {
  wells: Well[];
  quantityWells: number;
  increaseQuantity: () => void;
  addWell: (fileName: string, data: WellLog[]) => void;
  removeWell: (id: string) => void;
  setSelectedWell: (id: string) => void;
  clearSelectedWell: () => void;
}
