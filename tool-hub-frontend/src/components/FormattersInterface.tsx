import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, ArrowRightLeft, Activity, SplitSquareHorizontal } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { MacWindow } from "@/components/ui/mac-window";
import { CodeEditor } from "@/components/ui/code-editor";

export type FormatterToolType =
  | "html-strip"
  | "html-formatter"
  | "line-break-remover"
  | "remove-accents"
  | "add-line-numbers"
  | "string-repeater"
  | "left-pad-lines"
  | "find-replace-text"
  | "delete-whitespace"
  | "wrap-words"
  | "word-sorter"
  | "number-sort";

interface FormattersInterfaceProps {
  toolId: FormatterToolType;
  toolName: string;
}

function stripHtml(s: string): string {
  const doc = new DOMParser().parseFromString(s, "text/html");
  return doc.body.textContent || "";
}

function formatHtml(s: string): string {
  return s
    .replace(/>\s*</g, ">\n<")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

function removeAccents(s: string): string {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

const FormattersInterface: React.FC<FormattersInterfaceProps> = ({ toolId, toolName }) => {
  const [input, setInput] = useState("");
  const [findStr, setFindStr] = useState("");
  const [replaceStr, setReplaceStr] = useState("");
  const [wrapWidth, setWrapWidth] = useState(80);
  const [padWidth, setPadWidth] = useState(4);
  const [padChar, setPadChar] = useState(" ");
  const [repeatCount, setRepeatCount] = useState(2);
  const [sortAsc, setSortAsc] = useState(true);
  const [lineNumberFormat, setLineNumberFormat] = useState("1. "); // "1. " or "1: " or "[1] "

  const result = useMemo(() => {
    const t = input;
    const lines = t.split(/\r?\n/);

    switch (toolId) {
      case "html-strip":
        return stripHtml(t);
      case "html-formatter":
        return formatHtml(t);
      case "line-break-remover":
        return t.replace(/\r?\n/g, " ").replace(/\s+/g, " ").trim();
      case "remove-accents":
        return removeAccents(t);
      case "add-line-numbers": {
        const fmt = (lineNumberFormat || "1. ").trim() || "1. ";
        return lines.map((line, i) => fmt.replace(/1/, String(i + 1)) + line).join("\n");
      }
      case "string-repeater": {
        const n = Math.max(0, Math.min(100, repeatCount));
        return n === 0 ? "" : Array(n).fill(t).join("\n");
      }
      case "left-pad-lines": {
        const w = Math.max(0, padWidth);
        const c = (padChar || " ").slice(0, 1);
        const pad = c.repeat(w);
        return lines.map((line) => pad + line).join("\n");
      }
      case "find-replace-text": {
        if (!findStr) return t;
        const regex = new RegExp(findStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
        return t.replace(regex, replaceStr);
      }
      case "delete-whitespace":
        return t.replace(/\s/g, "");
      case "wrap-words": {
        const width = Math.max(1, wrapWidth);
        const words = t.split(/\s+/).filter(Boolean);
        const out: string[] = [];
        let line = "";
        for (const w of words) {
          if (line.length + w.length + (line ? 1 : 0) > width) {
            if (line) out.push(line);
            line = w;
          } else {
            line = line ? line + " " + w : w;
          }
        }
        if (line) out.push(line);
        return out.join("\n");
      }
      case "word-sorter": {
        const words = t.split(/\s+/).filter(Boolean);
        return [...words].sort((a, b) => (sortAsc ? a.localeCompare(b) : b.localeCompare(a))).join("\n");
      }
      case "number-sort": {
        const nums = t
          .split(/\s+|,|\n/)
          .map((s) => parseFloat(s.trim()))
          .filter((n) => !isNaN(n));
        return [...nums]
          .sort((a, b) => (sortAsc ? a - b : b - a))
          .join("\n");
      }
      default:
        return "";
    }
  }, [
    input,
    toolId,
    findStr,
    replaceStr,
    wrapWidth,
    padWidth,
    padChar,
    repeatCount,
    sortAsc,
    lineNumberFormat,
  ]);

  const displayResult = result;

  const handleCopy = () => {
    if (!displayResult) return;
    navigator.clipboard.writeText(displayResult);
    toast.success("Copied to clipboard");
  };

  const needsOptions =
    toolId === "find-replace-text" ||
    toolId === "wrap-words" ||
    toolId === "left-pad-lines" ||
    toolId === "string-repeater" ||
    toolId === "add-line-numbers" ||
    toolId === "word-sorter" ||
    toolId === "number-sort";

  return (
    <div className="bg-card/50 border border-border/50 rounded-3xl p-6 md:p-8 backdrop-blur-xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-category-formatters/10 blur-[120px] rounded-full pointer-events-none opacity-50" />
      
      <div className="relative max-w-6xl mx-auto z-10 space-y-8">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-category-formatters/10 flex items-center justify-center">
            <SplitSquareHorizontal className="w-5 h-5 text-category-formatters" />
          </div>
          {toolName}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          {/* Input pane */}
          <div className="space-y-3 relative">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
              <Activity className="w-4 h-4" />
              Source Text
            </h3>
            <MacWindow title="input.txt" className="h-[400px]">
              <CodeEditor
                value={input}
                onChange={setInput}
                language={toolId === "html-strip" || toolId === "html-formatter" ? "html" : "text"}
                placeholder={
                  toolId === "html-strip" || toolId === "html-formatter"
                    ? "Paste HTML code here..."
                    : toolId === "number-sort"
                      ? "Enter numbers (space, comma, or newline separated)"
                      : "Enter or paste text here..."
                }
              />
            </MacWindow>
            <div className="flex justify-end px-1">
              <p className="text-[11px] font-mono text-muted-foreground bg-background/50 px-2 py-1 rounded-md border border-border/50">
                {input.length} chars · {(input.match(/\S+/g) || []).length} words
              </p>
            </div>
          </div>

          {/* Output pane */}
          <div className="space-y-3 relative">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <SplitSquareHorizontal className="w-4 h-4" />
                Formatted Output
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground hover:text-primary gap-1.5"
                onClick={handleCopy}
                disabled={!displayResult}
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </Button>
            </div>
            <MacWindow title="output.txt" className="h-[400px]">
              {displayResult && (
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
                value={displayResult}
                readOnly={true}
                language={toolId === "html-strip" || toolId === "html-formatter" ? "html" : "text"}
                placeholder="Formatted result will instantly appear here..."
              />
            </MacWindow>
            {displayResult && (
              <div className="flex justify-end px-1">
                <p className="text-[11px] font-mono text-muted-foreground bg-background/50 px-2 py-1 rounded-md border border-border/50">
                  {displayResult.length} chars · {(displayResult.match(/\S+/g) || []).length} words
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Options panel */}
        {needsOptions && (
          <div className="mt-8 pt-8 border-t border-border/50">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 mb-6">
              <ArrowRightLeft className="w-4 h-4 text-category-formatters" />
              Tool Options
            </h3>
            
            <div className="flex flex-wrap items-end gap-6 bg-muted/20 p-6 rounded-2xl border border-border/50 backdrop-blur-sm">
              {toolId === "find-replace-text" && (
                <>
                  <div className="flex-1 min-w-[200px] space-y-2">
                    <span className="text-xs font-medium text-muted-foreground pl-1">Find Target</span>
                    <Input
                      placeholder="Text to find"
                      value={findStr}
                      onChange={(e) => setFindStr(e.target.value)}
                      className="font-mono bg-background text-sm h-11 border-border/60 focus:border-category-formatters"
                    />
                  </div>
                  <div className="flex-1 min-w-[200px] space-y-2">
                    <span className="text-xs font-medium text-muted-foreground pl-1">Replace With</span>
                    <Input
                      placeholder="Replacement text"
                      value={replaceStr}
                      onChange={(e) => setReplaceStr(e.target.value)}
                      className="font-mono bg-background text-sm h-11 border-border/60 focus:border-category-formatters"
                    />
                  </div>
                </>
              )}
              
              {toolId === "wrap-words" && (
                <div className="w-40 space-y-2">
                  <span className="text-xs font-medium text-muted-foreground pl-1">Line width (chars)</span>
                  <Input
                    type="number"
                    min={1}
                    max={500}
                    value={wrapWidth}
                    onChange={(e) => setWrapWidth(parseInt(e.target.value, 10) || 80)}
                    className="font-mono bg-background text-sm h-11 border-border/60 focus:border-category-formatters"
                  />
                </div>
              )}
              
              {toolId === "left-pad-lines" && (
                <>
                  <div className="w-32 space-y-2">
                    <span className="text-xs font-medium text-muted-foreground pl-1">Pad width</span>
                    <Input
                      type="number"
                      min={0}
                      value={padWidth}
                      onChange={(e) => setPadWidth(parseInt(e.target.value, 10) || 0)}
                      className="font-mono bg-background text-sm h-11 border-border/60 focus:border-category-formatters"
                    />
                  </div>
                  <div className="w-24 space-y-2">
                    <span className="text-xs font-medium text-muted-foreground pl-1">Character</span>
                    <Input
                      maxLength={1}
                      placeholder="Space"
                      value={padChar}
                      onChange={(e) => setPadChar(e.target.value || " ")}
                      className="font-mono bg-background text-sm text-center h-11 border-border/60 focus:border-category-formatters"
                    />
                  </div>
                </>
              )}
              
              {toolId === "string-repeater" && (
                <div className="w-32 space-y-2">
                  <span className="text-xs font-medium text-muted-foreground pl-1">Repeat count</span>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={repeatCount}
                    onChange={(e) => setRepeatCount(parseInt(e.target.value, 10) || 0)}
                    className="font-mono bg-background text-sm h-11 border-border/60 focus:border-category-formatters"
                  />
                </div>
              )}
              
              {toolId === "add-line-numbers" && (
                <div className="min-w-[250px] space-y-2">
                  <span className="text-xs font-medium text-muted-foreground pl-1">Format (use '1' for digit)</span>
                  <Input
                    placeholder="1.  or  1:  or  [1] "
                    value={lineNumberFormat}
                    onChange={(e) => setLineNumberFormat(e.target.value)}
                    className="font-mono bg-background text-sm h-11 border-border/60 focus:border-category-formatters"
                  />
                </div>
              )}
              
              {(toolId === "word-sorter" || toolId === "number-sort") && (
                <div className="space-y-2">
                  <span className="text-xs font-medium text-muted-foreground pl-1">Sort Order</span>
                  <div className="flex items-center gap-2 p-1 bg-background rounded-lg border border-border/60 w-fit">
                    <Button
                      variant={sortAsc ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setSortAsc(true)}
                      className={cn("h-9", sortAsc ? "bg-category-formatters/20 hover:bg-category-formatters/30 text-category-formatters font-medium" : "")}
                    >
                      Ascending
                    </Button>
                    <Button
                      variant={!sortAsc ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setSortAsc(false)}
                      className={cn("h-9", !sortAsc ? "bg-category-formatters/20 hover:bg-category-formatters/30 text-category-formatters font-medium" : "")}
                    >
                      Descending
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FormattersInterface;
