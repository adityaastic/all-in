import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Copy, ScanText, SpellCheck, FileSignature } from "lucide-react";
import { toast } from "sonner";
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';

export type LocalTextToolType = "text-summarizer" | "spell-checker" | "online-text-editor";

const toolIcons: Record<LocalTextToolType, React.ElementType> = {
  "text-summarizer": ScanText,
  "spell-checker": SpellCheck,
  "online-text-editor": FileSignature,
};

const TipTapEditor = () => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: "Start typing your document here..." }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose-base dark:prose-invert max-w-none focus:outline-none min-h-[300px] p-4 bg-card rounded-md border border-input',
      },
    },
  });

  if (!editor) return null;

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2 mb-2 p-2 bg-secondary/30 rounded-t-lg border border-b-0 border-border">
        <Button size="sm" variant={editor.isActive('bold') ? 'default' : 'outline'} onClick={() => editor.chain().focus().toggleBold().run()}>Bold</Button>
        <Button size="sm" variant={editor.isActive('italic') ? 'default' : 'outline'} onClick={() => editor.chain().focus().toggleItalic().run()}>Italic</Button>
        <Button size="sm" variant={editor.isActive('strike') ? 'default' : 'outline'} onClick={() => editor.chain().focus().toggleStrike().run()}>Strike</Button>
        <Button size="sm" variant={editor.isActive('heading', { level: 2 }) ? 'default' : 'outline'} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</Button>
        <Button size="sm" variant={editor.isActive('bulletList') ? 'default' : 'outline'} onClick={() => editor.chain().focus().toggleBulletList().run()}>Bullets</Button>
        <Button size="sm" variant="outline" onClick={() => {
          const html = editor.getHTML();
          navigator.clipboard.writeText(html);
          toast.success("Copied HTML");
        }}>Copy HTML</Button>
      </div>
      <EditorContent editor={editor} className="bg-background rounded-b-lg overflow-hidden [&>div]:min-h-[300px]" />
    </div>
  );
};

// Basic Extractive Summarizer
const summarizeText = (text: string) => {
  if (!text.trim() || text.length < 50) return text;
  
  const sentences = text.match(/[^.!?]+[.!?]+/g) || ([] as string[]);
  if (sentences.length <= 3) return text;
  
  const wordFreq: Record<string, number> = {};
  const words = text.toLowerCase().match(/\b\w+\b/g) || ([] as string[]);
  
  words.forEach(w => {
    if (w.length > 3) wordFreq[w] = (wordFreq[w] || 0) + 1;
  });

  const sentenceScores = sentences.map(sentence => {
    let score = 0;
    const sWords = sentence.toLowerCase().match(/\b\w+\b/g) || ([] as string[]);
    sWords.forEach(w => {
      if (wordFreq[w]) score += wordFreq[w];
    });
    return { sentence, score };
  });

  sentenceScores.sort((a, b) => b.score - a.score);
  
  // Return top 30% of sentences (max 5, min 2)
  const limit = Math.max(2, Math.min(5, Math.ceil(sentences.length * 0.3)));
  return sentenceScores.slice(0, limit)
    .sort((a, b) => sentences.indexOf(a.sentence) - sentences.indexOf(b.sentence))
    .map(s => s.sentence.trim())
    .join(' ');
};

const LocalTextInterface: React.FC<{ toolId: string; toolName: string }> = ({ toolId, toolName }) => {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const Icon = toolIcons[toolId as LocalTextToolType] || FileSignature;

  const handleAction = () => {
    if (toolId === "text-summarizer") {
      setResult(summarizeText(text));
      toast.success("Text summarized");
    }
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">{toolName}</h2>
          <p className="text-sm text-muted-foreground">
            {toolId === "spell-checker" ? "Your browser will highlight misspelled words" : "Use our free tool below"}
          </p>
        </div>
      </div>

      {toolId === "online-text-editor" ? (
        <TipTapEditor />
      ) : (
        <div className="space-y-4">
          <Textarea 
            placeholder={toolId === "spell-checker" ? "Start typing to see spellcheck highlighting..." : "Paste your text to summarize..."}
            value={text}
            onChange={e => setText(e.target.value)}
            className="min-h-[200px]"
            spellCheck={toolId === "spell-checker" ? true : false}
            lang="en" // Ensures browser applies english dictionary standard
          />

          {toolId === "text-summarizer" && (
            <Button onClick={handleAction}>Summarize Text</Button>
          )}

          {result && toolId === "text-summarizer" && (
            <div className="mt-6 p-4 bg-secondary/50 border border-border rounded-xl">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-foreground">Summary</h3>
                <Button variant="ghost" size="sm" onClick={() => {
                  navigator.clipboard.writeText(result);
                  toast.success("Copied to clipboard!");
                }}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-muted-foreground whitespace-pre-wrap">{result}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LocalTextInterface;
