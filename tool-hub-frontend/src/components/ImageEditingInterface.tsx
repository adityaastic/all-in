import React, { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Upload, Download, RotateCw, Image as ImageIcon,
  Maximize, Crop, Minimize2, RefreshCw, Palette,
  FlipHorizontal, FlipVertical, ScanEye, Loader2, X, CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = import.meta.env.VITE_API_URL || "https://thedapachecker.com/api/v1";
const MAX_FILE_SIZE_MB = 100;

export type ImageEditingToolType =
  | "resize-image"
  | "crop-image"
  | "compress-to-size"
  | "jpg-to-webp"
  | "png-to-webp"
  | "webp-to-jpg"
  | "rotate-image"
  | "image-to-grayscale"
  | "image-border-frame";

interface ImageEditingInterfaceProps {
  toolId: ImageEditingToolType;
  toolName: string;
}

const toolConfig: Record<ImageEditingToolType, { endpoint: string; accept: string; acceptLabel: string; icon: React.ElementType; color: string }> = {
  "resize-image":       { endpoint: "/image/resize",           accept: ".jpg,.jpeg,.png,.webp",  acceptLabel: "JPG, PNG, WEBP", icon: Maximize,        color: "violet" },
  "crop-image":         { endpoint: "/image/crop",             accept: ".jpg,.jpeg,.png,.webp",  acceptLabel: "JPG, PNG, WEBP", icon: Crop,            color: "orange" },
  "compress-to-size":   { endpoint: "/image/compress-to-size", accept: ".jpg,.jpeg,.png,.webp",  acceptLabel: "JPG, PNG, WEBP", icon: Minimize2,       color: "green"  },
  "jpg-to-webp":        { endpoint: "/convert/jpg-to-webp",    accept: ".jpg,.jpeg",             acceptLabel: "JPG, JPEG",      icon: RefreshCw,       color: "blue"   },
  "png-to-webp":        { endpoint: "/convert/png-to-webp",    accept: ".png",                   acceptLabel: "PNG",            icon: RefreshCw,       color: "blue"   },
  "webp-to-jpg":        { endpoint: "/convert/webp-to-jpg",    accept: ".webp",                  acceptLabel: "WEBP",           icon: RefreshCw,       color: "blue"   },
  "rotate-image":       { endpoint: "/image/rotate",           accept: ".jpg,.jpeg,.png,.webp",  acceptLabel: "JPG, PNG, WEBP", icon: RotateCw,        color: "pink"   },
  "image-to-grayscale": { endpoint: "/image/grayscale",        accept: ".jpg,.jpeg,.png,.webp",  acceptLabel: "JPG, PNG, WEBP", icon: ScanEye,         color: "gray"   },
  "image-border-frame": { endpoint: "/image/border",           accept: ".jpg,.jpeg,.png,.webp",  acceptLabel: "JPG, PNG, WEBP", icon: Palette,         color: "yellow" },
};

const ImageEditingInterface: React.FC<ImageEditingInterfaceProps> = ({ toolId, toolName }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultSize, setResultSize] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tool-specific options
  const [width, setWidth] = useState("1280");
  const [height, setHeight] = useState("720");
  const [fitMode, setFitMode] = useState("inside");
  const [cropLeft, setCropLeft] = useState("0");
  const [cropTop, setCropTop] = useState("0");
  const [cropW, setCropW] = useState("800");
  const [cropH, setCropH] = useState("600");
  const [targetKB, setTargetKB] = useState("200");
  const [quality, setQuality] = useState("85");
  const [angle, setAngle] = useState("90");
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [borderSize, setBorderSize] = useState("20");
  const [borderColor, setBorderColor] = useState("#ffffff");

  const config = toolConfig[toolId];
  const ToolIcon = config.icon;

  const handleFile = (f: File) => {
    if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      toast.error(`File is too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }
    setFile(f);
    setResultUrl(null);
    setResultSize(null);
    const url = URL.createObjectURL(f);
    setPreview(url);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  }, []);

  const buildFormData = (): FormData => {
    const fd = new FormData();
    fd.append("file", file as File);
    switch (toolId) {
      case "resize-image":
        if (width) fd.append("width", width);
        if (height) fd.append("height", height);
        fd.append("fit", fitMode);
        break;
      case "crop-image":
        fd.append("left", cropLeft);
        fd.append("top", cropTop);
        fd.append("width", cropW);
        fd.append("height", cropH);
        break;
      case "compress-to-size":
        fd.append("targetKB", targetKB);
        break;
      case "jpg-to-webp":
      case "png-to-webp":
      case "webp-to-jpg":
        fd.append("quality", quality);
        break;
      case "rotate-image":
        fd.append("angle", angle);
        fd.append("flipH", flipH.toString());
        fd.append("flipV", flipV.toString());
        break;
      case "image-border-frame":
        fd.append("borderSize", borderSize);
        fd.append("color", borderColor);
        break;
    }
    return fd;
  };

  const handleProcess = async () => {
    if (!file) return toast.error("Please upload an image first");
    setLoading(true);
    setUploadProgress(0);
    setResultUrl(null);
    try {
      const result = await new Promise<Blob>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}${config.endpoint}`);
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
        xhr.ontimeout = () => reject(new Error("Request timed out. Try again."));
        xhr.send(buildFormData());
      });

      const url = URL.createObjectURL(result);
      setResultUrl(url);
      setResultSize(result.size);
      setUploadProgress(100);
      toast.success("Image processed successfully!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast.error(msg);
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const handleDownload = () => {
    if (!resultUrl) return;
    const ext = toolId.includes("webp") ? ".webp" : file?.name.match(/\.\w+$/)?.[0] || ".jpg";
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = `${toolId}${ext}`;
    a.click();
  };

  const handleClear = () => {
    setFile(null);
    setPreview(null);
    setResultUrl(null);
    setResultSize(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const fmtSize = (bytes: number) =>
    bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(2)} MB`;

  const renderOptions = () => {
    switch (toolId) {
      case "resize-image":
        return (
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Dimensions</p>
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[100px] space-y-1.5">
                <label className="text-xs text-muted-foreground">Width (px)</label>
                <Input value={width} onChange={e => setWidth(e.target.value)} type="number" min="1" placeholder="e.g. 1280" className="font-mono bg-background h-10" />
              </div>
              <div className="flex-1 min-w-[100px] space-y-1.5">
                <label className="text-xs text-muted-foreground">Height (px)</label>
                <Input value={height} onChange={e => setHeight(e.target.value)} type="number" min="1" placeholder="e.g. 720" className="font-mono bg-background h-10" />
              </div>
              <div className="flex-1 min-w-[120px] space-y-1.5">
                <label className="text-xs text-muted-foreground">Fit Mode</label>
                <select value={fitMode} onChange={e => setFitMode(e.target.value)} className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                  {["inside","cover","contain","fill","outside"].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </div>
        );
      case "crop-image":
        return (
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Crop Settings</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[["Left (px)", cropLeft, setCropLeft], ["Top (px)", cropTop, setCropTop], ["Width (px)", cropW, setCropW], ["Height (px)", cropH, setCropH]].map(([label, val, setter]) => (
                <div key={label as string} className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">{label as string}</label>
                  <Input value={val as string} onChange={e => (setter as (v: string) => void)(e.target.value)} type="number" min="0" className="font-mono bg-background h-10" />
                </div>
              ))}
            </div>
          </div>
        );
      case "compress-to-size":
        return (
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Target Size</p>
            <div className="flex items-end gap-4">
              <div className="w-48 space-y-1.5">
                <label className="text-xs text-muted-foreground">Target size (KB)</label>
                <Input value={targetKB} onChange={e => setTargetKB(e.target.value)} type="number" min="1" placeholder="e.g. 200" className="font-mono bg-background h-10" />
              </div>
              <p className="text-xs text-muted-foreground pb-3">The output will be compressed to fit within this size using optimal quality.</p>
            </div>
          </div>
        );
      case "jpg-to-webp":
      case "png-to-webp":
      case "webp-to-jpg":
        return (
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Quality</p>
            <div className="flex items-end gap-4">
              <div className="w-48 space-y-1.5">
                <label className="text-xs text-muted-foreground">Quality (1–100): <span className="text-foreground font-medium">{quality}%</span></label>
                <input type="range" min="1" max="100" value={quality} onChange={e => setQuality(e.target.value)}
                  className="w-full h-2 rounded-full appearance-none bg-muted accent-primary cursor-pointer" />
              </div>
            </div>
          </div>
        );
      case "rotate-image":
        return (
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Transform</p>
            <div className="flex flex-wrap items-end gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground">Rotation Angle</label>
                <div className="flex gap-2 flex-wrap">
                  {["0","90","180","270"].map(a => (
                    <Button key={a} size="sm" variant={angle === a ? "default" : "outline"} className={cn("w-14 rounded-xl font-mono", angle === a && "bg-primary")} onClick={() => setAngle(a)}>
                      {a}°
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground">Flip</label>
                <div className="flex gap-2">
                  <Button size="sm" variant={flipH ? "default" : "outline"} className={cn("gap-1.5 rounded-xl", flipH && "bg-primary")} onClick={() => setFlipH(v => !v)}>
                    <FlipHorizontal className="w-4 h-4" /> Horizontal
                  </Button>
                  <Button size="sm" variant={flipV ? "default" : "outline"} className={cn("gap-1.5 rounded-xl", flipV && "bg-primary")} onClick={() => setFlipV(v => !v)}>
                    <FlipVertical className="w-4 h-4" /> Vertical
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
      case "image-border-frame":
        return (
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Border Settings</p>
            <div className="flex flex-wrap items-end gap-6">
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground">Border Thickness (px): <span className="text-foreground font-medium">{borderSize}px</span></label>
                <input type="range" min="1" max="200" value={borderSize} onChange={e => setBorderSize(e.target.value)}
                  className="w-48 h-2 rounded-full appearance-none bg-muted accent-primary cursor-pointer block mt-2" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground">Border Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={borderColor} onChange={e => setBorderColor(e.target.value)} className="w-10 h-10 rounded-lg border border-border cursor-pointer bg-transparent p-0.5" />
                  <Input value={borderColor} onChange={e => setBorderColor(e.target.value)} className="font-mono w-28 bg-background h-10 uppercase" maxLength={7} />
                </div>
              </div>
              <div className="pb-1">
                <div className="w-16 h-16 rounded-lg border-4 border-border flex items-center justify-center shadow-md" style={{ borderColor, borderWidth: Math.min(parseInt(borderSize) / 3, 16) }}>
                  <ImageIcon className="w-6 h-6 text-muted-foreground" />
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-card/50 border border-border/50 rounded-3xl p-6 md:p-8 backdrop-blur-xl relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-0 left-1/3 w-[500px] h-[300px] bg-category-image/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/3 w-[300px] h-[200px] bg-primary/5 blur-[80px] rounded-full pointer-events-none" />

      <div className="relative z-10 space-y-8 max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-category-image/10 flex items-center justify-center shrink-0">
            <ToolIcon className="w-5 h-5 text-category-image" />
          </div>
          <h2 className="text-2xl font-bold">{toolName}</h2>
        </div>

        {/* Upload Zone */}
        <div
          className={cn(
            "relative border-2 border-dashed rounded-2xl transition-all duration-300 cursor-pointer group",
            dragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border/60 hover:border-primary/50 hover:bg-muted/30",
            file && "border-solid border-border/40"
          )}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !file && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={config.accept}
            className="hidden"
            onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
          />

          {file && preview ? (
            <div className="flex flex-col md:flex-row gap-6 p-6">
              {/* Before preview */}
              <div className="flex-1 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Original</p>
                <div className="relative rounded-xl overflow-hidden bg-muted/30 border border-border/50">
                  <img src={preview} alt="Original" className="w-full object-contain max-h-72 rounded-xl" />
                  <div className="absolute top-2 left-2 bg-background/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-mono text-muted-foreground border border-border/50">
                    {fmtSize(file.size)} · {file.name}
                  </div>
                </div>
              </div>

              {/* After preview / process */}
              <div className="flex-1 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Result</p>
                <div className="relative rounded-xl overflow-hidden bg-muted/30 border border-border/50 min-h-[200px] flex items-center justify-center max-h-72">
                  {loading ? (
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                      <Loader2 className="w-10 h-10 animate-spin text-primary" />
                      <span className="text-sm">Processing...</span>
                    </div>
                  ) : resultUrl ? (
                    <>
                      <img src={resultUrl} alt="Result" className="w-full object-contain max-h-72 rounded-xl" />
                      <div className="absolute top-2 left-2 bg-background/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-mono text-green-500 border border-green-500/30 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3" />
                        {resultSize ? fmtSize(resultSize) : "Done"}
                        {resultSize && file.size > resultSize && (
                          <span className="text-muted-foreground ml-1">(-{((1 - resultSize / file.size) * 100).toFixed(1)}%)</span>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground py-8">
                      <ImageIcon className="w-10 h-10 opacity-30" />
                      <span className="text-sm">Click Process to see result</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 gap-4 text-center px-6">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Upload className="w-9 h-9 text-primary" />
              </div>
              <div>
                <p className="text-lg font-semibold text-foreground">Drop your image here</p>
                <p className="text-sm text-muted-foreground mt-1">or click to browse · <span className="text-primary font-medium">{config.acceptLabel}</span></p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {config.acceptLabel.split(", ").map(fmt => (
                  <span key={fmt} className="px-2.5 py-1 bg-muted/50 text-muted-foreground text-xs font-mono rounded-full border border-border/50">{fmt}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Options Panel */}
        {file && (
          <div className="bg-muted/20 backdrop-blur-sm rounded-2xl border border-border/50 p-6 space-y-4">
            {renderOptions()}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleProcess}
            disabled={!file || loading}
            size="lg"
            className={cn(
              "gap-2 rounded-xl px-8 font-semibold transition-all duration-300",
              "bg-category-image hover:bg-category-image/90 text-white shadow-lg",
              "hover:shadow-category-image/25 hover:shadow-xl hover:scale-[1.02]",
              "disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            )}
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" />
              {uploadProgress > 0 && uploadProgress < 100 ? `Uploading... ${uploadProgress}%` : "Processing..."}</>
            ) : (
              <><ToolIcon className="w-5 h-5" /> Process Image</>
            )}
          </Button>
          {loading && (
            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
              <div
                className="h-1.5 bg-category-image transition-all duration-300 rounded-full"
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
              Download
              {resultSize && <span className="font-mono text-xs text-muted-foreground">({fmtSize(resultSize)})</span>}
            </Button>
          )}

          {file && (
            <Button
              onClick={handleClear}
              size="sm"
              variant="ghost"
              className="gap-1.5 text-muted-foreground hover:text-destructive ml-auto"
            >
              <X className="w-4 h-4" />
              Clear
            </Button>
          )}
        </div>

        {/* Upload another */}
        {file && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-xs text-muted-foreground hover:text-primary transition-colors underline underline-offset-4"
          >
            Upload a different image
          </button>
        )}
      </div>
    </div>
  );
};

export default ImageEditingInterface;
