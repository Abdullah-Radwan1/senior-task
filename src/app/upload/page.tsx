"use client";
import { useState, useCallback } from "react";
import { Upload, FileText, CheckCircle, AlertCircle, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import * as XLSX from "xlsx";
import { useFileStore } from "@/hooks/zustand_store";
import { toast } from "sonner";

interface UploadedFile {
  name: string;
  size: number;
  status: "uploading" | "success" | "error";
  progress: number;
  data?: any[];
  error?: string;
}

export default function Page() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const { setUploadedFileData } = useFileStore();
  const processExcelFile = useCallback((file: File): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          console.log(data);
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          resolve(jsonData);
          setUploadedFileData(jsonData);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsArrayBuffer(file);
    });
  }, []);

  const uploadFile = useCallback(
    async (file: File) => {
      const uploadedFile: UploadedFile = {
        name: file.name,
        size: file.size,
        status: "uploading",
        progress: 0,
      };

      setFiles((prev) => [...prev, uploadedFile]);

      try {
        // Simulate upload progress
        for (let i = 0; i <= 100; i += 10) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          setFiles((prev) =>
            prev.map((f) => (f.name === file.name ? { ...f, progress: i } : f))
          );
        }

        // Process Excel file
        const data = await processExcelFile(file);

        setFiles((prev) =>
          prev.map((f) =>
            f.name === file.name
              ? { ...f, status: "success", progress: 100, data }
              : f
          )
        );

        toast("File uploaded and processed successfully!");
      } catch (error) {
        setFiles((prev) =>
          prev.map((f) =>
            f.name === file.name
              ? {
                  ...f,
                  status: "error",
                  error:
                    error instanceof Error ? error.message : "Upload failed",
                }
              : f
          )
        );

        toast("Failed to upload file. Please try again.");
      }
    },
    [processExcelFile, toast]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);

      const droppedFiles = Array.from(e.dataTransfer.files);
      const excelFiles = droppedFiles.filter(
        (file) => file.name.endsWith(".xlsx") || file.name.endsWith(".xls")
      );

      if (excelFiles.length === 0) {
        toast("Invalid file type. Please upload .xlsx or .xls files.");
        return;
      }

      excelFiles.forEach(uploadFile);
    },
    [uploadFile, toast]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(e.target.files || []);
      selectedFiles.forEach(uploadFile);
      e.target.value = ""; // Reset input
    },
    [uploadFile]
  );

  const removeFile = useCallback((fileName: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== fileName));
  }, []);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <Card className="w-full flex-1">
      <CardHeader>
        <CardTitle>Upload Well Data Files</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragOver
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50"
          }`}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
        >
          <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">
            Drop Excel files here or click to browse
          </h3>
          <p className="text-muted-foreground mb-4">
            Supports .xlsx and .xls files with depth, rock composition, DT, and
            GR data
          </p>
          <Button asChild>
            <label className="cursor-pointer">
              Browse Files
              <input
                type="file"
                className="hidden"
                accept=".xlsx,.xls"
                multiple
                onChange={handleFileInput}
              />
            </label>
          </Button>
        </div>

        {files.length > 0 && (
          <div className="mt-6 space-y-4">
            <h4 className="font-medium">Uploaded Files</h4>
            {files.map((file) => (
              <div key={file.name} className="border rounded-lg p-4">
                <div className="flex items-start flex-wrap justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {file.status === "success" && (
                      <Badge variant="default" className="bg-green-500">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Complete
                      </Badge>
                    )}
                    {file.status === "error" && (
                      <Badge variant="destructive">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Error
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(file.name)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {file.status === "uploading" && (
                  <Progress value={file.progress} className="mb-2" />
                )}

                {file.error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{file.error}</AlertDescription>
                  </Alert>
                )}

                {file.data && (
                  <div className="mt-2 p-2 bg-muted rounded text-sm">
                    <p>Parsed {file.data.length} rows of data</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
