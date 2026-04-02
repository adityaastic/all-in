import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Activity, ArrowRightLeft } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { MacWindow } from "@/components/ui/mac-window";
import { CodeEditor } from "@/components/ui/code-editor";

export type ConverterToolType =
  | "binary-to-decimal"
  | "decimal-to-binary"
  | "binary-to-hex"
  | "octal-to-decimal"
  | "case-converter"
  | "hex-to-binary"
  | "hex-to-decimal"
  | "decimal-to-hex"
  | "table-to-div-converter"
  | "number-to-words"
  | "unix-epoch-to-timestamp"
  | "remove-duplicate-lines"
  | "reverse-text-numbers"
  | "json-to-csv-converter"
  | "json-to-xml-converter"
  | "binary-to-text-converter"
  | "string-to-hex-converter"
  | "hex-to-string-converter"
  | "xml-to-json-converter"
  | "hex-to-ascii-converter"
  | "csv-to-json-converter"
  | "hex-to-octal-converter"
  | "binary-to-octal-converter"
  | "decimal-to-octal-converter"
  | "octal-to-binary-converter"
  | "octal-to-hex-converter"
  | "text-to-binary"
  | "text-to-ascii"
  | "text-to-barcode-generator"
  | "string-to-json"
  | "text-to-link-converter"
  | "unicode-converter"
  | "ascii-to-text"
  | "time-zone-converter"
  | "hex-to-rgb-converter"
  | "hex-to-pantone-converter"
  | "rgb-to-pantone-converter"
  | "cmyk-to-pantone-converter"
  | "cmyk-to-rgb-converter"
  | "less-to-css-converter"
  | "png-to-jpg-converter"
  | "seconds-to-hms-converter"
  | "ip-to-hex-converter"
  | "hex-to-cmyk-converter"
  | "decimal-to-roman-numerals"
  | "hsv-to-rgb-converter"
  | "hsl-to-rgb-converter"
  | "hex-to-hsl-converter"
  | "hex-to-hsv-converter";

interface ConverterToolInterfaceProps {
  toolId: ConverterToolType;
  toolName: string;
}

const caseModes = [
  { value: "upper", label: "UPPERCASE" },
  { value: "lower", label: "lowercase" },
  { value: "title", label: "Title Case" },
  { value: "sentence", label: "Sentence case" },
];

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function numberToWords(num: number): string {
  if (num === 0) return "zero";
  if (num < 0) return "minus " + numberToWords(-num);
  if (num < 20) return ONES[num];
  if (num < 100) return TENS[Math.floor(num / 10)] + (num % 10 ? "-" + ONES[num % 10] : "");
  if (num < 1000) return ONES[Math.floor(num / 100)] + " hundred" + (num % 100 ? " " + numberToWords(num % 100) : "");
  if (num < 1_000_000) return numberToWords(Math.floor(num / 1000)) + " thousand" + (num % 1000 ? " " + numberToWords(num % 1000) : "");
  if (num < 1_000_000_000) return numberToWords(Math.floor(num / 1_000_000)) + " million" + (num % 1_000_000 ? " " + numberToWords(num % 1_000_000) : "");
  return numberToWords(Math.floor(num / 1_000_000_000)) + " billion" + (num % 1_000_000_000 ? " " + numberToWords(num % 1_000_000_000) : "");
}

function toTitleCase(s: string): string {
  return s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());
}

