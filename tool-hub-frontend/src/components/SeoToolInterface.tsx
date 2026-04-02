import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Loader2, CheckCircle, AlertCircle, Info, Globe, Link, Search, Copy, 
  ExternalLink, Plus, Trash2, Download, Sparkles, Target, FileText,
  Gauge, Zap, Shield, BarChart3, Tag, Code, Settings
} from "lucide-react";
import { toast } from "sonner";
import { 
  SeoFormCard, 
  SeoResultCard, 
  ScoreGauge, 
  LinkResultItem, 
  KeywordBadge, 
  CodeBlock,
  SeoInputField 
} from "@/components/seo/index";

const API_BASE_URL = "https://thedapachecker.com";

export type SeoToolType = 
  | "backlink-maker"
  | "broken-link-checker"
  | "website-seo-score"
  | "sitemap-generator"
  | "robots-txt-generator"
  | "url-shortener"
  | "page-speed-test"
  | "backlink-checker"
  | "keyword-research"
  | "keyword-density"
  | "keyword-difficulty"
  | "long-tail-keyword"
  | "meta-tag-generator";

interface SeoToolInterfaceProps {
  toolId: SeoToolType;
  toolName: string;
}

const toolEndpoints: Record<SeoToolType, string> = {
  "backlink-maker": "/api/v1/tools/backlink-maker",
  "broken-link-checker": "/api/v1/tools/broken-link-checker",
  "website-seo-score": "/api/v1/tools/website-seo-score",
  "sitemap-generator": "/api/v1/tools/sitemap-generator",
  "robots-txt-generator": "/api/v1/tools/robots-txt-generator",
  "url-shortener": "/api/v1/tools/url-shortener",
  "page-speed-test": "/api/v1/tools/page-speed-test",
  "backlink-checker": "/api/v1/tools/backlink-checker",
  "keyword-research": "/api/v1/tools/keyword-research",
  "keyword-density": "/api/v1/tools/keyword-density",
  "keyword-difficulty": "/api/v1/tools/keyword-difficulty",
  "long-tail-keyword": "/api/v1/tools/long-tail-keywords",
  "meta-tag-generator": "/api/v1/tools/meta-tag-generator",
};

const toolConfig: Record<SeoToolType, { icon: typeof Search; description: string; color: string }> = {
  "backlink-maker": { 
    icon: Link, 
    description: "Generate high-quality backlink opportunities for your website",
    color: "category-backlink"
  },
  "broken-link-checker": { 
    icon: AlertCircle, 
    description: "Find and fix broken links that hurt your SEO",
    color: "destructive"
  },
  "website-seo-score": { 
    icon: Gauge, 
    description: "Get a comprehensive SEO score with actionable insights",
    color: "category-seo"
  },
  "sitemap-generator": { 
    icon: FileText, 
    description: "Create XML sitemaps to help search engines index your site",
    color: "category-seo"
  },
  "robots-txt-generator": { 
    icon: Shield, 
    description: "Control how search engines crawl your website",
    color: "category-tracking"
  },
  "url-shortener": { 
    icon: Zap, 
    description: "Create short, shareable URLs for your content",
    color: "primary"
  },
  "page-speed-test": { 
    icon: Gauge, 
    description: "Analyze your page performance and Core Web Vitals",
    color: "category-tracking"
  },
  "backlink-checker": { 
    icon: Link, 
    description: "Discover who's linking to your website",
    color: "category-backlink"
  },
  "keyword-research": { 
    icon: Search, 
    description: "Find profitable keywords for your content strategy",
    color: "category-seo"
  },
  "keyword-density": { 
    icon: BarChart3, 
    description: "Analyze keyword frequency and optimize content",
    color: "category-seo"
  },
  "keyword-difficulty": { 
    icon: Target, 
    description: "Evaluate how hard it is to rank for keywords",
    color: "category-seo"
  },
  "long-tail-keyword": { 
    icon: Sparkles, 
    description: "Discover long-tail keywords with less competition",
    color: "category-seo"
  },
  "meta-tag-generator": { 
    icon: Tag, 
    description: "Generate SEO-optimized meta tags for your pages",
    color: "category-seo"
  },
};

// Validation helpers
const isValidUrl = (str: string): boolean => {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
};

const isValidDomain = (str: string): boolean => {
  return /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/.test(str) || isValidUrl(str);
};

