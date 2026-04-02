import React, { useState, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Minus, Plus, ChevronRight, ChevronDown, AlertCircle, Activity, LayoutTemplate } from "lucide-react";
import { cn } from "@/lib/utils";
import { MacWindow } from "@/components/ui/mac-window";
import { CodeEditor } from "@/components/ui/code-editor";
import { toast } from "sonner";

export type CodeViewerEditorToolType =
  | "json-viewer"
  | "json-editor"
  | "html-code-editor"
  | "xml-tree-viewer"
  | "xpath-tester";

interface CodeViewersEditorsInterfaceProps {
  toolId: CodeViewerEditorToolType;
  toolName: string;
}

const editorClass =
  "w-full min-h-[320px] md:min-h-[420px] resize-y rounded-xl border border-border bg-[hsl(var(--muted)/0.4)] dark:bg-[hsl(var(--muted)/0.2)] font-mono text-sm p-4 focus:outline-none focus:ring-2 focus:ring-category-viewers/30 focus:border-category-viewers/50 transition-colors";

// Simple JSON tree node component
function JsonTree({ data, depth = 0 }: { data: unknown; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const indent = depth * 16;

  if (data === null) return <span className="text-muted-foreground">null</span>;
  if (data === true) return <span className="text-green-600 dark:text-green-400">true</span>;
  if (data === false) return <span className="text-orange-600 dark:text-orange-400">false</span>;
  if (typeof data === "number") return <span className="text-blue-600 dark:text-blue-400">{data}</span>;
  if (typeof data === "string") return <span className="text-amber-700 dark:text-amber-400">&quot;{data}&quot;</span>;

  if (Array.isArray(data)) {
    return (
      <div className="inline">
        <button type="button" onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-0.5 mr-1">
          {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        <span className="text-muted-foreground">[</span>
        {open ? (
          <>
            <div style={{ marginLeft: 16 }}>
              {data.map((item, i) => (
                <div key={i} style={{ marginLeft: indent }} className="flex gap-2">
                  <span className="text-muted-foreground select-none w-5">{i}:</span>
                  <JsonTree data={item} depth={depth + 1} />
                </div>
              ))}
            </div>
            <span className="text-muted-foreground">]</span>
          </>
        ) : (
          <span className="text-muted-foreground">…]</span>
        )}
      </div>
    );
  }

  if (typeof data === "object") {
    const entries = Object.entries(data);
    return (
      <div className="inline">
        <button type="button" onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-0.5 mr-1">
          {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        <span className="text-muted-foreground">{"{"}</span>
        {open ? (
          <>
            <div style={{ marginLeft: 16 }}>
              {entries.map(([k, v]) => (
                <div key={k} style={{ marginLeft: indent }} className="flex gap-2 flex-wrap">
                  <span className="text-purple-600 dark:text-purple-400">&quot;{k}&quot;</span>
                  <span className="text-muted-foreground">:</span>
                  <JsonTree data={v} depth={depth + 1} />
                </div>
              ))}
            </div>
            <span className="text-muted-foreground">{"}"}</span>
          </>
        ) : (
          <span className="text-muted-foreground">…{"}"}</span>
        )}
      </div>
    );
  }
  return null;
}

// XML tree node
function XmlTree({ node, depth = 0 }: { node: Node; depth?: number }) {
  const [open, setOpen] = useState(depth < 1);
  if (node.nodeType === Node.TEXT_NODE) {
    const t = node.textContent?.trim();
    return t ? <span className="text-foreground/90">{t}</span> : null;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const el = node as Element;
  const hasChildren = el.childNodes.length > 0;
  const tag = el.tagName.toLowerCase();
  const attrs = [...el.attributes].map((a) => `${a.name}=&quot;${a.value}&quot;`).join(" ");
  return (
    <div className="font-mono text-sm">
      <div className="flex items-start gap-1" style={{ marginLeft: depth * 14 }}>
        {hasChildren ? (
          <button type="button" onClick={() => setOpen((o) => !o)} className="mt-0.5 shrink-0">
            {open ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
          </button>
        ) : (
          <span className="w-4 inline-block" />
        )}
        <span>
          <span className="text-red-600 dark:text-red-400">&lt;{tag}</span>
          {attrs && <span className="text-amber-700 dark:text-amber-400"> {attrs}</span>}
          <span className="text-red-600 dark:text-red-400">{el.childNodes.length ? "&gt;" : " /&gt;"}</span>
        </span>
      </div>
      {open && hasChildren && (
        <div style={{ marginLeft: (depth + 1) * 14 }}>
          {[...el.childNodes].map((child, i) => (
            <XmlTree key={i} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
      {open && hasChildren && (
        <div style={{ marginLeft: depth * 14 }} className="flex gap-1">
          <span className="w-4 inline-block" />
          <span className="text-red-600 dark:text-red-400">&lt;/{tag}&gt;</span>
        </div>
      )}
    </div>
  );
}

const CodeViewersEditorsInterface: React.FC<CodeViewersEditorsInterfaceProps> = ({ toolId, toolName }) => {
  const [input, setInput] = useState("");
  const [xpathExpr, setXpathExpr] = useState("//*");

  // JSON: formatted string, parsed object, and error (derived)
  const { jsonFormatted, jsonParsed, jsonError } = useMemo(() => {
    if (toolId !== "json-viewer" && toolId !== "json-editor") return { jsonFormatted: "", jsonParsed: null, jsonError: null as string | null };
    const t = input.trim();
    if (!t) return { jsonFormatted: "", jsonParsed: null, jsonError: null };
    try {
      const parsed = JSON.parse(t);
      return {
        jsonFormatted: JSON.stringify(parsed, null, 2),
        jsonParsed: toolId === "json-viewer" ? parsed : null,
        jsonError: null,
      };
    } catch (e) {
      return { jsonFormatted: "", jsonParsed: null, jsonError: (e as Error).message };
    }
  }, [input, toolId]);

  // XML parsed for tree and XPath (and error derived)
  const { xmlDoc, xmlError } = useMemo(() => {
    if (toolId !== "xml-tree-viewer" && toolId !== "xpath-tester") return { xmlDoc: null as Document | null, xmlError: null as string | null };
    const t = input.trim();
    if (!t) return { xmlDoc: null, xmlError: null };
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(t, "text/xml");
      const err = doc.querySelector("parsererror");
      if (err) return { xmlDoc: null, xmlError: err.textContent || "Invalid XML" };
      return { xmlDoc: doc, xmlError: null };
    } catch (e) {
      return { xmlDoc: null, xmlError: (e as Error).message };
    }
  }, [input, toolId]);

  const xpathResults = useMemo(() => {
    if (toolId !== "xpath-tester" || !xmlDoc || !xpathExpr.trim()) return [];
    try {
      const results: string[] = [];
      const snapshot = xmlDoc.evaluate(
        xpathExpr.trim(),
        xmlDoc,
        null,
        XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
        null
      );
      for (let i = 0; i < snapshot.snapshotLength; i++) {
        const node = snapshot.snapshotItem(i);
        if (node) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            results.push((node as Element).outerHTML);
          } else {
            results.push(node.textContent || "");
          }
        }
      }
      return results;
    } catch {
      return [];
    }
  }, [toolId, xmlDoc, xpathExpr]);

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  }, []);

  const handleFormatJson = useCallback(() => {
    try {
      const parsed = JSON.parse(input.trim());
      setInput(JSON.stringify(parsed, null, 2));
    } catch {
      // Error shown via jsonError from useMemo
    }
  }, [input]);

  const handleMinifyJson = useCallback(() => {
    try {
      const parsed = JSON.parse(input.trim());
      setInput(JSON.stringify(parsed));
    } catch {
      // Error shown via jsonError from useMemo
    }
  }, [input]);

  const isHtml = toolId === "html-code-editor";
  const isXpath = toolId === "xpath-tester";

  return (
    <div className="bg-card/50 border border-border/50 rounded-3xl p-6 md:p-8 backdrop-blur-xl relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-category-viewers/10 blur-[120px] rounded-full pointer-events-none opacity-50" />
      
      <div className="relative max-w-6xl mx-auto z-10 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-category-viewers/10 flex items-center justify-center">
              <LayoutTemplate className="w-5 h-5 text-category-viewers" />
            </div>
            {toolName}
          </h2>
          
          {toolId === "json-editor" && (
            <div className="flex gap-2 bg-background/50 rounded-xl p-1.5 backdrop-blur-sm border border-border/50">
              <Button size="sm" variant="ghost" onClick={handleFormatJson} className="rounded-lg hover:bg-muted">
                <Plus className="w-4 h-4 mr-1.5" />
                Format
              </Button>
              <Button size="sm" variant="ghost" onClick={handleMinifyJson} className="rounded-lg hover:bg-muted">
                <Minus className="w-4 h-4 mr-1.5" />
                Minify
              </Button>
              {jsonFormatted && (
                <Button size="sm" variant="ghost" onClick={() => handleCopy(input)} className="rounded-lg text-primary hover:text-primary hover:bg-primary/10">
                  <Copy className="w-4 h-4 mr-1.5" />
                  Copy
                </Button>
              )}
            </div>
          )}
        </div>

        {/* JSON Viewer */}
        {toolId === "json-viewer" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
            <div className="space-y-3 relative">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
                <Activity className="w-4 h-4" />
                Raw JSON
              </h3>
              <MacWindow title="input.json" className="h-[500px]">
                <CodeEditor
                  value={input}
                  onChange={setInput}
                  language="json"
                  placeholder='{"name": "value", "items": [1, 2, 3]}'
                />
              </MacWindow>
              {jsonError && (
                <div className="absolute bottom-4 left-4 right-4 bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm flex items-start gap-2 backdrop-blur-md shadow-lg z-20 animate-in slide-in-from-bottom-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span className="break-all">{jsonError}</span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Tree View
                </h3>
                {jsonFormatted && (
                  <Button variant="ghost" size="sm" onClick={() => handleCopy(jsonFormatted)} className="h-7 text-xs text-muted-foreground hover:text-primary px-2">
                    <Copy className="w-3.5 h-3.5 mr-1.5" />
                    Copy Formatted
                  </Button>
                )}
              </div>
              <MacWindow title="Explorer" className="h-[500px]">
                <div className="h-full w-full bg-[#1d1f21] overflow-auto custom-scrollbar p-6 font-mono text-[14px] leading-relaxed">
                  {jsonParsed != null ? (
                    <JsonTree data={jsonParsed} />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-40 space-y-4">
                      <LayoutTemplate className="w-12 h-12" />
                      <span>Parse valid JSON to explore tree</span>
                    </div>
                  )}
                </div>
              </MacWindow>
            </div>
          </div>
        )}

        {/* JSON Editor */}
        {toolId === "json-editor" && (
          <div className="space-y-3 relative">
            <MacWindow title="editor.json" className="h-[600px]">
              <CodeEditor
                value={input}
                onChange={setInput}
                language="json"
                placeholder='{"key": "value"}'
              />
            </MacWindow>
            {jsonError && (
              <div className="absolute bottom-4 left-4 right-4 bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm flex items-start gap-2 backdrop-blur-md shadow-lg z-20 max-w-2xl mx-auto animate-in fade-in">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span className="break-all">{jsonError}</span>
              </div>
            )}
          </div>
        )}

        {/* HTML Code Editor / Live Viewer */}
        {isHtml && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
                <Activity className="w-4 h-4" />
                HTML Source
              </h3>
              <MacWindow title="index.html" className="h-[500px]">
                <CodeEditor
                  value={input}
                  onChange={setInput}
                  language="html"
                  placeholder="<html><body><h1>Hello</h1></body></html>"
                />
              </MacWindow>
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
                <LayoutTemplate className="w-4 h-4" />
                Live Preview
              </h3>
              <MacWindow title="Browser Preview" className="h-[500px]">
                <div className="h-full w-full bg-white relative">
                  {!input.trim() && (
                    <div className="absolute inset-0 flex items-center justify-center text-gray-400 pointer-events-none p-4 text-center">
                      Live preview appears here as you type
                    </div>
                  )}
                  <iframe
                    title="HTML preview"
                    sandbox="allow-same-origin"
                    srcDoc={input.trim() || ""}
                    className="w-full h-full border-0 absolute inset-0 z-10 bg-transparent"
                  />
                </div>
              </MacWindow>
            </div>
          </div>
        )}

        {/* XML Tree Viewer */}
        {toolId === "xml-tree-viewer" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
            <div className="space-y-3 relative">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
                <Activity className="w-4 h-4" />
                Raw XML
              </h3>
              <MacWindow title="data.xml" className="h-[500px]">
                <CodeEditor
                  value={input}
                  onChange={setInput}
                  language="xml"
                  placeholder="<root><item>text</item></root>"
                />
              </MacWindow>
              {xmlError && (
                <div className="absolute bottom-4 left-4 right-4 bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm flex items-start gap-2 backdrop-blur-md shadow-lg z-20 animate-in slide-in-from-bottom-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span className="break-all">{xmlError}</span>
                </div>
              )}
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
                <LayoutTemplate className="w-4 h-4" />
                Tree Explorer
              </h3>
              <MacWindow title="DOM Tree" className="h-[500px]">
                <div className="h-full w-full bg-[#1d1f21] overflow-auto custom-scrollbar p-6 font-mono text-[14px]">
                  {xmlDoc ? (
                    <XmlTree node={xmlDoc.documentElement} />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-40 space-y-4">
                      <LayoutTemplate className="w-12 h-12" />
                      <span>Parse valid XML to explore tree</span>
                    </div>
                  )}
                </div>
              </MacWindow>
            </div>
          </div>
        )}

        {/* XPath Tester */}
        {isXpath && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
            <div className="space-y-3 relative">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
                <Activity className="w-4 h-4" />
                Source XML
              </h3>
              <MacWindow title="document.xml" className="h-[500px]">
                <CodeEditor
                  value={input}
                  onChange={setInput}
                  language="xml"
                  placeholder="<root><a><b>1</b></a><a><b>2</b></a></root>"
                />
              </MacWindow>
              {xmlError && (
                <div className="absolute bottom-4 left-4 right-4 bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm flex items-start gap-2 backdrop-blur-md shadow-lg z-20">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span className="break-all">{xmlError}</span>
                </div>
              )}
            </div>
            <div className="flex flex-col h-full space-y-6">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
                  <LayoutTemplate className="w-4 h-4" />
                  XPath Query
                </h3>
                <Input
                  placeholder="//* or //item/text()"
                  value={xpathExpr}
                  onChange={(e) => setXpathExpr(e.target.value)}
                  className="font-mono text-base h-12 bg-background/50 border-border shadow-inner"
                />
              </div>
              <div className="flex-1 space-y-3 flex flex-col min-h-[350px]">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Results ({xpathResults.length})
                  </h3>
                </div>
                <MacWindow title="Matches" className="flex-1">
                  <div className="h-full w-full bg-[#1d1f21] overflow-auto p-4 custom-scrollbar">
                    {xpathResults.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-muted-foreground opacity-50 px-6 text-center text-sm">
                        No matches found or invalid query. Results appear instantly.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {xpathResults.map((r, i) => (
                          <div key={i} className="group relative rounded-lg border border-white/10 bg-black/20 p-4 hover:border-white/20 transition-colors">
                            <span className="absolute top-2 right-2 text-[10px] font-bold text-muted-foreground tracking-wider opacity-50">#{i + 1}</span>
                            <pre className="text-sm text-gray-300 overflow-x-auto custom-scrollbar font-mono pr-8">{r}</pre>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="absolute bottom-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity bg-white/10 hover:bg-white/20 text-white" 
                              onClick={() => handleCopy(r)}
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </MacWindow>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeViewersEditorsInterface;
