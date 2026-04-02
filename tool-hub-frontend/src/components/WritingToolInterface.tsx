import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Loader2, Copy, Info, CheckCircle, Type, RotateCcw, 
  Hash, Clock, FileText, BookOpen, AlertTriangle, Volume2, Square
} from "lucide-react";
import { toast } from "sonner";
import MorseWaveform from "./MorseWaveform";

const API_BASE_URL = "https://thedapachecker.com";

export type WritingToolType = 
  | "word-counter"
  | "text-case-converter"
  | "reverse-text"
  | "morse-code-translator"
  | "invisible-character"
  | "grammar-checker";

interface WritingToolInterfaceProps {
  toolId: WritingToolType;
  toolName: string;
}

const toolEndpoints: Record<WritingToolType, string> = {
  "word-counter": "/api/v1/tools/writing/word-counter",
  "text-case-converter": "/api/v1/tools/writing/case-converter",
  "reverse-text": "/api/v1/tools/writing/reverse-text",
  "morse-code-translator": "/api/v1/tools/writing/morse-code",
  "invisible-character": "/api/v1/tools/writing/invisible-char",
  "grammar-checker": "/api/v1/tools/nlp/grammar-check",
};

const toolIcons: Record<WritingToolType, React.ElementType> = {
  "word-counter": Hash,
  "text-case-converter": Type,
  "reverse-text": RotateCcw,
  "morse-code-translator": FileText,
  "invisible-character": BookOpen,
  "grammar-checker": CheckCircle,
};

// Case conversion modes
const caseModes = [
  { value: "upper", label: "UPPERCASE" },
  { value: "lower", label: "lowercase" },
  { value: "title", label: "Title Case" },
  { value: "sentence", label: "Sentence case" },
  { value: "toggle", label: "tOGGLE cASE" },
];

// Reverse modes
const reverseModes = [
  { value: "chars", label: "Reverse Characters" },
  { value: "words", label: "Reverse Words" },
];

// Morse code actions
const morseActions = [
  { value: "encode", label: "Text → Morse Code" },
  { value: "decode", label: "Morse Code → Text" },
];

// Invisible character types
const invisibleChars = [
  { value: "zwsp", label: "Zero-Width Space" },
  { value: "zwnj", label: "Zero-Width Non-Joiner" },
  { value: "zwj", label: "Zero-Width Joiner" },
];

// Grammar check languages
const grammarLanguages = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "de-DE", label: "German" },
  { value: "fr-FR", label: "French" },
  { value: "es-ES", label: "Spanish" },
];

