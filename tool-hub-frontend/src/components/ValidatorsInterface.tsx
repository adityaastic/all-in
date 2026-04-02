import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Copy, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { MacWindow } from "@/components/ui/mac-window";
import { CodeEditor } from "@/components/ui/code-editor";
import { toast } from "sonner";

export type ValidatorToolType =
  | "mime-file-type-checker"
  | "html-validator"
  | "json-validator"
  | "xml-validator"
  | "css-validator"
  | "file-difference"
  | "javascript-validator";

interface ValidatorsInterfaceProps {
  toolId: ValidatorToolType;
  toolName: string;
}

// Common MIME types by extension
const MIME_TYPES: Record<string, string> = {
  // Images
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  bmp: "image/bmp",
  // Documents
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  // Text / Code
  html: "text/html",
  htm: "text/html",
  css: "text/css",
  js: "application/javascript",
  json: "application/json",
  xml: "application/xml",
  txt: "text/plain",
  csv: "text/csv",
  // Media
  mp3: "audio/mpeg",
  mp4: "video/mp4",
  wav: "audio/wav",
  webm: "video/webm",
  ogg: "audio/ogg",
  // Archive
  zip: "application/zip",
  rar: "application/vnd.rar",
  "7z": "application/x-7z-compressed",
  gz: "application/gzip",
  tar: "application/x-tar",
  // Other
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  eot: "application/vnd.ms-fontobject",
};

function getMimeType(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return "";
  let ext = trimmed;
  if (trimmed.includes(".")) {
    ext = trimmed.split(".").pop() || trimmed;
  }
  ext = ext.replace(/^\./, "");
  return MIME_TYPES[ext] || "application/octet-stream (unknown)";
}

function diffLines(a: string, b: string): { line: string; type: "same" | "add" | "remove" }[] {
  const linesA = a.split(/\r?\n/);
  const linesB = b.split(/\r?\n/);
  const result: { line: string; type: "same" | "add" | "remove" }[] = [];
  const len = Math.max(linesA.length, linesB.length);
  for (let i = 0; i < len; i++) {
    const la = linesA[i];
    const lb = linesB[i];
    if (la === undefined) {
      result.push({ line: lb ?? "", type: "add" });
    } else if (lb === undefined) {
      result.push({ line: la, type: "remove" });
    } else if (la === lb) {
      result.push({ line: la, type: "same" });
    } else {
      result.push({ line: la, type: "remove" });
      result.push({ line: lb, type: "add" });
    }
  }
  return result;
}

