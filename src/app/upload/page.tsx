"use client";
import { useState, useCallback, useEffect } from "react";
import { Upload, FileText, CheckCircle, AlertCircle, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@radix-ui/react-progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { useWellStore } from "@/hooks/zustand_store";
import { formatFileSize } from "@/lib/utils";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Well } from "@/types/well";
export default function Page() {
  const [isDragOver, setIsDragOver] = useState(false);
  const { wells, addWell, removeWell } = useWellStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // When the page first mounts, turn off loading
    setIsLoading(false);
  }, []);
  const processExcelFile = useCallback(
    (file: File): Promise<Well[] | unknown> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: "array" });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet);
            resolve(jsonData);
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsArrayBuffer(file);
      });
    },
    []
  );

  const uploadFile = useCallback(
    async (file: File) => {
      const baseName = file.name.replace(/\.[^/.]+$/, "");
      // Prevent duplicates
      if (wells.find((w) => w.name === baseName)) {
        toast.error(`File "${file.name}" is already uploaded.`);
        return;
      }

      try {
        // Parse Excel into structured rows
        const rawData = await processExcelFile(file);
        if (rawData === undefined || !Array.isArray(rawData)) {
          throw new Error("Parsed data is empty or invalid.");
        }

        const parsedData = rawData.map((row) => {
          // 🔑 Find the depth column dynamically (case-insensitive)
          const depthKey = Object.keys(row).find(
            (k) => k.toLowerCase().trim() === "depth"
          );

          let depthRaw = depthKey ? row[depthKey] : null;
          if (depthRaw == null) depthRaw = "0";

          const depthCleaned =
            typeof depthRaw === "string"
              ? depthRaw.replace(/[^\d.-]/g, "").trim()
              : String(depthRaw);
          const depth = depthCleaned ? Math.round(Number(depthCleaned)) : 0;

          const dtRaw = row.DT ?? row.dt ?? 0;
          const dtCleaned =
            typeof dtRaw === "string"
              ? dtRaw.replace(/[^\d.-]/g, "").trim()
              : String(dtRaw);
          const dt = dtCleaned ? Number(dtCleaned) : 0;

          const grRaw = row.GR ?? row.gr ?? 0;
          const grCleaned =
            typeof grRaw === "string"
              ? grRaw.replace(/[^\d.-]/g, "").trim()
              : String(grRaw);
          const gr = grCleaned ? Number(grCleaned) : 0;

          return {
            depth,
            rockComposition:
              row.RockComposition || row.rockcomposition || "Unknown",
            dt,
            gr,
          };
        });

        // ✅ Get last depth value
        const lastRow = parsedData[parsedData.length - 1];
        const lastDepth = lastRow?.depth ?? 0;
        console.log("📏 Last depth value:", lastDepth);

        // You can store it in Zustand if needed
        // setDepth(lastDepth); // <- depends on your store design

        // Add parsed data to Zustand store (persisted)
        addWell(baseName, file.size, parsedData);
        toast.success(`"${file.name}" uploaded successfully!`);
      } catch (error) {
        toast.error(
          `Failed to upload "${file.name}". ${
            error instanceof Error ? error.message : ""
          }`
        );
      }
    },
    [wells, processExcelFile, addWell]
  );

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const droppedFiles = Array.from(e.dataTransfer.files);
      const excelFiles = droppedFiles.filter(
        (file) => file.name.endsWith(".xlsx") || file.name.endsWith(".xls")
      );

      if (excelFiles.length === 0) {
        toast.error("Invalid file type. Please upload .xlsx or .xls files.");
        return;
      }

      setIsLoading(true);
      try {
        await Promise.all(excelFiles.map(uploadFile));
      } finally {
        setIsLoading(false);
      }
    },
    [uploadFile]
  );

  const handleFileInput = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(e.target.files || []);
      if (selectedFiles.length === 0) {
        e.target.value = "";
        return;
      }

      setIsLoading(true);
      try {
        await Promise.all(selectedFiles.map(uploadFile));
      } finally {
        setIsLoading(false);
        e.target.value = ""; // Reset input after uploads finish
      }
    },
    [uploadFile]
  );

  const handleRemove = useCallback(
    (wellId: string) => {
      removeWell(wellId);
      toast.info("File removed.");
    },
    [removeWell]
  );

  return (
    <div className="space-y-6 mt-5 animate-slide-up-fade">
      <Card>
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
              Supports .xlsx and .xls files with depth, rock composition, DT,
              and GR data
            </p>
            <Button asChild>
              <Label className="cursor-pointer bg-primary-color text-white hover:bg-orange-700">
                Browse Files
                <Input
                  type="file"
                  className="hidden"
                  accept=".xlsx,.xls"
                  multiple
                  onChange={handleFileInput}
                />
              </Label>
            </Button>
          </div>
          {isLoading ? (
            <Image
              width={60}
              height={60}
              src={"/gears-spinner.svg"}
              alt="loading"
              className="mx-auto  "
              priority={true}
            />
          ) : wells.length > 0 ? (
            <div className="mt-6 space-y-4">
              <h4 className="font-medium">Uploaded Files</h4>
              {wells.map((file) => (
                <div key={file.name} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(file.size || 0)}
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
                        onClick={() => handleRemove(file.name)}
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
          ) : (
            <p className="mt-6 text-center text-muted-foreground">
              No files uploaded yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