const WritingToolInterface: React.FC<WritingToolInterfaceProps> = ({ toolId, toolName }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [isPlayingMorse, setIsPlayingMorse] = useState(false);
  const [currentMorseIndex, setCurrentMorseIndex] = useState(-1);
  const [currentSymbol, setCurrentSymbol] = useState<"." | "-" | null>(null);

  // Form states
  const [text, setText] = useState("");
  const [caseMode, setCaseMode] = useState("title");
  const [reverseMode, setReverseMode] = useState("words");
  const [morseAction, setMorseAction] = useState("encode");
  const [invisibleChar, setInvisibleChar] = useState("zwsp");
  const [invisibleEvery, setInvisibleEvery] = useState("2");
  const [invisibleAction, setInvisibleAction] = useState("inject");
  const [grammarLanguage, setGrammarLanguage] = useState("en-US");

  const audioContextRef = useRef<AudioContext | null>(null);
  const isStoppedRef = useRef(false);

  const Icon = toolIcons[toolId];

  // Morse code audio player
  const playMorseCode = useCallback(async (morseString: string) => {
    if (isPlayingMorse) return;
    
    setIsPlayingMorse(true);
    isStoppedRef.current = false;
    
    // Create audio context
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    const ctx = audioContextRef.current;
    
    // Timing constants (in seconds)
    const DOT_DURATION = 0.1;
    const DASH_DURATION = 0.3;
    const SYMBOL_GAP = 0.1;    // gap between dots/dashes
    const LETTER_GAP = 0.3;    // gap between letters (space in morse)
    const WORD_GAP = 0.7;      // gap between words (/)
    const FREQUENCY = 600;     // Hz - classic morse tone
    
    const playTone = (duration: number): Promise<void> => {
      return new Promise((resolve) => {
        if (isStoppedRef.current) {
          resolve();
          return;
        }
        
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        oscillator.frequency.value = FREQUENCY;
        oscillator.type = "sine";
        
        // Smooth attack and release to avoid clicks
        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.01);
        gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + duration - 0.01);
        
        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + duration);
        
        setTimeout(resolve, duration * 1000);
      });
    };
    
    const wait = (duration: number): Promise<void> => {
      return new Promise((resolve) => {
        if (isStoppedRef.current) {
          resolve();
          return;
        }
        setTimeout(resolve, duration * 1000);
      });
    };
    
    try {
      for (let i = 0; i < morseString.length; i++) {
        if (isStoppedRef.current) break;
        
        const char = morseString[i];
        setCurrentMorseIndex(i);
        
        if (char === ".") {
          setCurrentSymbol(".");
          await playTone(DOT_DURATION);
          setCurrentSymbol(null);
          await wait(SYMBOL_GAP);
        } else if (char === "-") {
          setCurrentSymbol("-");
          await playTone(DASH_DURATION);
          setCurrentSymbol(null);
          await wait(SYMBOL_GAP);
        } else if (char === " ") {
          setCurrentSymbol(null);
          await wait(LETTER_GAP);
        } else if (char === "/") {
          setCurrentSymbol(null);
          await wait(WORD_GAP);
        }
      }
    } catch (err) {
      console.error("Error playing morse code:", err);
    } finally {
      setIsPlayingMorse(false);
      setCurrentMorseIndex(-1);
      setCurrentSymbol(null);
    }
  }, [isPlayingMorse]);

  const stopMorsePlayback = useCallback(() => {
    isStoppedRef.current = true;
    setIsPlayingMorse(false);
    setCurrentMorseIndex(-1);
    setCurrentSymbol(null);
  }, []);

  const validation = useMemo(() => {
    if (!touched) return null;
    
    const minLength = toolId === "grammar-checker" ? 5 : 1;
    if (text.length < minLength) {
      return { isValid: false, message: `Enter at least ${minLength} character${minLength > 1 ? 's' : ''}` };
    }
    
    // Special validation for morse decode
    if (toolId === "morse-code-translator" && morseAction === "decode") {
      const morsePattern = /^[\.\-\s\/]+$/;
      if (!morsePattern.test(text)) {
        return { isValid: false, message: "Enter valid Morse code (dots, dashes, spaces, slashes)" };
      }
    }
    
    return { isValid: true, message: "" };
  }, [text, touched, toolId, morseAction]);

  const isFormValid = useMemo((): boolean => {
    return text.length >= (toolId === "grammar-checker" ? 5 : 1);
  }, [text, toolId]);

  const handleSubmit = async () => {
    if (!isFormValid) {
      toast.error("Please enter some text");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    let body: any = { text };

    switch (toolId) {
      case "text-case-converter":
        body.mode = caseMode;
        break;
      case "reverse-text":
        body.mode = reverseMode;
        break;
      case "morse-code-translator":
        body.action = morseAction;
        break;
      case "invisible-character":
        body.action = invisibleAction;
        body.char = invisibleChar;
        body.every = parseInt(invisibleEvery);
        break;
      case "grammar-checker":
        body.language = grammarLanguage;
        break;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${toolEndpoints[toolId]}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      if (data.success) {
        setResult(data.data);
        toast.success("Processing complete!");
      } else {
        throw new Error(data.message || "An error occurred");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const renderHint = (hint: string) => (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5">
      <Info className="w-3 h-3 flex-shrink-0" />
      {hint}
    </p>
  );

  const getInputClassName = () => {
    if (!touched || !validation) return "";
    return validation.isValid 
      ? "border-green-500/50 focus:border-green-500" 
      : "border-destructive/50 focus:border-destructive";
  };

  const renderForm = () => {
    switch (toolId) {
      case "word-counter":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="text" className="text-foreground">Your Text</Label>
              <Textarea
                id="text"
                placeholder="Paste or type your text here to count words, characters, sentences..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={() => setTouched(true)}
                className={`mt-2 min-h-[200px] ${getInputClassName()}`}
              />
              {renderHint("Get detailed statistics about your text including words, characters, and reading time")}
            </div>
          </div>
        );

      case "text-case-converter":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="text" className="text-foreground">Your Text</Label>
              <Textarea
                id="text"
                placeholder="Enter text to convert case..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={() => setTouched(true)}
                className={`mt-2 min-h-[150px] ${getInputClassName()}`}
              />
            </div>
            <div>
              <Label className="text-foreground">Conversion Mode</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mt-2">
                {caseModes.map((mode) => (
                  <button
                    key={mode.value}
                    type="button"
                    onClick={() => setCaseMode(mode.value)}
                    className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                      caseMode === mode.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
              {renderHint("Select the case style you want to apply to your text")}
            </div>
          </div>
        );

      case "reverse-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="text" className="text-foreground">Your Text</Label>
              <Textarea
                id="text"
                placeholder="Enter text to reverse..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={() => setTouched(true)}
                className={`mt-2 min-h-[150px] ${getInputClassName()}`}
              />
            </div>
            <div>
              <Label className="text-foreground">Reverse Mode</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {reverseModes.map((mode) => (
                  <button
                    key={mode.value}
                    type="button"
                    onClick={() => setReverseMode(mode.value)}
                    className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                      reverseMode === mode.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
              {renderHint("Choose to reverse individual characters or word order")}
            </div>
          </div>
        );

      case "morse-code-translator":
        return (
          <div className="space-y-4">
            <div>
              <Label className="text-foreground">Translation Direction</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {morseActions.map((action) => (
                  <button
                    key={action.value}
                    type="button"
                    onClick={() => setMorseAction(action.value)}
                    className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                      morseAction === action.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="text" className="text-foreground">
                {morseAction === "encode" ? "Text to Encode" : "Morse Code to Decode"}
              </Label>
              <Textarea
                id="text"
                placeholder={morseAction === "encode" 
                  ? "Enter text to convert to Morse code..."
                  : "Enter Morse code (e.g., ... --- ... / .... . .-.. .--.)..."
                }
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={() => setTouched(true)}
                className={`mt-2 min-h-[150px] font-mono ${getInputClassName()}`}
              />
              {renderHint(morseAction === "encode" 
                ? "Use letters and numbers, spaces separate words"
                : "Use dots (.) and dashes (-), space between letters, slash (/) between words"
              )}
              {touched && validation && !validation.isValid && (
                <p className="text-xs text-destructive mt-1">{validation.message}</p>
              )}
            </div>
          </div>
        );

      case "invisible-character":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="text" className="text-foreground">Your Text</Label>
              <Textarea
                id="text"
                placeholder="Enter text to inject invisible characters..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={() => setTouched(true)}
                className={`mt-2 min-h-[150px] ${getInputClassName()}`}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground">Invisible Character Type</Label>
                <select
                  value={invisibleChar}
                  onChange={(e) => setInvisibleChar(e.target.value)}
                  className="mt-2 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {invisibleChars.map((char) => (
                    <option key={char.value} value={char.value}>{char.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="every" className="text-foreground">Insert Every N Characters</Label>
                <Input
                  id="every"
                  type="number"
                  min="1"
                  max="10"
                  value={invisibleEvery}
                  onChange={(e) => setInvisibleEvery(e.target.value)}
                  className="mt-2"
                />
              </div>
            </div>
            {renderHint("Inject invisible Unicode characters to obfuscate text while keeping it readable")}
          </div>
        );

      case "grammar-checker":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="text" className="text-foreground">Your Text</Label>
              <Textarea
                id="text"
                placeholder="Enter text to check for grammar and spelling errors..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={() => setTouched(true)}
                className={`mt-2 min-h-[200px] ${getInputClassName()}`}
              />
              {renderHint("Paste your text to find grammar, spelling, and style issues")}
            </div>
            <div>
              <Label className="text-foreground">Language</Label>
              <select
                value={grammarLanguage}
                onChange={(e) => setGrammarLanguage(e.target.value)}
                className="mt-2 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {grammarLanguages.map((lang) => (
                  <option key={lang.value} value={lang.value}>{lang.label}</option>
                ))}
              </select>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderResult = () => {
    if (!result) return null;

    switch (toolId) {
      case "word-counter":
        return (
          <div className="mt-8 p-6 bg-card border border-border rounded-2xl">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Hash className="w-5 h-5 text-primary" />
              Text Statistics
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              <StatCard label="Words" value={result.words} icon={FileText} />
              <StatCard label="Characters" value={result.chars} icon={Type} />
              <StatCard label="Characters (no spaces)" value={result.charsNoSpaces} icon={Type} />
              <StatCard label="Sentences" value={result.sentences} icon={BookOpen} />
              <StatCard label="Paragraphs" value={result.paragraphs} icon={FileText} />
              <StatCard label="Lines" value={result.lines} icon={FileText} />
              <StatCard 
                label="Reading Time" 
                value={result.readingTimeMinutes < 1 ? "<1 min" : `${Math.ceil(result.readingTimeMinutes)} min`} 
                icon={Clock} 
              />
            </div>
          </div>
        );

      case "text-case-converter":
      case "reverse-text":
      case "invisible-character":
        return (
          <div className="mt-8 p-6 bg-card border border-border rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                Result
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(result.result)}
                className="gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy
              </Button>
            </div>
            <div className="p-4 bg-secondary/50 rounded-lg border border-border">
              <p className="text-foreground whitespace-pre-wrap font-mono text-sm break-all">
                {result.result}
              </p>
            </div>
          </div>
        );

      case "morse-code-translator":
        return (
          <div className="mt-8 p-6 bg-card border border-border rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                {morseAction === "encode" ? "Morse Code" : "Decoded Text"}
              </h3>
              <div className="flex items-center gap-2">
                {morseAction === "encode" && (
                  <Button
                    variant={isPlayingMorse ? "destructive" : "outline"}
                    size="sm"
                    onClick={() => isPlayingMorse ? stopMorsePlayback() : playMorseCode(result.result)}
                    className="gap-2"
                  >
                    {isPlayingMorse ? (
                      <>
                        <Square className="w-4 h-4" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        Play Audio
                      </>
                    )}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(result.result)}
                  className="gap-2"
                >
                  <Copy className="w-4 h-4" />
                  Copy
                </Button>
              </div>
            </div>
            {/* Visual Waveform */}
            {isPlayingMorse && (
              <MorseWaveform isPlaying={isPlayingMorse} currentSymbol={currentSymbol} />
            )}
            
            <div className="p-4 bg-secondary/50 rounded-lg border border-border">
              <p className={`text-foreground whitespace-pre-wrap break-all ${morseAction === "encode" ? "font-mono text-lg tracking-wider" : "text-base"}`}>
                {morseAction === "encode" && isPlayingMorse ? (
                  // Highlight current position during playback
                  <>
                    <span className="text-muted-foreground">{result.result.slice(0, currentMorseIndex)}</span>
                    <span className="bg-primary text-primary-foreground px-0.5 rounded">{result.result[currentMorseIndex] || ''}</span>
                    <span>{result.result.slice(currentMorseIndex + 1)}</span>
                  </>
                ) : (
                  result.result
                )}
              </p>
            </div>
            {morseAction === "encode" && (
              <div className="flex items-start gap-4 mt-3">
                <p className="text-xs text-muted-foreground flex-1">
                  <Info className="w-3 h-3 inline mr-1" />
                  Dots (.) = short signal, Dashes (-) = long signal, Space = letter separator, Slash (/) = word separator
                </p>
              </div>
            )}
          </div>
        );

      case "grammar-checker":
        return (
          <div className="mt-8 p-6 bg-card border border-border rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                {result.count === 0 ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                )}
                {result.count === 0 ? "No Issues Found" : `${result.count} Issue${result.count > 1 ? 's' : ''} Found`}
              </h3>
            </div>
            
            {result.count === 0 ? (
              <div className="p-6 bg-green-500/10 border border-green-500/30 rounded-lg text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <p className="text-foreground font-medium">Your text looks great!</p>
                <p className="text-sm text-muted-foreground mt-1">No grammar or spelling issues detected.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {result.matches?.map((match: any, index: number) => (
                  <div key={index} className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{match.shortMessage || "Issue"}</p>
                        <p className="text-sm text-muted-foreground mt-1">{match.message}</p>
                        
                        {match.replacements && match.replacements.length > 0 && (
                          <div className="mt-3">
                            <span className="text-xs text-muted-foreground">Suggestions: </span>
                            <div className="flex flex-wrap gap-2 mt-1">
                              {match.replacements.slice(0, 5).map((replacement: string, i: number) => (
                                <button
                                  key={i}
                                  onClick={() => copyToClipboard(replacement)}
                                  className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-md hover:bg-primary/20 transition-colors"
                                >
                                  {replacement}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="mt-2 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-secondary rounded">
                            Rule: {match.rule?.id}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      default:
        return null;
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
          <p className="text-sm text-muted-foreground">Enter your text below</p>
        </div>
      </div>

      {renderForm()}

      <div className="mt-6">
        <Button
          onClick={handleSubmit}
          disabled={isLoading || !isFormValid}
          className="w-full sm:w-auto"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Icon className="w-4 h-4 mr-2" />
              {toolId === "word-counter" ? "Count" :
               toolId === "text-case-converter" ? "Convert" :
               toolId === "reverse-text" ? "Reverse" :
               toolId === "morse-code-translator" ? (morseAction === "encode" ? "Encode" : "Decode") :
               toolId === "invisible-character" ? "Process" :
               "Check Grammar"}
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="mt-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
          <div>
            <p className="text-sm font-medium text-destructive">Error</p>
            <p className="text-sm text-destructive/80">{error}</p>
          </div>
        </div>
      )}

      {renderResult()}
    </div>
  );
};

// Helper component for stat cards
const StatCard: React.FC<{ label: string; value: string | number; icon: React.ElementType }> = ({ 
  label, 
  value, 
  icon: Icon 
}) => (
  <div className="p-4 bg-secondary/50 rounded-xl border border-border">
    <div className="flex items-center gap-2 text-muted-foreground mb-1">
      <Icon className="w-4 h-4" />
      <span className="text-xs">{label}</span>
    </div>
    <p className="text-2xl font-bold text-foreground">{value}</p>
  </div>
);

export default WritingToolInterface;
