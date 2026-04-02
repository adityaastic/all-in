import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Wand2, Lightbulb, BookMarked, PenTool } from "lucide-react";
import { toast } from "sonner";

export type GenerativeToolType = 
  | "title-generator"
  | "thesis-generator"
  | "plot-generator";

interface FormState {
  keyword?: string;
  topic?: string;
  stance?: string;
  reasons?: string;
  genre?: string;
}

const toolIcons: Record<GenerativeToolType, React.ElementType> = {
  "title-generator": Lightbulb,
  "thesis-generator": BookMarked,
  "plot-generator": PenTool,
};

// Simple template engines
const templates = {
  "title-generator": [
    "The Ultimate Guide to {keyword}",
    "10 Surprising Facts About {keyword}",
    "How to Master {keyword} in 30 Days",
    "Why {keyword} is the Future",
    "Everything You Need To Know About {keyword}",
    "The Secret Success Behind {keyword}",
    "{keyword}: Mistakes to Avoid",
    "A Beginner's Guide to {keyword}",
  ],
  "thesis-generator": [
    "Although {topic} is often debated, {stance} because {reasons}.",
    "The impact of {topic} demonstrates that {stance}, leading to {reasons}.",
    "By examining {topic}, it becomes clear that {stance} mainly due to {reasons}."
  ],
  "plot-generator": {
    protagonist: ["A cynical detective", "A brilliant scientist", "A young orphan", "A forgotten hero", "A charismatic thief"],
    setting: ["in a dystopian megacity", "aboard a generational starship", "in a medieval fantasy kingdom", "in a quiet suburban town", "in the ruins of an ancient civilization"],
    conflict: ["must uncover a world-ending conspiracy", "discovers they have dangerous powers", "must team up with their worst enemy", "finds an artifact that rewrites history", "must survive a deadly game of survival"]
  }
};

const GenerativeToolInterface: React.FC<{ toolId: string; toolName: string }> = ({ toolId, toolName }) => {
  const [form, setForm] = useState<FormState>({});
  const [results, setResults] = useState<string[]>([]);
  const Icon = toolIcons[toolId as GenerativeToolType] || Wand2;

  const handleGenerate = () => {
    if (toolId === "title-generator" && form.keyword) {
      const g = templates["title-generator"].map(t => t.replace(/{keyword}/g, form.keyword || ""));
      setResults(g.sort(() => 0.5 - Math.random()).slice(0, 5));
    } else if (toolId === "thesis-generator" && form.topic && form.stance && form.reasons) {
      const g = templates["thesis-generator"].map(t => 
        t.replace(/{topic}/g, form.topic || "")
         .replace(/{stance}/g, form.stance || "")
         .replace(/{reasons}/g, form.reasons || "")
      );
      setResults(g);
    } else if (toolId === "plot-generator") {
      const p = templates["plot-generator"].protagonist;
      const s = templates["plot-generator"].setting;
      const c = templates["plot-generator"].conflict;
      
      const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
      
      const plots = Array.from({ length: 5 }).map(() => 
        `${getRandom(p)} ${getRandom(s)} who ${getRandom(c)}.`
      );
      setResults(plots);
    } else {
      toast.error("Please fill in all the required fields.");
      return;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">{toolName}</h2>
          <p className="text-sm text-muted-foreground">Generate ideas instantly below</p>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {toolId === "title-generator" && (
          <div>
            <Label htmlFor="keyword">Main Keyword / Topic</Label>
            <Input 
              id="keyword" 
              placeholder="e.g. Digital Marketing, Artificial Intelligence" 
              value={form.keyword || ""}
              onChange={e => setForm({...form, keyword: e.target.value})}
              className="mt-2"
            />
          </div>
        )}

        {toolId === "thesis-generator" && (
          <>
            <div>
              <Label htmlFor="topic">Main Topic or Subject</Label>
              <Input 
                id="topic" 
                placeholder="e.g. Remote Work" 
                value={form.topic || ""}
                onChange={e => setForm({...form, topic: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="stance">Your Position/Stance</Label>
              <Input 
                id="stance" 
                placeholder="e.g. it increases global productivity" 
                value={form.stance || ""}
                onChange={e => setForm({...form, stance: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="reasons">Main Reasons (comma separated)</Label>
              <Input 
                id="reasons" 
                placeholder="e.g. eliminating commutes and enabling focus" 
                value={form.reasons || ""}
                onChange={e => setForm({...form, reasons: e.target.value})}
                className="mt-1"
              />
            </div>
          </>
        )}

        {toolId === "plot-generator" && (
          <p className="text-sm text-muted-foreground">
            Click generate to get random story plot ideas spanning various genres, settings, and conflicts.
          </p>
        )}
      </div>

      <Button onClick={handleGenerate} size="lg">
        <Wand2 className="w-4 h-4 mr-2" />
        Generate
      </Button>

      {results.length > 0 && (
        <div className="mt-8 space-y-3">
          <h3 className="text-lg font-semibold text-foreground mb-4">Results</h3>
          {results.map((res, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg border border-border">
              <p className="text-foreground text-sm pr-4">{res}</p>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(res)}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GenerativeToolInterface;
