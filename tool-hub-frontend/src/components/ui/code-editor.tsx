import React from 'react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markup';
import 'prismjs/themes/prism-tomorrow.css'; 
import { cn } from "@/lib/utils";

interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language?: "javascript" | "json" | "html" | "xml" | "css" | "text" | string;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
}

export function CodeEditor({ 
  value, 
  onChange, 
  language = "javascript", 
  placeholder,
  className,
  readOnly = false
}: CodeEditorProps) {

  const highlight = (code: string) => {
    try {
      if (!code) return "";
      if (language === 'text') return code; // No highlighting for plain text
      
      let grammar = Prism.languages.javascript;
      let langString = 'javascript';
      
      if (language === 'json') {
        grammar = Prism.languages.json;
        langString = 'json';
      } else if (language === 'html' || language === 'xml' || language === 'markup') {
        grammar = Prism.languages.markup;
        langString = 'markup';
      } else if (language === 'css') {
        grammar = Prism.languages.css;
        langString = 'css';
      }
      
      if (!grammar) return code;
      
      return Prism.highlight(code, grammar, langString);
    } catch (e) {
      console.warn("Prism highlight error:", e);
      return code;
    }
  };

  return (
    <div className={cn("relative font-mono text-sm h-full w-full bg-[#1d1f21] overflow-auto", className)}>
      <Editor
        value={value}
        onValueChange={onChange || (() => {})}
        highlight={highlight}
        padding={20}
        disabled={readOnly}
        placeholder={placeholder}
        className="min-h-full font-mono text-[14px] leading-relaxed text-gray-50 focus:outline-none"
        textareaClassName="focus:outline-none focus:ring-0 selection:bg-[#4d5057]"
        style={{
          fontFamily: '"Fira Code", "JetBrains Mono", Consolas, Monaco, monospace',
        }}
      />
    </div>
  );
}
