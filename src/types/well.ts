export interface Well {
  id: string;
  name: string;
  depth: number;
  location?: string;
}

export interface WellData {
  depth: number;
  rockComposition: string;
  dt: number; // Delta Time
  gr: number; // Gamma Ray
}

export interface UploadedFile {
  id: string;
  name: string;
  wellId: string;
  data: WellData[];
  uploadDate: Date;
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}