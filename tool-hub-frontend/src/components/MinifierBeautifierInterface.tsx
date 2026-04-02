import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Activity, Zap } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { MacWindow } from "@/components/ui/mac-window";
import { CodeEditor } from "@/components/ui/code-editor";
export type MinifierBeautifierToolType =
  | "css-minify"
  | "minify-javascript"
  | "json-formatter"
  | "sql-formatter"
  | "javascript-beautifier"
  | "css-beautifier"
  | "unminify-html"
  | "unminify-css"
  | "unminify-javascript"
  | "xml-formatter"
  | "xml-minifier"
  | "html-strip";

interface MinifierBeautifierInterfaceProps {
  toolId: MinifierBeautifierToolType;
  toolName: string;
}

// Minify: remove comments and collapse whitespace
function minifyCss(s: string): string {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*([{}:;,>+~])\s*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function minifyJs(s: string): string {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "")
    .replace(/\s*([{}();,=<>!+\-*\/%&|^])\s*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function minifyXml(s: string): string {
  return s
    .replace(/>\s+</g, "><")
    .replace(/\s+/g, " ")
    .trim();
}

// Beautify: add indentation and newlines
function indent(level: number, space = 2): string {
  return " ".repeat(level * space);
}

function beautifyCss(s: string): string {
  let out = "";
  let level = 0;
  const trimmed = s.replace(/\s+/g, " ").trim();
  let i = 0;
  while (i < trimmed.length) {
    const c = trimmed[i];
    if (c === "{") {
      out += " {\n";
      level++;
      out += indent(level);
      i++;
    } else if (c === "}") {
      level = Math.max(0, level - 1);
      out += "\n" + indent(level) + "}\n";
      if (level > 0) out += indent(level);
      i++;
    } else if (c === ";") {
      out += ";\n" + indent(level);
      i++;
    } else {
      out += c;
      i++;
    }
  }
  return out.trim();
}

function beautifyJs(s: string): string {
  const t = s.replace(/\s+/g, " ").trim();
  let out = "";
  let level = 0;
  let i = 0;
  const addNewline = () => {
    out += "\n" + indent(level);
  };
  while (i < t.length) {
    const c = t[i];
    if (c === "{") {
      out += " {";
      level++;
      addNewline();
      i++;
    } else if (c === "}") {
      level = Math.max(0, level - 1);
      addNewline();
      out += "}";
      i++;
      if (t[i] === ";") {
        out += ";";
        i++;
      }
      addNewline();
    } else if (c === ";") {
      out += ";";
      addNewline();
      i++;
    } else if (c === ",") {
      out += ", ";
      i++;
    } else {
      out += c;
      i++;
    }
  }
  return out.trim();
}

function beautifyXml(s: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(s, "text/xml");
  const err = doc.querySelector("parsererror");
  if (err) return s;
  function formatNode(node: Node, level: number): string {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      return text ? indent(level) + text + "\n" : "";
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const el = node as Element;
    const tag = el.tagName;
    const attrs = [...el.attributes].map(a => ` ${a.name}="${a.value}"`).join("");
    const children = [...el.childNodes].filter(n => n.nodeType === Node.ELEMENT_NODE || (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()));
    if (children.length === 0) {
      return indent(level) + `<${tag}${attrs}/>\n`;
    }
    let out = indent(level) + `<${tag}${attrs}>\n`;
    for (const ch of el.childNodes) {
      if (ch.nodeType === Node.TEXT_NODE && ch.textContent?.trim()) {
        out += indent(level + 1) + ch.textContent.trim() + "\n";
      } else if (ch.nodeType === Node.ELEMENT_NODE) {
        out += formatNode(ch, level + 1);
      }
    }
    out += indent(level) + `</${tag}>\n`;
    return out;
  }
  const root = doc.documentElement;
  return '<?xml version="1.0"?>\n' + formatNode(root, 0).trim();
}

function beautifyHtml(s: string): string {
  return s
    .replace(/>\s*</g, ">\n<")
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean)
    .join("\n");
}

const SQL_KEYWORDS = new Set([
  "select", "from", "where", "and", "or", "join", "left", "right", "inner", "outer",
  "on", "group", "by", "order", "asc", "desc", "insert", "into", "values", "update",
  "set", "delete", "create", "table", "index", "view", "as", "distinct", "having",
  "limit", "offset", "case", "when", "then", "else", "end", "union", "all", "between",
  "in", "is", "null", "not", "like", "exists",
]);

function formatSql(s: string): string {
  const trimmed = s.replace(/\s+/g, " ").trim();
  const tokens = trimmed.split(/([(),;])/).map(t => t.trim()).filter(Boolean);
  let out = "";
  let indentLevel = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const lower = t.toLowerCase();
    if (t === "(") {
      out += " (\n";
      indentLevel++;
      out += indent(indentLevel, 2);
    } else if (t === ")") {
      indentLevel = Math.max(0, indentLevel - 1);
      out += "\n" + indent(indentLevel, 2) + ")";
    } else if (t === ",") {
      out += ",\n" + indent(indentLevel, 2);
    } else if (t === ";") {
      out += ";\n\n" + indent(indentLevel, 2);
    } else if (SQL_KEYWORDS.has(lower) && (out.endsWith("\n") || out.endsWith(" ") || out === "")) {
      out += (out && !out.endsWith("\n") ? " " : "") + t.toUpperCase();
    } else {
      out += (out && !out.endsWith(" ") && !out.endsWith("\n") && !"(),".includes(t) ? " " : "") + t;
    }
  }
  return out.trim();
}

