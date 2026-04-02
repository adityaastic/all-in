import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Copy, ArrowRightLeft, ShieldCheck, Activity } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { MacWindow } from "@/components/ui/mac-window";
import { CodeEditor } from "@/components/ui/code-editor";

export type EncoderDecoderToolType =
  | "base64-encoder"
  | "url-encoder-decoder"
  | "json-decoder"
  | "html-entities-encode-decode";

interface EncodersDecodersInterfaceProps {
  toolId: EncoderDecoderToolType;
  toolName: string;
}

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "/": "&#x2F;",
  "`": "&#x60;",
  "=": "&#x3D;",
};

function decodeHtmlEntities(s: string): string {
  const doc = new DOMParser().parseFromString(s, "text/html");
  return doc.documentElement.textContent || s;
}

function encodeHtmlEntities(s: string): string {
  return s.replace(/[&<>"'`=/]/g, (c) => HTML_ENTITIES[c] ?? c);
}

const EncodersDecodersInterface: React.FC<EncodersDecodersInterfaceProps> = ({ toolId, toolName }) => {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");

  const result = useMemo(() => {
    const t = input.trim();
    if (!t) return "";

    try {
      switch (toolId) {
        case "base64-encoder":
          if (mode === "encode") {
            const bytes = new TextEncoder().encode(t);
            let binary = "";
            for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
            return btoa(binary);
          }
          try {
            const binary = atob(t);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            return new TextDecoder().decode(bytes);
          } catch {
            return "";
          }
        case "url-encoder-decoder":
          if (mode === "encode") {
            return encodeURIComponent(t);
          }
          try {
            return decodeURIComponent(t);
          } catch {
            return "";
          }
        case "json-decoder": {
          let toParse = t;
          if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
            try {
              toParse = JSON.parse(t) as string;
            } catch {
              // keep toParse as t
            }
          }
          const parsed = JSON.parse(toParse);
          return typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2);
        }
        case "html-entities-encode-decode":
          return mode === "encode" ? encodeHtmlEntities(t) : decodeHtmlEntities(t);
        default:
          return "";
      }
    } catch (e) {
      return "";
    }
  }, [input, toolId, mode]);

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    toast.success("Copied to clipboard");
  };

  const showEncodeDecodeToggle =
    toolId === "base64-encoder" || toolId === "url-encoder-decoder" || toolId === "html-entities-encode-decode";

  const inputLabel = showEncodeDecodeToggle
    ? mode === "encode"
      ? "Raw Input"
      : "Encoded Input"
    : "Input Data";
  const outputLabel = showEncodeDecodeToggle
    ? mode === "encode"
      ? "Encoded Output"
      : "Decoded Output"
    : "Processed Output";

  const inputPlaceholder =
    toolId === "base64-encoder"
      ? mode === "encode"
        ? "Enter text to encode to Base64..."
        : "Enter Base64 string to decode..."
      : toolId === "url-encoder-decoder"
        ? mode === "encode"
          ? "Enter text to URL encode..."
          : "Enter URL encoded string..."
        : toolId === "json-decoder"
          ? 'Paste JSON string to prettify/decode...'
          : mode === "encode"
            ? "Enter text to encode (e.g. <div>)..."
            : "Enter HTML entities (e.g. &lt;div&gt;)...";

  return (
    <div className="bg-card/50 border border-border/50 rounded-3xl p-6 md:p-8 backdrop-blur-xl relative overflow-hidden">
      {/* Dynamic Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-category-encoders/10 blur-[120px] rounded-full pointer-events-none opacity-50" />
      
      <div className="relative max-w-6xl mx-auto z-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-col">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-category-encoders/10 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-category-encoders" />
              </div>
              {toolName}
            </h2>
          </div>

          {showEncodeDecodeToggle && (
            <div className="flex rounded-full border border-border/50 p-1.5 bg-background/50 backdrop-blur-md shadow-sm">
              <Button
                variant={mode === "encode" ? "default" : "ghost"}
                size="sm"
                className={cn(
                  "rounded-full gap-2 px-6 font-medium transition-all duration-300", 
                  mode === "encode" ? "shadow-md bg-category-encoders hover:bg-category-encoders/90 text-white" : "hover:bg-muted"
                )}
                onClick={() => setMode("encode")}
              >
                <ArrowRightLeft className="w-4 h-4" />
                Encode
              </Button>
              <Button
                variant={mode === "decode" ? "default" : "ghost"}
                size="sm"
                className={cn(
                  "rounded-full gap-2 px-6 font-medium transition-all duration-300", 
                  mode === "decode" ? "shadow-md bg-category-encoders hover:bg-category-encoders/90 text-white" : "hover:bg-muted"
                )}
                onClick={() => setMode("decode")}
              >
                <ArrowRightLeft className="w-4 h-4 rotate-180" />
                Decode
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground ml-2 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              {inputLabel}
            </h3>
            <MacWindow title="Source.txt" className="h-[400px]">
              <CodeEditor
                value={input}
                onChange={setInput}
                language={toolId === 'json-decoder' ? 'json' : 'text'}
                placeholder={inputPlaceholder}
              />
            </MacWindow>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between mx-2">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Activity className="w-4 h-4" />
                {outputLabel}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-primary transition-colors"
                onClick={handleCopy}
                disabled={!result}
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Output
              </Button>
            </div>
            
            <MacWindow title="Result.out" className="h-[400px]">
              {result && (
                <div className="absolute bottom-4 right-4 z-20">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={handleCopy} 
                    className="h-10 w-10 bg-background/80 backdrop-blur border-border hover:bg-background hover:text-primary shadow-lg rounded-full"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              )}
              <CodeEditor
                value={result}
                readOnly={true}
                language={toolId === 'json-decoder' ? 'json' : 'text'}
                placeholder={input.trim() ? "Invalid input or unable to decode." : "Result will instantly appear here..."}
              />
            </MacWindow>
          </div>

          {/* Connectors (visual only) */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden lg:flex w-8 h-8 rounded-full border-4 border-card bg-muted items-center justify-center z-20 shadow-xl">
            <ArrowRightLeft className="w-4 h-4 text-muted-foreground opacity-50" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EncodersDecodersInterface;
