import { useState, useCallback } from "react";
import { Upload, FileText, Download, Loader2, X, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_URL || "https://thedapachecker.com";
const MAX_FILE_SIZE_MB = 100;

type ToolType = 
  | "split-pdf" | "compress-pdf" | "pdf-to-word" | "word-to-pdf" | "pdf-to-jpg" | "jpg-to-pdf"
  | "jpg-to-png" | "png-to-jpg" | "heic-to-jpg" | "webp-to-png" | "image-compressor"
  | "svg-to-png" | "svg-to-jpg" | "svg-to-pdf"
  | "remove-pdf-pages" | "pdf-to-zip" | "lock-pdf" | "unlock-pdf";

interface PdfToolInterfaceProps {
  toolId: ToolType;
  toolName: string;
  acceptedFormats: string;
  acceptLabel: string;
}

const toolEndpoints: Record<ToolType, string> = {
  // PDF tools
  "split-pdf": "/api/v1/pdf/split",
  "compress-pdf": "/api/v1/pdf/compress",
  "pdf-to-word": "/api/v1/convert/pdf-to-word",
  "word-to-pdf": "/api/v1/convert/word-to-pdf",
  "pdf-to-jpg": "/api/v1/convert/pdf-to-jpg",
  "jpg-to-pdf": "/api/v1/convert/jpg-to-pdf",
  // Image conversion tools
  "jpg-to-png": "/api/v1/convert/jpg-to-png",
  "png-to-jpg": "/api/v1/convert/png-to-jpg",
  "heic-to-jpg": "/api/v1/convert/heic-to-jpg",
  "webp-to-png": "/api/v1/convert/webp-to-png",
  "image-compressor": "/api/v1/image/compress",
  // SVG conversion tools
  "svg-to-png": "/api/v1/convert/svg-to-png",
  "svg-to-jpg": "/api/v1/convert/svg-to-jpg",
  "svg-to-pdf": "/api/v1/convert/svg-to-pdf",
  // Additional PDF tools
  "remove-pdf-pages": "/api/v1/pdf/remove-pages",
  "pdf-to-zip": "/api/v1/convert/pdf-to-zip",
  "lock-pdf": "/api/v1/pdf/lock",
  "unlock-pdf": "/api/v1/pdf/unlock",
};

const outputFileNames: Record<ToolType, string> = {
  // PDF tools
  "split-pdf": "split-pages.zip",
  "compress-pdf": "compressed.pdf",
  "pdf-to-word": "converted.docx",
  "word-to-pdf": "converted.pdf",
  "pdf-to-jpg": "converted-images.zip",
  "jpg-to-pdf": "converted.pdf",
  // Image conversion tools
  "jpg-to-png": "converted.png",
  "png-to-jpg": "converted.jpg",
  "heic-to-jpg": "converted.jpg",
  "webp-to-png": "converted.png",
  "image-compressor": "compressed-image.jpg",
  // SVG conversion tools
  "svg-to-png": "converted.png",
  "svg-to-jpg": "converted.jpg",
  "svg-to-pdf": "converted.pdf",
  // Additional PDF tools
  "remove-pdf-pages": "remaining-pages.pdf",
  "pdf-to-zip": "document.zip",
  "lock-pdf": "locked.pdf",
  "unlock-pdf": "unlocked.pdf",
};

// Tools that need extra fields
const toolsWithPassword: ToolType[] = ["lock-pdf", "unlock-pdf"];
const toolsWithPages: ToolType[] = ["remove-pdf-pages"];

const PdfToolInterface = ({ toolId, toolName, acceptedFormats, acceptLabel }: PdfToolInterfaceProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [pages, setPages] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);

  const needsPassword = toolsWithPassword.includes(toolId);
  const needsPages = toolsWithPages.includes(toolId);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      if (droppedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast.error(`File is too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`);
        return;
      }
      setFile(droppedFile);
      setIsComplete(false);
      setDownloadUrl(null);
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast.error(`File is too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`);
        return;
      }
      setFile(selectedFile);
      setIsComplete(false);
      setDownloadUrl(null);
    }
  }, []);

  const removeFile = useCallback(() => {
    setFile(null);
    setIsComplete(false);
    setDownloadUrl(null);
    setPassword("");
    setPages("");
  }, []);

  const processFile = async () => {
    if (!file) return;
    if (needsPassword && !password.trim()) {
      toast.error("Please enter a password.");
      return;
    }
    if (needsPages && !pages.trim()) {
      toast.error("Please specify which pages to remove (e.g. 1,3-5).");
      return;
    }

    setIsProcessing(true);
    setUploadProgress(0);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (needsPassword) formData.append("password", password);
      if (needsPages) formData.append("pages", pages);

      // Use XMLHttpRequest to support upload progress tracking
      const result = await new Promise<Blob>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}${toolEndpoints[toolId]}`);
        xhr.responseType = "blob";
        xhr.timeout = 5 * 60 * 1000; // 5 minute timeout for large files

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            setUploadProgress(Math.round((e.loaded / e.total) * 100));
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(xhr.response as Blob);
          } else {
            // Try reading the error blob as text
            const reader = new FileReader();
            reader.onload = () => {
              try {
                const errData = JSON.parse(reader.result as string);
                reject(new Error(errData.message || `Error ${xhr.status}: ${xhr.statusText}`));
              } catch {
                reject(new Error(`Error ${xhr.status}: ${xhr.statusText}`));
              }
            };
            reader.readAsText(xhr.response);
          }
        };

        xhr.onerror = () => reject(new Error("Network error. Please check your connection and try again."));
        xhr.ontimeout = () => reject(new Error("Request timed out. The file may be too large or the server is busy."));
        xhr.send(formData);
      });

      const url = URL.createObjectURL(result);
      setDownloadUrl(url);
      setIsComplete(true);
      setUploadProgress(100);
      toast.success("File processed successfully!");
    } catch (error) {
      console.error("Processing error:", error);
      const msg = error instanceof Error ? error.message : "Failed to process file. Please try again.";
      toast.error(msg);
    } finally {
      setIsProcessing(false);
      setUploadProgress(0);
    }
  };

  const downloadFile = () => {
    if (!downloadUrl) return;
    
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = outputFileNames[toolId];
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-8 md:p-12">
      {/* Upload Area */}
      {!file && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer
            ${isDragging 
              ? "border-primary bg-primary/5" 
              : "border-border hover:border-primary/50 hover:bg-secondary/30"
            }
          `}
        >
          <input
            type="file"
            accept={acceptedFormats}
            onChange={handleFileSelect}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Upload className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Drop your file here
            </h3>
            <p className="text-muted-foreground mb-4">
              or click to browse from your computer
            </p>
            <p className="text-sm text-muted-foreground/70">
              Accepted formats: {acceptLabel}
            </p>
          </label>
        </div>
      )}

      {/* File Selected State */}
      {file && !isComplete && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-xl border border-border">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">{file.name}</p>
              <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={removeFile}
              disabled={isProcessing}
              className="flex-shrink-0"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Extra fields */}
          {needsPassword && (
            <div className="space-y-2">
              <Label htmlFor="password-input" className="text-sm font-medium text-foreground">
                {toolId === "lock-pdf" ? "Set Password" : "Enter Password"}
              </Label>
              <Input
                id="password-input"
                type="password"
                placeholder={toolId === "lock-pdf" ? "Enter password to lock PDF" : "Enter password to unlock PDF"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isProcessing}
              />
            </div>
          )}

          {needsPages && (
            <div className="space-y-2">
              <Label htmlFor="pages-input" className="text-sm font-medium text-foreground">
                Pages to Remove
              </Label>
              <Input
                id="pages-input"
                type="text"
                placeholder="e.g. 1,3-5"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                disabled={isProcessing}
              />
              <p className="text-xs text-muted-foreground">Comma-separated page numbers or ranges (e.g. 1,3-5)</p>
            </div>
          )}

          <Button
            onClick={processFile}
            disabled={isProcessing}
            className="w-full h-14 text-lg"
            variant="hero"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {uploadProgress > 0 && uploadProgress < 100
                  ? `Uploading... ${uploadProgress}%`
                  : "Processing... Please wait"}
              </>
            ) : (
              <>
                {toolName}
              </>
            )}
          </Button>
          {isProcessing && (
            <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
              <div
                className="h-2 bg-primary transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress > 0 ? uploadProgress : 100}%`, animation: uploadProgress === 0 || uploadProgress === 100 ? 'pulse 1.5s ease-in-out infinite' : 'none' }}
              />
            </div>
          )}
        </div>
      )}

      {/* Success State */}
      {isComplete && downloadUrl && (
        <div className="space-y-6 text-center">
          <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Processing Complete!
            </h3>
            <p className="text-muted-foreground">
              Your file is ready to download
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={downloadFile} variant="hero" className="h-12 px-8">
              <Download className="w-5 h-5 mr-2" />
              Download File
            </Button>
            <Button onClick={removeFile} variant="outline" className="h-12 px-8">
              Process Another File
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PdfToolInterface;