function toSentenceCase(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function convertCase(text: string, mode: string): string {
  if (!text) return "";
  switch (mode) {
    case "upper": return text.toUpperCase();
    case "lower": return text.toLowerCase();
    case "title": return toTitleCase(text);
    case "sentence": return toSentenceCase(text);
    default: return text;
  }
}

function romanize(n: number): string {
  const map: [number, string][] = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
  let out = "";
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = parseInt(hex.replace(/^#/, ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0, s = max === 0 ? 0 : d / max, v = max;
  if (d) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100) };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360; s /= 100; l /= 100;
  let r = l, g = l, b = l;
  if (s) {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function hue2rgb(p: number, q: number, t: number): number {
  if (t < 0) t += 1; if (t > 1) t -= 1;
  if (t < 1/6) return p + (q - p) * 6 * t;
  if (t < 1/2) return q;
  if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
  return p;
}

function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
  h /= 360; s /= 100; v /= 100;
  const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  let r = 0, g = 0, b = 0;
  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function rgbToCmyk(r: number, g: number, b: number): { c: number; m: number; y: number; k: number } {
  let c = 1 - r/255, m = 1 - g/255, y = 1 - b/255;
  const k = Math.min(c, m, y);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  c = ((c - k) / (1 - k)) * 100; m = ((m - k) / (1 - k)) * 100; y = ((y - k) / (1 - k)) * 100;
  return { c: Math.round(c), m: Math.round(m), y: Math.round(y), k: Math.round(k * 100) };
}

function cmykToRgb(c: number, m: number, y: number, k: number): { r: number; g: number; b: number } {
  c /= 100; m /= 100; y /= 100; k /= 100;
  const r = 255 * (1 - c) * (1 - k), g = 255 * (1 - m) * (1 - k), b = 255 * (1 - y) * (1 - k);
  return { r: Math.round(r), g: Math.round(g), b: Math.round(b) };
}

// Tools that use multi-line / long text input
const TEXTAREA_TOOLS: ConverterToolType[] = [
  "case-converter", "table-to-div-converter", "remove-duplicate-lines", "reverse-text-numbers",
  "json-to-csv-converter", "json-to-xml-converter", "binary-to-text-converter", "hex-to-string-converter",
  "xml-to-json-converter", "hex-to-ascii-converter", "csv-to-json-converter", "string-to-json",
  "text-to-link-converter", "unicode-converter", "text-to-binary", "text-to-ascii", "less-to-css-converter",
];

const ConverterToolInterface: React.FC<ConverterToolInterfaceProps> = ({ toolId, toolName }) => {
  const [input, setInput] = useState("");
  const [caseMode, setCaseMode] = useState("title");

  const result = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed && toolId !== "case-converter") return "";
    if (toolId === "case-converter") return convertCase(input, caseMode);

    try {
      switch (toolId) {
        case "binary-to-decimal": {
          if (!/^[01\s]+$/.test(trimmed)) return "";
          const n = parseInt(trimmed.replace(/\s/g, ""), 2);
          return isNaN(n) ? "" : n.toString();
        }
        case "decimal-to-binary": {
          if (!/^\d+$/.test(trimmed)) return "";
          const n = BigInt(trimmed);
          if (n < 0) return "";
          return n.toString(2);
        }
        case "binary-to-hex": {
          if (!/^[01\s]+$/.test(trimmed)) return "";
          const n = BigInt("0b" + trimmed.replace(/\s/g, ""));
          return n.toString(16).toUpperCase();
        }
        case "octal-to-decimal": {
          if (!/^[0-7\s]+$/.test(trimmed)) return "";
          const n = parseInt(trimmed.replace(/\s/g, ""), 8);
          return isNaN(n) ? "" : n.toString();
        }
        case "hex-to-binary": {
          if (!/^[0-9A-Fa-f\s]+$/.test(trimmed)) return "";
          const n = BigInt("0x" + trimmed.replace(/\s/g, ""));
          return n.toString(2);
        }
        case "hex-to-decimal": {
          if (!/^[0-9A-Fa-f\s]+$/.test(trimmed)) return "";
          const n = BigInt("0x" + trimmed.replace(/\s/g, ""));
          return n.toString();
        }
        case "decimal-to-hex": {
          if (!/^\d+$/.test(trimmed)) return "";
          const n = BigInt(trimmed);
          if (n < 0) return "";
          return n.toString(16).toUpperCase();
        }
        case "table-to-div-converter": {
          const div = trimmed
            .replace(/<table[^>]*>/gi, '<div class="table">')
            .replace(/<\/table>/gi, "</div>")
            .replace(/<thead[^>]*>/gi, '<div class="thead">')
            .replace(/<\/thead>/gi, "</div>")
            .replace(/<tbody[^>]*>/gi, '<div class="tbody">')
            .replace(/<\/tbody>/gi, "</div>")
            .replace(/<tr[^>]*>/gi, '<div class="tr">')
            .replace(/<\/tr>/gi, "</div>")
            .replace(/<th[^>]*>/gi, '<div class="th">')
            .replace(/<\/th>/gi, "</div>")
            .replace(/<td[^>]*>/gi, '<div class="td">')
            .replace(/<\/td>/gi, "</div>");
          return div;
        }
        case "number-to-words": {
          const n = parseInt(trimmed.replace(/\s/g, ""), 10);
          if (isNaN(n) || n > 999999999999) return "";
          return numberToWords(n);
        }
        case "unix-epoch-to-timestamp": {
          const sec = parseInt(trimmed, 10);
          if (isNaN(sec)) return "";
          const d = new Date(sec * 1000);
          return isNaN(d.getTime()) ? "" : d.toISOString() + " (UTC) | " + d.toLocaleString();
        }
        case "remove-duplicate-lines":
          return [...new Set(trimmed.split(/\r?\n/))].join("\n");
        case "reverse-text-numbers":
          return trimmed.split("").reverse().join("");
        case "json-to-csv-converter": {
          const data = JSON.parse(trimmed);
          if (!Array.isArray(data) || data.length === 0) return "";
          const keys = Object.keys(data[0]);
          const header = keys.join(",");
          const rows = data.map((o: Record<string, unknown>) => keys.map(k => JSON.stringify(String(o[k] ?? ""))).join(","));
          return [header, ...rows].join("\n");
        }
        case "json-to-xml-converter": {
          const obj = JSON.parse(trimmed);
          function toXml(o: unknown, tag = "root"): string {
            if (o === null || o === undefined) return `<${tag}/>`;
            if (typeof o !== "object") return `<${tag}>${String(o)}</${tag}>`;
            if (Array.isArray(o)) return o.map((item, i) => toXml(item, "item")).join("");
            return Object.entries(o).map(([k, v]) => toXml(v, k)).join("");
          }
          return '<?xml version="1.0"?>\n' + toXml(obj, "root");
        }
        case "binary-to-text-converter": {
          const bin = trimmed.replace(/\s/g, "");
          if (bin.length % 8) return "";
          const bytes = bin.match(/.{1,8}/g) || [];
          return bytes.map(b => String.fromCharCode(parseInt(b, 2))).join("");
        }
        case "string-to-hex-converter":
          return [...trimmed].map(c => c.charCodeAt(0).toString(16).padStart(2, "0")).join(" ");
        case "hex-to-string-converter": {
          const hex = trimmed.replace(/\s/g, "");
          if (hex.length % 2) return "";
          const bytes = hex.match(/.{1,2}/g) || [];
          return bytes.map(b => String.fromCharCode(parseInt(b, 16))).join("");
        }
        case "xml-to-json-converter": {
          const parser = new DOMParser();
          const doc = parser.parseFromString(trimmed, "text/xml");
          const err = doc.querySelector("parsererror");
          if (err) return "";
          function nodeToJson(node: Element): unknown {
            const obj: Record<string, unknown> = {};
            const children = [...node.children];
            const text = node.childNodes.length === 1 && node.childNodes[0].nodeType === 3 ? node.textContent?.trim() : null;
            if (children.length === 0) return text ?? "";
            const keyCounts: Record<string, number> = {};
            for (const c of children) {
              const key = c.tagName;
              keyCounts[key] = (keyCounts[key] || 0) + 1;
            }
            for (const c of children) {
              const key = c.tagName;
              const val = nodeToJson(c);
              if (keyCounts[key] > 1) {
                if (!Array.isArray(obj[key])) obj[key] = [];
                (obj[key] as unknown[]).push(val);
              } else {
                obj[key] = val;
              }
            }
            return obj;
          }
          const root = doc.documentElement;
          return JSON.stringify(nodeToJson(root), null, 2);
        }
        case "hex-to-ascii-converter": {
          const hex = trimmed.replace(/\s/g, "");
          if (hex.length % 2) return "";
          return (hex.match(/.{1,2}/g) || []).map(b => String.fromCharCode(parseInt(b, 16))).join("");
        }
        case "csv-to-json-converter": {
          const lines = trimmed.split(/\r?\n/).filter(Boolean);
          if (lines.length < 2) return "[]";
          const header = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
          const out = lines.slice(1).map(line => {
            const vals = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.trim().replace(/^"|"$/g, ""));
            const obj: Record<string, string> = {};
            header.forEach((h, i) => { obj[h] = vals[i] ?? ""; });
            return obj;
          });
          return JSON.stringify(out, null, 2);
        }
        case "hex-to-octal-converter": {
          if (!/^[0-9A-Fa-f\s]+$/.test(trimmed)) return "";
          return BigInt("0x" + trimmed.replace(/\s/g, "")).toString(8);
        }
        case "binary-to-octal-converter": {
          if (!/^[01\s]+$/.test(trimmed)) return "";
          return BigInt("0b" + trimmed.replace(/\s/g, "")).toString(8);
        }
        case "decimal-to-octal-converter": {
          if (!/^\d+$/.test(trimmed)) return "";
          return BigInt(trimmed).toString(8);
        }
        case "octal-to-binary-converter": {
          if (!/^[0-7\s]+$/.test(trimmed)) return "";
          return BigInt("0o" + trimmed.replace(/\s/g, "")).toString(2);
        }
        case "octal-to-hex-converter": {
          if (!/^[0-7\s]+$/.test(trimmed)) return "";
          return BigInt("0o" + trimmed.replace(/\s/g, "")).toString(16).toUpperCase();
        }
        case "text-to-binary":
          return [...trimmed].map(c => c.charCodeAt(0).toString(2).padStart(8, "0")).join(" ");
        case "text-to-ascii":
          return [...trimmed].map(c => c.charCodeAt(0)).join(" ");
        case "text-to-barcode-generator":
          return trimmed ? `Barcode value: ${trimmed}\n(Use a barcode font or generator to render as image)` : "";
        case "string-to-json":
          try {
            const parsed = JSON.parse(trimmed);
            return JSON.stringify(parsed, null, 2);
          } catch {
            return JSON.stringify(trimmed);
          }
        case "text-to-link-converter":
          return trimmed.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1">$1</a>');
        case "unicode-converter":
          return [...trimmed].map(c => "U+" + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")).join(" ");
        case "ascii-to-text": {
          const codes = trimmed.split(/[\s,]+/).map(s => parseInt(s, 10));
          if (codes.some(c => isNaN(c) || c < 0 || c > 255)) return "";
          return codes.map(c => String.fromCharCode(c)).join("");
        }
        case "time-zone-converter": {
          const ms = /^\d+$/.test(trimmed) ? parseInt(trimmed, 10) * 1000 : new Date(trimmed).getTime();
          if (isNaN(ms)) return "";
          const utc = new Date(ms).toISOString();
          const local = new Date(ms).toLocaleString();
          const ny = new Date(ms).toLocaleString("en-US", { timeZone: "America/New_York" });
          const london = new Date(ms).toLocaleString("en-US", { timeZone: "Europe/London" });
          return `UTC: ${utc}\nLocal: ${local}\nNew York: ${ny}\nLondon: ${london}`;
        }
        case "hex-to-rgb-converter": {
          if (!/^#?[0-9A-Fa-f]{6}$/.test(trimmed.replace(/\s/g, ""))) return "";
          const { r, g, b } = hexToRgb(trimmed.replace(/\s/g, ""));
          return `rgb(${r}, ${g}, ${b})`;
        }
        case "hex-to-pantone-converter":
        case "rgb-to-pantone-converter":
        case "cmyk-to-pantone-converter":
          return trimmed ? `Pantone match for input (approximate): use Pantone color finder for exact match. Input: ${trimmed}` : "";
        case "cmyk-to-rgb-converter": {
          const cmyk = trimmed.match(/(\d+)/g);
          if (!cmyk || cmyk.length < 4) return "";
          const { r, g, b } = cmykToRgb(Number(cmyk[0]), Number(cmyk[1]), Number(cmyk[2]), Number(cmyk[3]));
          return `rgb(${r}, ${g}, ${b})`;
        }
        case "less-to-css-converter":
          return trimmed ? `/* LESS requires compilation - paste into a LESS compiler */\n${trimmed}` : "";
        case "png-to-jpg-converter":
          return "Upload a PNG file using the file input above to convert to JPG.";
        case "seconds-to-hms-converter": {
          const sec = parseInt(trimmed, 10);
          if (isNaN(sec) || sec < 0) return "";
          const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
          return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
        }
        case "ip-to-hex-converter": {
          const parts = trimmed.split(".").map(p => parseInt(p, 10));
          if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) return "";
          return parts.map(p => p.toString(16).padStart(2, "0")).join("");
        }
        case "hex-to-cmyk-converter": {
          if (!/^#?[0-9A-Fa-f]{6}$/.test(trimmed.replace(/\s/g, ""))) return "";
          const { r, g, b } = hexToRgb(trimmed.replace(/\s/g, ""));
          const { c, m, y, k } = rgbToCmyk(r, g, b);
          return `CMYK(${c}%, ${m}%, ${y}%, ${k}%)`;
        }
        case "decimal-to-roman-numerals": {
          const n = parseInt(trimmed, 10);
          if (isNaN(n) || n < 1 || n > 3999) return "";
          return romanize(n);
        }
        case "hsv-to-rgb-converter": {
          const hsv = trimmed.match(/(\d+)/g);
          if (!hsv || hsv.length < 3) return "";
          const { r, g, b } = hsvToRgb(Number(hsv[0]), Number(hsv[1]), Number(hsv[2]));
          return `rgb(${r}, ${g}, ${b})`;
        }
        case "hsl-to-rgb-converter": {
          const hsl = trimmed.match(/(\d+)/g);
          if (!hsl || hsl.length < 3) return "";
          const { r, g, b } = hslToRgb(Number(hsl[0]), Number(hsl[1]), Number(hsl[2]));
          return `rgb(${r}, ${g}, ${b})`;
        }
        case "hex-to-hsl-converter": {
          if (!/^#?[0-9A-Fa-f]{6}$/.test(trimmed.replace(/\s/g, ""))) return "";
          const { r, g, b } = hexToRgb(trimmed.replace(/\s/g, ""));
          const { h, s, l } = rgbToHsl(r, g, b);
          return `hsl(${h}, ${s}%, ${l}%)`;
        }
        case "hex-to-hsv-converter": {
          if (!/^#?[0-9A-Fa-f]{6}$/.test(trimmed.replace(/\s/g, ""))) return "";
          const { r, g, b } = hexToRgb(trimmed.replace(/\s/g, ""));
          const { h, s, v } = rgbToHsv(r, g, b);
          return `hsv(${h}, ${s}%, ${v}%)`;
        }
        default:
          return "";
      }
    } catch {
      return "";
    }
  }, [input, toolId, caseMode]);

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    toast.success("Copied to clipboard");
  };

  const isCaseConverter = toolId === "case-converter";
  const useTextarea = TEXTAREA_TOOLS.includes(toolId);

  let lang = "text";
  if (toolId.includes("json")) lang = "json";
  if (toolId.includes("html") || toolId.includes("xml")) lang = "html";
  if (toolId.includes("css")) lang = "css";

  const placeholder = toolId === "case-converter" ? "Enter text to convert case..."
    : toolId === "json-to-csv-converter" || toolId === "json-to-xml-converter" ? "Paste JSON..."
    : toolId === "xml-to-json-converter" ? "Paste XML..."
    : toolId === "csv-to-json-converter" ? "Paste CSV..."
    : toolId === "table-to-div-converter" ? "Paste HTML table..."
    : toolId.includes("binary") && !toolId.includes("text") ? "e.g. 1010"
    : toolId.includes("decimal") && !toolId.includes("roman") ? "e.g. 42"
    : toolId.includes("hex") && !toolId.includes("string") && !toolId.includes("ascii") ? "e.g. 2A or #FF0000"
    : toolId.includes("octal") ? "e.g. 17"
    : toolId === "unix-epoch-to-timestamp" ? "Unix timestamp (seconds)"
    : toolId === "number-to-words" ? "e.g. 12345"
    : toolId === "seconds-to-hms-converter" ? "Seconds e.g. 3661"
    : toolId === "ip-to-hex-converter" ? "e.g. 192.168.1.1"
    : toolId === "time-zone-converter" ? "Unix timestamp or date string"
    : toolId === "cmyk-to-rgb-converter" ? "C M Y K (e.g. 0 100 100 0)"
    : toolId === "hsv-to-rgb-converter" ? "H S V (e.g. 0 100 100)"
    : toolId === "hsl-to-rgb-converter" ? "H S L (e.g. 0 100 50)"
    : "Enter input...";

  return (
    <div className="bg-card/50 border border-border/50 rounded-3xl p-6 md:p-8 backdrop-blur-xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-category-converter/10 blur-[100px] rounded-full pointer-events-none opacity-50" />
      
      <div className="relative max-w-5xl mx-auto z-10 space-y-8">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-category-converter/10 flex items-center justify-center">
            <ArrowRightLeft className="w-5 h-5 text-category-converter" />
          </div>
          {toolName}
        </h2>

        {isCaseConverter && (
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold uppercase tracking-widest text-muted-foreground ml-1 mb-1">Target Case Format</span>
            <div className="flex flex-wrap gap-2 p-1.5 bg-background/50 rounded-2xl w-fit border border-border/50 backdrop-blur-sm">
              {caseModes.map((m) => (
                <Button
                  key={m.value}
                  variant={caseMode === m.value ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "rounded-xl px-4 transition-all duration-300",
                    caseMode === m.value ? "bg-category-converter text-white shadow-md hover:bg-category-converter/90" : "hover:bg-muted"
                  )}
                  onClick={() => setCaseMode(m.value)}
                >
                  {m.label}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          {/* Input pane */}
          <div className="space-y-3 relative">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
              <Activity className="w-4 h-4" />
              Source Payload
            </h3>
            {useTextarea ? (
              <MacWindow title="input.data" className="h-[350px]">
                <CodeEditor
                  value={input}
                  onChange={setInput}
                  language={lang}
                  placeholder={placeholder}
                />
              </MacWindow>
            ) : (
              <MacWindow title="input.val" className="h-[120px]">
                <div className="p-6 h-full flex flex-col justify-center">
                  <Input
                    id="converter-input"
                    placeholder={placeholder}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="font-mono text-lg bg-transparent border-b-2 border-primary/30 rounded-none focus-visible:ring-0 focus-visible:border-primary px-0 h-14"
                  />
                </div>
              </MacWindow>
            )}
            {useTextarea && (
              <div className="flex justify-end px-1 mt-2">
                <p className="text-[11px] font-mono text-muted-foreground bg-background/50 px-2 py-1 rounded-md border border-border/50">
                  {input.length} chars
                </p>
              </div>
            )}
          </div>

          {/* Output pane */}
          <div className="space-y-3 relative">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4" />
                Converted Result
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground hover:text-primary gap-1.5 px-2"
                onClick={handleCopy}
                disabled={!result}
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Output
              </Button>
            </div>
            
            {useTextarea ? (
              <MacWindow title="output.data" className="h-[350px]">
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
                  language={lang}
                  placeholder={input.trim() ? "Invalid input..." : "Result will instantly appear here..."}
                />
              </MacWindow>
            ) : (
              <MacWindow title="output.val" className="h-[120px]">
                <div className="px-6 h-full flex items-center justify-between bg-background/30 backdrop-blur-sm">
                  <div className="font-mono text-xl text-foreground font-medium break-all mr-4 overflow-auto custom-scrollbar">
                    {result || (input.trim() ? "—" : "—")}
                  </div>
                  {result && (
                    <Button 
                      variant="secondary" 
                      size="icon" 
                      onClick={handleCopy} 
                      className="h-10 w-10 shrink-0 rounded-full"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </MacWindow>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConverterToolInterface;