interface RobotRule {
  userAgent: string;
  disallow: string[];
}

const SeoToolInterface: React.FC<SeoToolInterfaceProps> = ({ toolId, toolName }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Common form states
  const [url, setUrl] = useState("");
  const [domain, setDomain] = useState("");
  const [keyword, setKeyword] = useState("");
  const [text, setText] = useState("");
  const [limit, setLimit] = useState("10");
  const [strategy, setStrategy] = useState("mobile");

  // Robots.txt specific
  const [robotRules, setRobotRules] = useState<RobotRule[]>([
    { userAgent: "*", disallow: ["/admin", "/private"] }
  ]);

  // Meta tag generator specific
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [metaKeywords, setMetaKeywords] = useState("");
  const [canonical, setCanonical] = useState("");
  const [robots, setRobots] = useState("index,follow");

  // Keyword density specific
  const [useUrl, setUseUrl] = useState(true);
  const [excludeStopwords, setExcludeStopwords] = useState(true);

  const config = toolConfig[toolId];
  const Icon = config.icon;

  const validation = useMemo(() => {
    const validations: Record<string, { isValid: boolean; message: string }> = {};

    if (url && !isValidUrl(url)) {
      validations.url = { isValid: false, message: "Enter a valid URL (e.g., https://example.com)" };
    } else if (url) {
      validations.url = { isValid: true, message: "" };
    }

    if (domain && !isValidDomain(domain)) {
      validations.domain = { isValid: false, message: "Enter a valid domain (e.g., example.com)" };
    } else if (domain) {
      validations.domain = { isValid: true, message: "" };
    }

    if (keyword && keyword.length < 2) {
      validations.keyword = { isValid: false, message: "Keyword must be at least 2 characters" };
    } else if (keyword) {
      validations.keyword = { isValid: true, message: "" };
    }

    return validations;
  }, [url, domain, keyword]);

  const isFormValid = useMemo((): boolean => {
    switch (toolId) {
      case "backlink-maker":
      case "broken-link-checker":
      case "website-seo-score":
      case "sitemap-generator":
      case "url-shortener":
      case "page-speed-test":
        return isValidUrl(url);
      case "backlink-checker":
        return isValidDomain(domain);
      case "keyword-research":
      case "keyword-difficulty":
      case "long-tail-keyword":
        return keyword.length >= 2;
      case "keyword-density":
        return useUrl ? isValidUrl(url) : text.length >= 10;
      case "robots-txt-generator":
        return robotRules.length > 0 && robotRules.every(r => r.userAgent.length > 0);
      case "meta-tag-generator":
        return metaTitle.length > 0 && metaDescription.length > 0;
      default:
        return false;
    }
  }, [toolId, url, domain, keyword, text, useUrl, robotRules, metaTitle, metaDescription]);

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async () => {
    if (!isFormValid) {
      toast.error("Please fix the validation errors before submitting");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    let body: any = {};

    switch (toolId) {
      case "backlink-maker":
      case "broken-link-checker":
      case "website-seo-score":
      case "sitemap-generator":
      case "url-shortener":
        body = { url };
        break;
      case "page-speed-test":
        body = { url, strategy };
        break;
      case "backlink-checker":
        body = { domain, limit: parseInt(limit) };
        break;
      case "keyword-research":
        body = { seed: keyword, strategy: "both", limit: parseInt(limit) };
        break;
      case "keyword-density":
        body = useUrl 
          ? { url, top: parseInt(limit), excludeStopwords }
          : { text, top: parseInt(limit), excludeStopwords };
        break;
      case "keyword-difficulty":
        body = { keyword, limit: parseInt(limit) };
        break;
      case "long-tail-keyword":
        body = { seed: keyword, limit: parseInt(limit) };
        break;
      case "robots-txt-generator":
        body = { rules: robotRules };
        break;
      case "meta-tag-generator":
        body = {
          title: metaTitle,
          description: metaDescription,
          keywords: metaKeywords.split(",").map(k => k.trim()).filter(Boolean),
          canonical: canonical || undefined,
          robots
        };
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

      const contentType = response.headers.get("content-type");
      
      if (contentType?.includes("application/xml") || contentType?.includes("text/xml") || toolId === "sitemap-generator") {
        const text = await response.text();
        if (text.trim().startsWith("<?xml") || text.trim().startsWith("<")) {
          setResult({ type: "xml", content: text });
        } else {
          const data = JSON.parse(text);
          if (data.success) {
            setResult(data.data);
          } else {
            throw new Error(data.message || "An error occurred");
          }
        }
      } else if (contentType?.includes("text/plain") || toolId === "robots-txt-generator") {
        const text = await response.text();
        try {
          const data = JSON.parse(text);
          if (data.success !== undefined) {
            setResult(data.data || data);
          } else {
            setResult({ type: "text", content: text });
          }
        } catch {
          setResult({ type: "text", content: text });
        }
      } else {
        const data = await response.json();
        if (data.success) {
          setResult(data.data);
        } else {
          throw new Error(data.message || "An error occurred");
        }
      }

      toast.success("Analysis completed!");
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

  const addRobotRule = () => {
    setRobotRules([...robotRules, { userAgent: "Googlebot", disallow: ["/tmp"] }]);
  };

  const removeRobotRule = (index: number) => {
    setRobotRules(robotRules.filter((_, i) => i !== index));
  };

  const updateRobotRule = (index: number, field: keyof RobotRule, value: string | string[]) => {
    const updated = [...robotRules];
    if (field === "disallow" && typeof value === "string") {
      updated[index].disallow = value.split(",").map(d => d.trim());
    } else {
      (updated[index] as any)[field] = value;
    }
    setRobotRules(updated);
  };

  const getInputClassName = (field: string) => {
    const state = validation[field];
    if (!touched[field] || !state) return "";
    return state.isValid 
      ? "border-green-500/50 focus:border-green-500" 
      : "border-destructive/50 focus:border-destructive";
  };

  const renderValidation = (field: string) => {
    const state = validation[field];
    if (!touched[field] || !state) return null;
    return (
      <p className={`flex items-center gap-1.5 text-xs mt-1.5 ${state.isValid ? "text-green-500" : "text-destructive"}`}>
        {state.isValid ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
        {state.isValid ? "Valid" : state.message}
      </p>
    );
  };

  const renderHint = (text: string) => (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5">
      <Info className="w-3 h-3 flex-shrink-0" />
      {text}
    </p>
  );

  const renderForm = () => {
    switch (toolId) {
      case "backlink-maker":
      case "broken-link-checker":
      case "website-seo-score":
      case "sitemap-generator":
      case "url-shortener":
        return (
          <div className="space-y-6">
            <div className="relative">
              <Label htmlFor="url" className="text-sm font-medium text-foreground mb-2 block">
                Website URL
              </Label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="url"
                  type="url"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onBlur={() => handleBlur("url")}
                  className={`pl-10 h-12 text-base ${getInputClassName("url")}`}
                />
              </div>
              {renderHint(
                toolId === "backlink-maker" ? "Generate search engine links to find backlink opportunities" :
                toolId === "broken-link-checker" ? "Crawl this URL to find broken links on your site" :
                toolId === "website-seo-score" ? "Get a complete SEO analysis with actionable recommendations" :
                toolId === "sitemap-generator" ? "Generate an XML sitemap to help search engines find your pages" :
                "Create a short, branded URL for easy sharing"
              )}
              {renderValidation("url")}
            </div>
          </div>
        );

      case "page-speed-test":
        return (
          <div className="space-y-6">
            <div className="relative">
              <Label htmlFor="url" className="text-sm font-medium text-foreground mb-2 block">
                Website URL
              </Label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="url"
                  type="url"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onBlur={() => handleBlur("url")}
                  className={`pl-10 h-12 text-base ${getInputClassName("url")}`}
                />
              </div>
              {renderValidation("url")}
            </div>
            
            <div>
              <Label className="text-sm font-medium text-foreground mb-3 block">Test Strategy</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStrategy("mobile")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    strategy === "mobile" 
                      ? "border-primary bg-primary/10 text-primary" 
                      : "border-border bg-secondary/30 hover:border-primary/30"
                  }`}
                >
                  <div className="text-center">
                    <span className="text-2xl mb-2 block">📱</span>
                    <span className="font-medium">Mobile</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setStrategy("desktop")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    strategy === "desktop" 
                      ? "border-primary bg-primary/10 text-primary" 
                      : "border-border bg-secondary/30 hover:border-primary/30"
                  }`}
                >
                  <div className="text-center">
                    <span className="text-2xl mb-2 block">🖥️</span>
                    <span className="font-medium">Desktop</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        );

      case "backlink-checker":
        return (
          <div className="space-y-6">
            <div className="relative">
              <Label htmlFor="domain" className="text-sm font-medium text-foreground mb-2 block">
                Domain
              </Label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="domain"
                  type="text"
                  placeholder="example.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  onBlur={() => handleBlur("domain")}
                  className={`pl-10 h-12 text-base ${getInputClassName("domain")}`}
                />
              </div>
              {renderHint("Enter domain without https:// prefix")}
              {renderValidation("domain")}
            </div>
            
            <div>
              <Label htmlFor="limit" className="text-sm font-medium text-foreground mb-2 block">
                Results Limit
              </Label>
              <Input
                id="limit"
                type="number"
                min="1"
                max="100"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="h-12"
              />
            </div>
          </div>
        );

      case "keyword-research":
      case "long-tail-keyword":
        return (
          <div className="space-y-6">
            <div className="relative">
              <Label htmlFor="keyword" className="text-sm font-medium text-foreground mb-2 block">
                Seed Keyword
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="keyword"
                  type="text"
                  placeholder={toolId === "long-tail-keyword" ? "wireless earbuds" : "best headphones"}
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onBlur={() => handleBlur("keyword")}
                  className={`pl-10 h-12 text-base ${getInputClassName("keyword")}`}
                />
              </div>
              {renderHint(toolId === "long-tail-keyword" 
                ? "Generate specific long-tail keyword variations with lower competition"
                : "Discover related keywords and search suggestions"
              )}
              {renderValidation("keyword")}
            </div>
            
            <div>
              <Label htmlFor="limit" className="text-sm font-medium text-foreground mb-2 block">
                Max Results
              </Label>
              <Input
                id="limit"
                type="number"
                min="5"
                max="50"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="h-12"
              />
            </div>
          </div>
        );

      case "keyword-difficulty":
        return (
          <div className="space-y-6">
            <div className="relative">
              <Label htmlFor="keyword" className="text-sm font-medium text-foreground mb-2 block">
                Target Keyword
              </Label>
              <div className="relative">
                <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="keyword"
                  type="text"
                  placeholder="wireless earbuds"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onBlur={() => handleBlur("keyword")}
                  className={`pl-10 h-12 text-base ${getInputClassName("keyword")}`}
                />
              </div>
              {renderHint("Analyze how difficult it is to rank for this keyword in search results")}
              {renderValidation("keyword")}
            </div>
          </div>
        );

      case "keyword-density":
        return (
          <div className="space-y-6">
            <Tabs value={useUrl ? "url" : "text"} onValueChange={(v) => setUseUrl(v === "url")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="url" className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Analyze URL
                </TabsTrigger>
                <TabsTrigger value="text" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Analyze Text
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="url" className="mt-4">
                <div className="relative">
                  <Globe className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="url"
                    placeholder="https://example.com/page"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onBlur={() => handleBlur("url")}
                    className={`pl-10 h-12 ${getInputClassName("url")}`}
                  />
                </div>
                {renderValidation("url")}
              </TabsContent>
              
              <TabsContent value="text" className="mt-4">
                <Textarea
                  placeholder="Paste your page content here for keyword density analysis..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="min-h-[160px] text-base"
                />
              </TabsContent>
            </Tabs>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="limit" className="text-sm font-medium text-foreground mb-2 block">
                  Top Keywords
                </Label>
                <Input
                  id="limit"
                  type="number"
                  min="5"
                  max="50"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="h-12"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-secondary/30 border border-border hover:border-primary/30 transition-colors w-full">
                  <input
                    type="checkbox"
                    checked={excludeStopwords}
                    onChange={(e) => setExcludeStopwords(e.target.checked)}
                    className="w-5 h-5 rounded border-border"
                  />
                  <span className="text-sm font-medium text-foreground">Exclude stopwords</span>
                </label>
              </div>
            </div>
          </div>
        );

      case "robots-txt-generator":
        return (
          <div className="space-y-4">
            {robotRules.map((rule, index) => (
              <Card key={index} className="border-2 border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Settings className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-semibold text-foreground">Rule {index + 1}</span>
                    </div>
                    {robotRules.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeRobotRule(index)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid gap-4">
                    <div>
                      <Label className="text-xs font-medium text-muted-foreground">User-Agent</Label>
                      <Input
                        type="text"
                        placeholder="*"
                        value={rule.userAgent}
                        onChange={(e) => updateRobotRule(index, "userAgent", e.target.value)}
                        className="mt-1 h-10"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-muted-foreground">Disallow Paths (comma-separated)</Label>
                      <Input
                        type="text"
                        placeholder="/admin, /private, /tmp"
                        value={rule.disallow.join(", ")}
                        onChange={(e) => updateRobotRule(index, "disallow", e.target.value)}
                        className="mt-1 h-10"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            <Button 
              type="button" 
              variant="outline" 
              onClick={addRobotRule} 
              className="w-full h-12 border-dashed border-2"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Another Rule
            </Button>
            {renderHint("Control which pages search engine bots can access")}
          </div>
        );

      case "meta-tag-generator":
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="metaTitle" className="text-sm font-medium text-foreground">
                  Page Title <span className="text-destructive">*</span>
                </Label>
                <span className={`text-xs ${metaTitle.length > 55 ? "text-destructive" : "text-muted-foreground"}`}>
                  {metaTitle.length}/60
                </span>
              </div>
              <Input
                id="metaTitle"
                type="text"
                placeholder="Best Wireless Earbuds 2026 - Expert Reviews"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                maxLength={60}
                className="h-12 text-base"
              />
              {metaTitle.length > 55 && (
                <p className="text-xs text-yellow-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Keep titles under 55 characters for best display
                </p>
              )}
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="metaDescription" className="text-sm font-medium text-foreground">
                  Meta Description <span className="text-destructive">*</span>
                </Label>
                <span className={`text-xs ${metaDescription.length > 155 ? "text-destructive" : "text-muted-foreground"}`}>
                  {metaDescription.length}/160
                </span>
              </div>
              <Textarea
                id="metaDescription"
                placeholder="Discover the top-rated wireless earbuds with expert reviews, comparisons, and buying guides. Find the perfect pair for your needs."
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                maxLength={160}
                className="min-h-[100px] text-base"
              />
            </div>
            
            <div>
              <Label htmlFor="metaKeywords" className="text-sm font-medium text-foreground mb-2 block">
                Keywords (comma-separated)
              </Label>
              <div className="relative">
                <Tag className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
                <Input
                  id="metaKeywords"
                  type="text"
                  placeholder="wireless, earbuds, bluetooth, audio"
                  value={metaKeywords}
                  onChange={(e) => setMetaKeywords(e.target.value)}
                  className="pl-10 h-12"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="canonical" className="text-sm font-medium text-foreground mb-2 block">
                  Canonical URL
                </Label>
                <div className="relative">
                  <Link className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="canonical"
                    type="url"
                    placeholder="https://example.com/page"
                    value={canonical}
                    onChange={(e) => setCanonical(e.target.value)}
                    className="pl-10 h-12"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="robots" className="text-sm font-medium text-foreground mb-2 block">
                  Robots Directive
                </Label>
                <select
                  id="robots"
                  value={robots}
                  onChange={(e) => setRobots(e.target.value)}
                  className="w-full h-12 rounded-lg border border-input bg-background px-3 text-base"
                >
                  <option value="index,follow">index, follow</option>
                  <option value="noindex,follow">noindex, follow</option>
                  <option value="index,nofollow">index, nofollow</option>
                  <option value="noindex,nofollow">noindex, nofollow</option>
                </select>
              </div>
            </div>
            {renderHint("Generate optimized meta tags to improve your search engine visibility")}
          </div>
        );

      default:
        return null;
    }
  };

  const renderResult = () => {
    if (!result) return null;

    // Handle XML/text content
    if (result.type === "xml" || result.type === "text") {
      return (
        <CodeBlock 
          content={result.content}
          language={result.type === "xml" ? "xml" : "text"}
          filename={result.type === "xml" ? "sitemap.xml" : "robots.txt"}
          showLineNumbers
        />
      );
    }

    switch (toolId) {
      case "backlink-maker":
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Link className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Backlink Opportunities</p>
                  <p className="text-sm text-muted-foreground">Found {result.backlinks?.length || 0} search engine links</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => copyToClipboard(result.backlinks?.join("\n") || "")}
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy All
              </Button>
            </div>
            <div className="space-y-2">
              {result.backlinks?.map((link: string, i: number) => (
                <LinkResultItem 
                  key={i} 
                  url={link} 
                  variant="backlink"
                  index={i}
                  showCopy
                />
              ))}
            </div>
          </div>
        );

      case "broken-link-checker":
        return (
          <div className="space-y-4">
            <Card className={`border-2 ${result.brokenLinks?.length > 0 
              ? "border-destructive/30 bg-destructive/5" 
              : "border-green-500/30 bg-green-500/5"}`}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  result.brokenLinks?.length > 0 ? "bg-destructive/10" : "bg-green-500/10"
                }`}>
                  {result.brokenLinks?.length > 0 ? (
                    <AlertCircle className="w-6 h-6 text-destructive" />
                  ) : (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  )}
                </div>
                <div>
                  <p className={`text-lg font-bold ${
                    result.brokenLinks?.length > 0 ? "text-destructive" : "text-green-500"
                  }`}>
                    {result.brokenLinks?.length > 0 
                      ? `Found ${result.brokenLinks.length} Broken Links`
                      : "No Broken Links Found!"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {result.brokenLinks?.length > 0 
                      ? "Fix these links to improve user experience and SEO"
                      : "Your website is healthy with no broken links detected"}
                  </p>
                </div>
              </CardContent>
            </Card>
            
            {result.brokenLinks?.length > 0 && (
              <div className="space-y-2">
                {result.brokenLinks.map((link: string, i: number) => (
                  <LinkResultItem key={i} url={link} variant="error" index={i} />
                ))}
              </div>
            )}
          </div>
        );

      case "website-seo-score":
        return (
          <div className="space-y-6">
            <div className="flex justify-center py-4">
              <ScoreGauge score={result.score} size="lg" />
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <SeoResultCard label="Title" value={result.title || "Not set"} variant={result.title ? "success" : "error"} />
              <SeoResultCard label="H1 Tags" value={result.h1} variant={result.h1 > 0 ? "primary" : "warning"} />
              <SeoResultCard label="H2 Tags" value={result.h2} variant="default" />
              <SeoResultCard label="Images" value={result.images} variant="default" />
              <SeoResultCard label="Alt Tags" value={result.alt} variant={result.alt > 0 ? "success" : "warning"} />
            </div>
          </div>
        );

      case "url-shortener":
        return (
          <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Zap className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Your shortened URL is ready</p>
                  <a
                    href={result.shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-2xl font-bold text-primary hover:underline break-all"
                  >
                    {result.shortUrl}
                  </a>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => copyToClipboard(result.shortUrl)}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy URL
                  </Button>
                  <Button variant="outline" asChild>
                    <a href={result.shortUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Open
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case "page-speed-test":
        return (
          <div className="space-y-6">
            <div className="flex justify-center py-4">
              <ScoreGauge 
                score={result.performanceScore} 
                size="lg"
                label="Performance"
              />
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <SeoResultCard 
                label="First Contentful Paint" 
                value={`${result.firstContentfulPaintMs}ms`}
                variant={result.firstContentfulPaintMs < 1800 ? "success" : result.firstContentfulPaintMs < 3000 ? "warning" : "error"}
              />
              <SeoResultCard 
                label="Largest Contentful Paint" 
                value={`${result.largestContentfulPaintMs}ms`}
                variant={result.largestContentfulPaintMs < 2500 ? "success" : result.largestContentfulPaintMs < 4000 ? "warning" : "error"}
              />
              <SeoResultCard 
                label="Speed Index" 
                value={`${result.speedIndexMs}ms`}
                variant={result.speedIndexMs < 3400 ? "success" : result.speedIndexMs < 5800 ? "warning" : "error"}
              />
              <SeoResultCard 
                label="Total Blocking Time" 
                value={`${result.totalBlockingTimeMs}ms`}
                variant={result.totalBlockingTimeMs < 200 ? "success" : result.totalBlockingTimeMs < 600 ? "warning" : "error"}
              />
              <SeoResultCard 
                label="Cumulative Layout Shift" 
                value={result.cumulativeLayoutShift}
                variant={result.cumulativeLayoutShift < 0.1 ? "success" : result.cumulativeLayoutShift < 0.25 ? "warning" : "error"}
              />
              <SeoResultCard 
                label="Time to First Byte" 
                value={`${result.timeToFirstByteMs}ms`}
                variant={result.timeToFirstByteMs < 800 ? "success" : result.timeToFirstByteMs < 1800 ? "warning" : "error"}
              />
            </div>
          </div>
        );

      case "backlink-checker":
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-category-backlink/10 flex items-center justify-center">
                  <Link className="w-5 h-5 text-category-backlink" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Backlinks Found</p>
                  <p className="text-sm text-muted-foreground">{result.backlinks?.length || 0} websites linking to you</p>
                </div>
              </div>
            </div>
            
            {result.backlinks?.length === 0 ? (
              <Card className="border-2 border-dashed border-border">
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">No backlinks found for this domain</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {result.backlinks?.map((link: string, i: number) => (
                  <LinkResultItem key={i} url={link} variant="default" index={i} />
                ))}
              </div>
            )}
          </div>
        );

      case "keyword-research":
      case "long-tail-keyword":
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-category-seo/5 border border-category-seo/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-category-seo/10 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-category-seo" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Keywords Discovered</p>
                  <p className="text-sm text-muted-foreground">Found {result.suggestions?.length || 0} keyword ideas</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => copyToClipboard(result.suggestions?.join("\n") || "")}
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy All
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {result.suggestions?.map((kw: string, i: number) => (
                <KeywordBadge key={i} keyword={kw} />
              ))}
            </div>
          </div>
        );

      case "keyword-density":
        return (
          <div className="space-y-4">
            <SeoResultCard 
              label="Total Tokens Analyzed" 
              value={result.totalTokens} 
              variant="primary"
              size="lg"
              icon={BarChart3}
            />
            
            <div className="space-y-2">
              {result.top?.map((item: { term: string; count: number; densityPercent: number }, i: number) => (
                <KeywordBadge 
                  key={i}
                  keyword={item.term}
                  count={item.count}
                  density={item.densityPercent}
                  rank={i + 1}
                />
              ))}
            </div>
          </div>
        );

      case "keyword-difficulty":
        return (
          <div className="space-y-6">
            <div className="flex justify-center py-4">
              <ScoreGauge 
                score={result.score} 
                size="lg"
                label={result.category}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <SeoResultCard 
                label="Strong Domains" 
                value={result.signals?.strongDomains || 0}
                variant={result.signals?.strongDomains > 5 ? "warning" : "success"}
              />
              <SeoResultCard 
                label="Edu/Gov Sites" 
                value={result.signals?.eduGov || 0}
                variant={result.signals?.eduGov > 2 ? "warning" : "success"}
              />
            </div>
          </div>
        );

      case "meta-tag-generator":
        return (
          <CodeBlock 
            content={result.tags}
            language="html"
            filename="meta-tags.html"
            showLineNumbers
          />
        );

      default:
        return (
          <CodeBlock 
            content={JSON.stringify(result, null, 2)}
            language="json"
            filename="result.json"
          />
        );
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <SeoFormCard
        icon={Icon}
        title={toolName}
        description={config.description}
      >
        {/* Form */}
        <div className="mb-6">
          {renderForm()}
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={isLoading || !isFormValid}
          className="w-full h-14 text-base font-semibold bg-gradient-to-r from-primary to-primary-light hover:opacity-90 transition-opacity"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Icon className="w-5 h-5 mr-2" />
              {toolId === "sitemap-generator" ? "Generate Sitemap" :
               toolId === "robots-txt-generator" ? "Generate robots.txt" :
               toolId === "meta-tag-generator" ? "Generate Meta Tags" :
               toolId === "url-shortener" ? "Shorten URL" :
               "Analyze Now"}
            </>
          )}
        </Button>

        {/* Error */}
        {error && (
          <Card className="mt-6 border-2 border-destructive/30 bg-destructive/5">
            <CardContent className="p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
              <p className="text-destructive font-medium">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {result && (
          <div className="mt-8 pt-8 border-t border-border">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Analysis Complete</h3>
                <p className="text-sm text-muted-foreground">Here are your results</p>
              </div>
            </div>
            {renderResult()}
          </div>
        )}
      </SeoFormCard>
    </div>
  );
};

export default SeoToolInterface;