function stripHtml(s: string): string {
  const doc = new DOMParser().parseFromString(s, "text/html");
  return doc.body.textContent || "";
}

const MinifierBeautifierInterface: React.FC<MinifierBeautifierInterfaceProps> = ({ toolId, toolName }) => {
  const [input, setInput] = useState("");

  const result = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return "";
    try {
      switch (toolId) {
        case "css-minify":
          return minifyCss(trimmed);
        case "minify-javascript":
          return minifyJs(trimmed);
        case "json-formatter": {
          const parsed = JSON.parse(trimmed);
          return JSON.stringify(parsed, null, 2);
        }
        case "sql-formatter":
          return formatSql(trimmed);
        case "javascript-beautifier":
        case "unminify-javascript":
          return beautifyJs(trimmed);
        case "css-beautifier":
        case "unminify-css":
          return beautifyCss(trimmed);
        case "unminify-html":
          return beautifyHtml(trimmed);
        case "xml-formatter":
          return beautifyXml(trimmed);
        case "xml-minifier":
          return minifyXml(trimmed);
        case "html-strip":
          return stripHtml(trimmed);
        default:
          return "";
      }
    } catch {
      return "";
    }
  }, [input, toolId]);

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    toast.success("Copied to clipboard");
  };

  const placeholder =
    toolId === "json-formatter" ? "Paste JSON..."
      : toolId.includes("sql") ? "Paste SQL..."
      : toolId.includes("xml") ? "Paste XML..."
      : toolId === "html-strip" ? "Paste HTML..."
      : "Paste code...";

  let lang = "javascript";
  if (toolId.includes("css")) lang = "css";
  if (toolId.includes("html") || toolId === "xml-formatter" || toolId === "xml-minifier") lang = "html";
  if (toolId.includes("json")) lang = "json";
  if (toolId.includes("sql")) lang = "sql";

  return (
    <div className="bg-card/50 border border-border/50 rounded-3xl p-6 md:p-8 backdrop-blur-xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-category-minifiers/10 blur-[120px] rounded-full pointer-events-none opacity-50" />
      
      <div className="relative max-w-6xl mx-auto z-10 space-y-8">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-category-minifiers/10 flex items-center justify-center">
            <Zap className="w-5 h-5 text-category-minifiers" />
          </div>
          {toolName}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          {/* Input pane */}
          <div className="space-y-3 relative">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
              <Activity className="w-4 h-4" />
              Source Code
            </h3>
            <MacWindow title="input.source" className="h-[500px]">
              <CodeEditor
                value={input}
                onChange={setInput}
                language={lang}
                placeholder={placeholder}
              />
            </MacWindow>
            <div className="flex justify-between items-center px-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground hover:text-destructive gap-1.5 px-2"
                onClick={() => setInput("")}
                disabled={!input}
              >
                Clear
              </Button>
              <p className="text-[11px] font-mono text-muted-foreground bg-background/50 px-2 py-1 rounded-md border border-border/50 shadow-sm">
                {input.length} chars
              </p>
            </div>
          </div>

          {/* Output pane */}
          <div className="space-y-3 relative">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Processed Code
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground hover:text-primary gap-1.5 px-2"
                onClick={handleCopy}
                disabled={!result}
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Result
              </Button>
            </div>
            <MacWindow title="output.out" className="h-[500px]">
              {result && (
                <div className="absolute bottom-4 right-4 z-20">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={handleCopy} 
                    className="h-10 w-10 bg-background/80 backdrop-blur border-border hover:bg-background hover:text-primary shadow-lg rounded-full transition-all hover:scale-105"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              )}
              <CodeEditor
                value={result}
                readOnly={true}
                language={lang}
                placeholder="Processed result will instantly appear here..."
              />
            </MacWindow>
            {result && (
              <div className="flex justify-end px-1">
                 <p className="text-[11px] font-mono text-muted-foreground bg-background/50 px-2 py-1 rounded-md border border-border/50 shadow-sm">
                  {result.length} chars
                  {input.length > 0 && result.length < input.length && (
                    <span className="text-green-500 ml-1">
                      (-{((1 - result.length / input.length) * 100).toFixed(1)}%)
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MinifierBeautifierInterface;