const ValidatorsInterface: React.FC<ValidatorsInterfaceProps> = ({ toolId, toolName }) => {
  const [input, setInput] = useState("");
  const [inputB, setInputB] = useState(""); // for file-difference

  const validationResult = useMemo(() => {
    const trimmed = input.trim();
    if (toolId === "file-difference") {
      const diff = diffLines(input, inputB);
      return { valid: true, message: "", diff };
    }
    if (!trimmed && toolId !== "mime-file-type-checker") {
      return { valid: false, message: "No input provided.", diff: [] };
    }

    switch (toolId) {
      case "mime-file-type-checker": {
        const mime = getMimeType(trimmed || "txt");
        return { valid: true, message: mime, diff: [] };
      }
      case "html-validator": {
        const doc = new DOMParser().parseFromString(trimmed, "text/html");
        const err = doc.querySelector("parsererror");
        if (err) {
          return { valid: false, message: err.textContent || "Invalid HTML", diff: [] };
        }
        return { valid: true, message: "Valid HTML. No errors found.", diff: [] };
      }
      case "json-validator": {
        try {
          JSON.parse(trimmed);
          return { valid: true, message: "Valid JSON.", diff: [] };
        } catch (e) {
          return { valid: false, message: (e as Error).message, diff: [] };
        }
      }
      case "xml-validator": {
        const doc = new DOMParser().parseFromString(trimmed, "text/xml");
        const err = doc.querySelector("parsererror");
        if (err) {
          return { valid: false, message: err.textContent || "Invalid XML", diff: [] };
        }
        return { valid: true, message: "Valid XML. No errors found.", diff: [] };
      }
      case "css-validator": {
        let depth = 0;
        for (let i = 0; i < trimmed.length; i++) {
          const c = trimmed[i];
          if (c === "{") depth++;
          else if (c === "}") depth--;
          if (depth < 0) {
            return { valid: false, message: "Unbalanced braces: extra '}'", diff: [] };
          }
        }
        if (depth !== 0) {
          return { valid: false, message: "Unbalanced braces: unclosed '{'", diff: [] };
        }
        return { valid: true, message: "No obvious syntax errors. (Basic check only.)", diff: [] };
      }
      case "javascript-validator": {
        try {
          new Function(trimmed);
          return { valid: true, message: "Valid JavaScript. No syntax errors.", diff: [] };
        } catch (e) {
          return { valid: false, message: (e as Error).message, diff: [] };
        }
      }
      default:
        return { valid: false, message: "", diff: [] };
    }
  }, [input, inputB, toolId]);

  const handleCopy = () => {
    const text =
      toolId === "file-difference"
        ? validationResult.diff
            .map(({ line, type }) => {
              if (type === "add") return "+ " + line;
              if (type === "remove") return "- " + line;
              return "  " + line;
            })
            .join("\n")
        : validationResult.message;
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const isFileDiff = toolId === "file-difference";
  const isMime = toolId === "mime-file-type-checker";

  return (
    <div className="bg-card/50 border border-border/50 rounded-3xl p-6 md:p-8 backdrop-blur-xl">
      <div className={cn("mx-auto space-y-8", isFileDiff ? "max-w-6xl" : "max-w-4xl")}>
        
        {isFileDiff ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
            <MacWindow title="File A" className="h-[400px]">
              <CodeEditor value={input} onChange={setInput} language="text" placeholder="Paste first text or file content..." />
            </MacWindow>
            <MacWindow title="File B" className="h-[400px]">
              <CodeEditor value={inputB} onChange={setInputB} language="text" placeholder="Paste second text or file content..." />
            </MacWindow>
          </div>
        ) : isMime ? (
          <MacWindow title="File Information" className="h-[140px]">
            <div className="p-8 h-full flex flex-col justify-center max-w-lg mx-auto w-full">
              <Input
                id="validator-input"
                placeholder="e.g. .png or document.pdf"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="font-mono text-lg bg-transparent border-b-2 border-primary/30 rounded-none focus-visible:ring-0 focus-visible:border-primary px-0 h-14"
              />
            </div>
          </MacWindow>
        ) : (
          <MacWindow title={`${toolName} Input`} className="h-[400px]">
            <CodeEditor
              value={input}
              onChange={setInput}
              language={toolId.replace("-validator", "")}
              placeholder={`Paste ${toolId.split('-')[0].toUpperCase()} to validate it...`}
            />
          </MacWindow>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Validation Result</Label>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground hover:text-primary gap-1.5 h-8 font-medium bg-background/50 hover:bg-background"
              onClick={handleCopy}
              disabled={toolId === "file-difference" ? validationResult.diff.length === 0 : !validationResult.message}
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Output
            </Button>
          </div>

          <div
            className={cn(
              "rounded-2xl border backdrop-blur-md overflow-hidden transition-all duration-500 min-h-[120px] flex flex-col justify-center",
              toolId === "file-difference"
                ? "bg-card/80 border-border/60 shadow-lg"
                : validationResult.valid
                ? "bg-green-500/5 border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.05)]"
                : "bg-red-500/5 border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.05)]"
            )}
          >
            {toolId === "file-difference" && validationResult.diff.length > 0 ? (
              <div className="font-mono text-[13px] max-h-[400px] overflow-auto custom-scrollbar bg-[#1d1f21] py-4">
                {validationResult.diff.map((item, i) => (
                  <div
                    key={i}
                    className={cn(
                      "px-6 py-1 flex whitespace-pre-wrap break-words leading-relaxed",
                      item.type === "add"
                        ? "bg-green-500/10 text-green-400"
                        : item.type === "remove"
                        ? "bg-red-500/10 text-red-400"
                        : "text-gray-400 opacity-60"
                    )}
                  >
                    <span className={cn(
                      "w-8 shrink-0 select-none mr-2 font-bold",
                      item.type === "add" ? "text-green-500" : item.type === "remove" ? "text-red-500" : "text-gray-500"
                    )}>
                      {item.type === "add" ? "+" : item.type === "remove" ? "-" : " "}
                    </span>
                    <span className="flex-1">{item.line || " "}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 md:p-8 flex items-center gap-6">
                {!isFileDiff && (
                  <div className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center shrink-0 shadow-inner",
                    validationResult.valid ? "bg-green-500/20" : "bg-red-500/20"
                  )}>
                    {validationResult.valid ? (
                      <CheckCircle className="w-7 h-7 text-green-500 dark:text-green-400" />
                    ) : (
                      <XCircle className="w-7 h-7 text-red-500 dark:text-red-400" />
                    )}
                  </div>
                )}
                <div className="flex-1">
                  {!isFileDiff && (
                    <h4 className={cn(
                      "text-xl font-bold mb-1.5",
                      validationResult.valid ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                    )}>
                      {validationResult.valid ? "Validation Passed" : "Validation Failed"}
                    </h4>
                  )}
                  <p className="text-base text-foreground/80 font-mono leading-relaxed">
                    {isFileDiff && validationResult.diff.length === 0 && !input.trim() && !inputB.trim()
                      ? "Paste both inputs to see the difference analysis."
                      : isFileDiff && validationResult.diff.length === 0
                      ? "The two inputs are exactly identical. No differences found."
                      : validationResult.message}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ValidatorsInterface;
