import { create } from "zustand";

interface FileStore {
  uploadedFileData: any[] | null;
  setUploadedFileData: (data: any[]) => void;
}

export const useFileStore = create<FileStore>((set) => ({
  uploadedFileData: null,
  setUploadedFileData: (data) => set({ uploadedFileData: data }),
}));
