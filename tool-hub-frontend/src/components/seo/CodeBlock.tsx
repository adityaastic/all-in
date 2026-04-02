import React, { useState } from "react";
import { Copy, Check, Download, Code } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface CodeBlockProps {
  content: string;
  language?: "xml" | "text" | "html" | "json";
  filename?: string;
  showLineNumbers?: boolean;
  maxHeight?: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ 
  content, 
  language = "text",
  filename,
  showLineNumbers = false,
  maxHeight = "400px"
}) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = () => {
    const mimeTypes = {
      xml: "application/xml",
      text: "text/plain",
      html: "text/html",
      json: "application/json"
    };
    
    const extensions = {
      xml: "xml",
      text: "txt",
      html: "html",
      json: "json"
    };

    const blob = new Blob([content], { type: mimeTypes[language] });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || `output.${extensions[language]}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("File downloaded!");
  };

  const lines = content.split('\n');

  return (
    <div className="rounded-xl border-2 border-border overflow-hidden bg-card">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            {filename || language.toUpperCase()}
          </span>
          <span className="px-2 py-0.5 rounded text-xs bg-secondary text-muted-foreground">
            {lines.length} lines
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={copyToClipboard}
            className="h-8 px-3"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-1 text-green-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </>
            )}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={downloadFile}
            className="h-8 px-3"
          >
            <Download className="w-4 h-4 mr-1" />
            Download
          </Button>
        </div>
      </div>
      
      {/* Code content */}
      <div 
        className="overflow-auto bg-secondary/20" 
        style={{ maxHeight }}
      >
        <pre className="p-4 text-sm">
          {showLineNumbers ? (
            <table className="w-full">
              <tbody>
                {lines.map((line, i) => (
                  <tr key={i} className="hover:bg-muted/30">
                    <td className="pr-4 text-right text-muted-foreground select-none w-12">
                      {i + 1}
                    </td>
                    <td className="text-foreground whitespace-pre-wrap break-all">
                      {line}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <code className="text-foreground whitespace-pre-wrap break-all">
              {content}
            </code>
          )}
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
