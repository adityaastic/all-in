import React, { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Upload, Download, FileText, X, GripVertical,
  Loader2, CheckCircle2, Plus, Trash2, FilePlus2, ArrowUp, ArrowDown
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = import.meta.env.VITE_API_URL || "https://thedapachecker.com/api/v1";
const MAX_FILE_SIZE_MB = 100;

interface PdfFile {
  id: string;
  file: File;
  pageCount?: number;
}

const fmtSize = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(2)} MB`;

const MergePdfInterface: React.FC = () => {
  const [pdfFiles, setPdfFiles] = useState<PdfFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultSize, setResultSize] = useState<number | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragItem = useRef<string | null>(null);

  const addFiles = (newFiles: FileList | File[]) => {
    const pdfs = Array.from(newFiles).filter(f => f.type === "application/pdf" || f.name.endsWith(".pdf"));
    if (pdfs.length === 0) {
      toast.error("Please upload PDF files only");
      return;
    }
    const oversized = pdfs.filter(f => f.size > MAX_FILE_SIZE_MB * 1024 * 1024);
    if (oversized.length > 0) {
      toast.error(`${oversized.map(f => f.name).join(", ")} exceed${oversized.length === 1 ? 's' : ''} the ${MAX_FILE_SIZE_MB} MB limit.`);
      return;
    }
    const mapped: PdfFile[] = pdfs.map(f => ({
      id: crypto.randomUUID(),
      file: f,
    }));
    setPdfFiles(prev => [...prev, ...mapped]);
    setResultUrl(null);
    setResultSize(null);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }, []);

  const removeFile = (id: string) => {
    setPdfFiles(prev => prev.filter(f => f.id !== id));
    setResultUrl(null);
  };

  const moveFile = (id: string, dir: "up" | "down") => {
    setPdfFiles(prev => {
      const idx = prev.findIndex(f => f.id === id);
      if (idx === -1) return prev;
      const next = [...prev];
      const swapIdx = dir === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return next;
    });
  };

  // Drag-to-reorder
  const handleDragStart = (id: string) => { dragItem.current = id; };
  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    setDragOverId(id);
  };
  const handleDragEnd = () => {
    if (dragItem.current && dragOverId && dragItem.current !== dragOverId) {
      setPdfFiles(prev => {
        const next = [...prev];
        const fromIdx = next.findIndex(f => f.id === dragItem.current);
        const toIdx = next.findIndex(f => f.id === dragOverId);
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return next;
      });
    }
    dragItem.current = null;
    setDragOverId(null);
  };

  const handleMerge = async () => {
    if (pdfFiles.length < 2) {
      toast.error("Add at least 2 PDF files to merge");
      return;
    }
    setLoading(true);
    setUploadProgress(0);
    setResultUrl(null);
    try {
      const fd = new FormData();
      pdfFiles.forEach(({ file }) => fd.append("files", file));

      const result = await new Promise<Blob>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}/pdf/merge`);
        xhr.responseType = "blob";
        xhr.timeout = 5 * 60 * 1000; // 5 minutes

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(xhr.response as Blob);
          } else {
            const reader = new FileReader();
            reader.onload = () => {
              try { reject(new Error((JSON.parse(reader.result as string)).message || `Error ${xhr.status}`)); }
              catch { reject(new Error(`Error ${xhr.status}: ${xhr.statusText}`)); }
            };
            reader.readAsText(xhr.response);
          }
        };
        xhr.onerror = () => reject(new Error("Network error. Please check your connection."));
        xhr.ontimeout = () => reject(new Error("Request timed out. The files may be too large."));
        xhr.send(fd);
      });

      setResultUrl(URL.createObjectURL(result));
      setResultSize(result.size);
      setUploadProgress(100);
      toast.success("PDFs merged successfully!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const handleDownload = () => {
    if (!resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = "merged.pdf";
    a.click();
  };

  const totalPages = pdfFiles.reduce((s, f) => s + (f.pageCount || 0), 0);
  const totalSize = pdfFiles.reduce((s, f) => s + f.file.size, 0);

  return (
    <div className="bg-card/50 border border-border/50 rounded-3xl p-6 md:p-8 backdrop-blur-xl relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[300px] bg-category-pdf/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative z-10 space-y-8 max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-category-pdf/10 flex items-center justify-center shrink-0">
            <FilePlus2 className="w-5 h-5 text-category-pdf" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Merge PDF</h2>
            <p className="text-sm text-muted-foreground">Combine multiple PDFs into one. Drag to reorder.</p>
          </div>
        </div>

        {/* Drop Zone */}
        <div
          className={cn(
            "border-2 border-dashed rounded-2xl transition-all duration-300 cursor-pointer group",
            dragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border/60 hover:border-primary/50 hover:bg-muted/20"
          )}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            multiple
            className="hidden"
            onChange={e => e.target.files && addFiles(e.target.files)}
          />
          <div className="flex flex-col items-center justify-center py-10 gap-3 text-center px-6">
            <div className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300",
              pdfFiles.length > 0 ? "bg-primary/5" : "bg-primary/10 group-hover:scale-110"
            )}>
              {pdfFiles.length > 0 ? <Plus className="w-7 h-7 text-primary" /> : <Upload className="w-7 h-7 text-primary" />}
            </div>
            <div>
              <p className="text-base font-semibold">
                {pdfFiles.length > 0 ? "Add more PDFs" : "Drop PDF files here"}
              </p>
              <p className="text-sm text-muted-foreground mt-0.5">
                {pdfFiles.length > 0 ? "click to browse" : "or click to browse · PDF only"}
              </p>
            </div>
          </div>
        </div>

        {/* File List */}
        {pdfFiles.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                Files to merge — <span className="text-foreground">{pdfFiles.length} PDFs</span>
                {totalSize > 0 && <span className="ml-2 font-normal">({fmtSize(totalSize)} total)</span>}
              </h3>
              <button onClick={() => { setPdfFiles([]); setResultUrl(null); }} className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1">
                <Trash2 className="w-3.5 h-3.5" /> Clear all
              </button>
            </div>

            <div className="space-y-2">
              {pdfFiles.map((pf, idx) => (
                <div
                  key={pf.id}
                  draggable
                  onDragStart={() => handleDragStart(pf.id)}
                  onDragOver={e => handleDragOver(e, pf.id)}
                  onDragEnd={handleDragEnd}
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 group bg-background/60 backdrop-blur-sm",
                    dragOverId === pf.id ? "border-primary bg-primary/5 scale-[1.01]" : "border-border/50 hover:border-border"
                  )}
                >
                  {/* Drag handle */}
                  <GripVertical className="w-4 h-4 text-muted-foreground/50 cursor-grab shrink-0 group-hover:text-muted-foreground" />

                  {/* Order number */}
                  <div className="w-7 h-7 rounded-lg bg-category-pdf/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-category-pdf">{idx + 1}</span>
                  </div>

                  {/* Icon */}
                  <div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-red-500" />
                  </div>

                  {/* File info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{pf.file.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{fmtSize(pf.file.size)}</p>
                  </div>

                  {/* Reorder buttons */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveFile(pf.id, "up")} disabled={idx === 0}>
                      <ArrowUp className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveFile(pf.id, "down")} disabled={idx === pdfFiles.length - 1}>
                      <ArrowDown className="w-3.5 h-3.5" />
                    </Button>
                  </div>

                  {/* Remove */}
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0" onClick={() => removeFile(pf.id)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Merge order hint */}
            <p className="text-xs text-muted-foreground px-1">
              💡 Drag cards or use arrows to reorder — pages will be merged in the order shown.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleMerge}
            disabled={pdfFiles.length < 2 || loading}
            size="lg"
            className={cn(
              "gap-2 rounded-xl px-8 font-semibold transition-all duration-300 text-white",
              "bg-category-pdf hover:bg-category-pdf/90 shadow-lg",
              "hover:shadow-category-pdf/25 hover:shadow-xl hover:scale-[1.02]",
              "disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            )}
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" />
              {uploadProgress > 0 && uploadProgress < 100 ? `Uploading... ${uploadProgress}%` : "Merging PDFs..."}</>
            ) : (
              <><FilePlus2 className="w-5 h-5" /> Merge {pdfFiles.length > 0 ? `${pdfFiles.length} PDFs` : "PDFs"}</>
            )}
          </Button>
          {loading && (
            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
              <div
                className="h-1.5 bg-category-pdf transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress > 0 ? uploadProgress : 100}%`, animation: uploadProgress === 0 || uploadProgress === 100 ? 'pulse 1.5s ease-in-out infinite' : 'none' }}
              />
            </div>
          )}

          {resultUrl && (
            <Button
              onClick={handleDownload}
              size="lg"
              variant="outline"
              className="gap-2 rounded-xl px-8 font-semibold border-green-500/50 text-green-500 hover:bg-green-500/10 hover:border-green-500 hover:scale-[1.02] transition-all duration-300"
            >
              <Download className="w-5 h-5" />
              Download merged.pdf
              {resultSize && <span className="font-mono text-xs text-muted-foreground">({fmtSize(resultSize)})</span>}
            </Button>
          )}
        </div>

        {/* Success info */}
        {resultUrl && resultSize && (
          <div className="flex items-center gap-3 p-4 bg-green-500/5 border border-green-500/20 rounded-xl">
            <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-green-500">Merge complete!</p>
              <p className="text-xs text-muted-foreground">
                {pdfFiles.length} PDFs combined → {fmtSize(resultSize)}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MergePdfInterface;
