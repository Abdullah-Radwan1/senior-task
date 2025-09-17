import { Well as WellData } from "./well";

export interface UploadedFile {
  id: string;
  name: string;
  wellId: string;
  data: WellData[];
  uploadDate: Date;
}

export interface ChatMessage {
  id: string;
  type: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface FileStore {
  uploadedFileData: any[] | null;
  setUploadedFileData: (data: any[]) => void;
}
export interface UploadedFileprocess {
  name: string;
  size: number;
  status: "uploading" | "success" | "error";
  progress: number;
  data?: any[];
  error?: string;
}

type PlotData = {
  x: (number | string)[];
  y: number[];
  type: "scatter" | "bar" | "line";
  mode?: string;
  marker?: Record<string, any>;
};
