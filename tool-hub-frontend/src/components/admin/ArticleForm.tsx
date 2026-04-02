import { useState, useEffect } from "react";
import { Article, ArticleFormData } from "@/types/article";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  X, 
  Plus, 
  Save, 
  ArrowLeft, 
  Eye, 
  Edit3, 
  Maximize2, 
  Minimize2, 
  Search, 
  Share2, 
  Globe,
  Info,
  LayoutGrid
} from "lucide-react";
import { RichTextEditor } from "./RichTextEditor";
import { ArticlePreview } from "./ArticlePreview";
import { cn } from "@/lib/utils";

interface ArticleFormProps {
  article?: Article | null;
  onSubmit: (data: ArticleFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const defaultFormData: ArticleFormData = {
  routePath: "",
  title: "",
  description: "",
  content: "",
  headings: [],
  subheadings: [],
  seoMetadata: {
    metaTitle: "",
    metaDescription: "",
    keywords: [],
  },
  apiUsage: {
    endpoint: "",
    method: "GET",
  },
};

export function ArticleForm({ article, onSubmit, onCancel, isSubmitting }: ArticleFormProps) {
  const [formData, setFormData] = useState<ArticleFormData>(defaultFormData);
  const [newHeading, setNewHeading] = useState("");
  const [newSubheading, setNewSubheading] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [showPreview, setShowPreview] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (article) {
      setFormData({
        routePath: article.routePath,
        title: article.title,
        description: article.description,
        content: article.content,
        headings: article.headings || [],
        subheadings: article.subheadings || [],
        seoMetadata: {
          metaTitle: article.seoMetadata?.metaTitle || "",
          metaDescription: article.seoMetadata?.metaDescription || "",
          keywords: article.seoMetadata?.keywords || [],
        },
        apiUsage: {
          endpoint: article.apiUsage?.endpoint || "",
          method: article.apiUsage?.method || "GET",
        },
      });
    } else {
      setFormData(defaultFormData);
    }
  }, [article]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const addToList = (field: "headings" | "subheadings" | "keywords", value: string) => {
    if (!value.trim()) return;
    
    if (field === "keywords") {
      setFormData(prev => ({
        ...prev,
        seoMetadata: {
          ...(prev.seoMetadata || { metaTitle: "", metaDescription: "", keywords: [] }),
          keywords: [...(prev.seoMetadata?.keywords || []), value.trim()],
        },
      }));
      setNewKeyword("");
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field], value.trim()],
      }));
      if (field === "headings") setNewHeading("");
      else setNewSubheading("");
    }
  };

  const removeFromList = (field: "headings" | "subheadings" | "keywords", index: number) => {
    if (field === "keywords") {
      setFormData(prev => ({
        ...prev,
        seoMetadata: {
          ...(prev.seoMetadata || { metaTitle: "", metaDescription: "", keywords: [] }),
          keywords: (prev.seoMetadata?.keywords || []).filter((_, i) => i !== index),
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: prev[field].filter((_, i) => i !== index),
      }));
    }
  };

  const formContent = (
    <div className="h-full overflow-auto p-6 space-y-10">
      <form onSubmit={handleSubmit} className="space-y-10 pb-20">
        {/* Section 1: Basic Info */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-semibold border-b border-border pb-2">
            <Info className="w-4 h-4" />
            <h3>Basic Information</h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Free PDF Splitter"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="routePath">Route Path</Label>
              <Input
                id="routePath"
                value={formData.routePath}
                onChange={(e) => setFormData(prev => ({ ...prev, routePath: e.target.value }))}
                placeholder="/pdf/split"
                required
                className="font-mono"
              />
            </div>
          </div>
        </section>

        {/* Section 2: SEO Management */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-semibold border-b border-border pb-2">
            <Search className="w-4 h-4" />
            <h3>SEO & Meta Management</h3>
          </div>
          
          <div className="grid grid-cols-1 gap-6 pt-2">
            {/* Google Search Preview */}
            <div className="bg-[#f8f9fa] dark:bg-[#171717] p-6 rounded-xl border border-border">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-4 block">Google Search Preview</Label>
              <div className="space-y-1 max-w-[600px]">
                <div className="text-[#1a0dab] dark:text-[#8ab4f8] text-xl font-medium hover:underline cursor-pointer truncate">
                  {formData.seoMetadata?.metaTitle || formData.title || "Page Title Preview"}
                </div>
                <div className="text-[#006621] dark:text-[#34a853] text-sm flex items-center gap-1">
                  https://thedapachecker.com<span className="text-muted-foreground">{formData.routePath}</span>
                </div>
                <div className="text-[#4d5156] dark:text-[#bdc1c6] text-sm line-clamp-2">
                  {formData.seoMetadata?.metaDescription || "Please provide a meta description to see how your page will appear in search results. Aim for 150-160 characters for best results."}
                </div>
              </div>
            </div>

              <div className="space-y-2">
                <Label htmlFor="metaTitle" className="flex justify-between">
                  Meta Title 
                  <span className={cn(
                    "text-[10px] font-mono",
                    (formData.seoMetadata?.metaTitle?.length || 0) > 60 ? "text-destructive" : "text-muted-foreground"
                  )}>
                    {formData.seoMetadata?.metaTitle?.length || 0}/60
                  </span>
                </Label>
                <Input
                  id="metaTitle"
                  value={formData.seoMetadata?.metaTitle || ""}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    seoMetadata: { ...prev.seoMetadata, metaTitle: e.target.value }
                  }))}
                  placeholder="Split PDF Online - Free Tool"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="metaDescription" className="flex justify-between">
                  Meta Description
                  <span className={cn(
                    "text-[10px] font-mono",
                    (formData.seoMetadata?.metaDescription?.length || 0) > 160 ? "text-destructive" : "text-muted-foreground"
                  )}>
                    {formData.seoMetadata?.metaDescription?.length || 0}/160
                  </span>
                </Label>
                <Input
                  id="metaDescription"
                  value={formData.seoMetadata?.metaDescription || ""}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    seoMetadata: { ...prev.seoMetadata, metaDescription: e.target.value }
                  }))}
                  placeholder="Separate PDF pages easily without registration."
                />
              </div>

            {/* Keywords */}
            <div className="space-y-2">
              <Label>Target Keywords</Label>
              <div className="flex gap-2">
                <Input
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  placeholder="e.g. free pdf splitter, split pdf online"
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addToList("keywords", newKeyword))}
                />
                <Button type="button" size="icon" variant="outline" onClick={() => addToList("keywords", newKeyword)}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2 min-h-[40px]">
                {formData.seoMetadata?.keywords?.map((keyword, index) => (
                  <Badge key={index} className="gap-1 pr-1 bg-primary/5 text-primary border-primary/20 hover:bg-primary/10 transition-colors">
                    {keyword}
                    <button type="button" onClick={() => removeFromList("keywords", index)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Content Editor */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-semibold border-b border-border pb-2">
            <Edit3 className="w-4 h-4" />
            <h3>Page Content</h3>
          </div>
          
          <div className="space-y-6 pt-2">
            <div className="space-y-2">
              <Label>Tool Description (Summary)</Label>
              <RichTextEditor
                content={formData.description}
                onChange={(content) => setFormData(prev => ({ ...prev, description: content }))}
                placeholder="Enter a brief description of this tool..."
                minHeight="100px"
              />
            </div>

            <div className="space-y-2">
              <Label>Main Article Content</Label>
              <RichTextEditor
                content={formData.content}
                onChange={(content) => setFormData(prev => ({ ...prev, content: content }))}
                placeholder="Enter the main article content here..."
                minHeight="300px"
              />
            </div>
          </div>
        </section>

        {/* Section 4: Structure & Quick Links */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-semibold border-b border-border pb-2">
            <LayoutGrid className="w-4 h-4" />
            <h3>Structure & Related Topics</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <Label>Quick Link Headings</Label>
              <div className="flex gap-2">
                <Input
                  value={newHeading}
                  onChange={(e) => setNewHeading(e.target.value)}
                  placeholder="Add heading for table of contents"
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addToList("headings", newHeading))}
                />
                <Button type="button" size="icon" variant="outline" onClick={() => addToList("headings", newHeading)}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2 min-h-[60px] p-3 bg-muted/30 rounded-lg border border-border">
                {formData.headings.map((heading, index) => (
                  <Badge key={index} variant="secondary" className="gap-1 pr-1">
                    {heading}
                    <button type="button" onClick={() => removeFromList("headings", index)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Related Subheadings</Label>
              <div className="flex gap-2">
                <Input
                  value={newSubheading}
                  onChange={(e) => setNewSubheading(e.target.value)}
                  placeholder="Add related topic"
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addToList("subheadings", newSubheading))}
                />
                <Button type="button" size="icon" variant="outline" onClick={() => addToList("subheadings", newSubheading)}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2 min-h-[60px] p-3 bg-muted/30 rounded-lg border border-border">
                {formData.subheadings.map((subheading, index) => (
                  <Badge key={index} variant="outline" className="gap-1 pr-1">
                    {subheading}
                    <button type="button" onClick={() => removeFromList("subheadings", index)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Technical Details */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-semibold border-b border-border pb-2">
            <Globe className="w-4 h-4" />
            <h3>Technical Configuration (Optional)</h3>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <Label htmlFor="endpoint">API Endpoint</Label>
              <Input
                id="endpoint"
                value={formData.apiUsage.endpoint}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  apiUsage: { ...prev.apiUsage, endpoint: e.target.value }
                }))}
                placeholder="/api/v1/pdf/split"
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="method">HTTP Method</Label>
              <Select
                value={formData.apiUsage.method}
                onValueChange={(value) => setFormData(prev => ({
                  ...prev,
                  apiUsage: { ...prev.apiUsage, method: value }
                }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* Submit Button - Only visible on mobile or when preview is hidden */}
        <div className="lg:hidden pt-4 border-t border-border">
          <Button type="submit" disabled={isSubmitting} className="w-full h-12 gap-2 text-lg">
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                {article ? "Update Article" : "Create Article"}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );

  return (
    <div className={cn(
      "flex flex-col transition-all duration-300",
      isFullscreen 
        ? "fixed inset-0 z-50 bg-background p-4" 
        : "h-[calc(100vh-140px)]"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-border mb-4">
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="h-6 w-px bg-border hidden sm:block" />
          <h2 className="text-xl font-semibold text-foreground">
            {article ? "Edit Article" : "Create New Article"}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="gap-2 h-9"
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
            className={cn("gap-2 h-9", showPreview && "bg-secondary")}
          >
            {showPreview ? <Edit3 className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span className="hidden sm:inline">{showPreview ? "Hide Preview" : "Show Preview"}</span>
          </Button>
          <Button 
            type="submit" 
            disabled={isSubmitting} 
            className="gap-2 h-9 px-6 shadow-md"
            onClick={handleSubmit}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {article ? "Update Article" : "Create Article"}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Content Area with Resizable Panels */}
      <div className="flex-1 min-h-0">
        {showPreview ? (
          <ResizablePanelGroup direction="horizontal" className="h-full rounded-xl border border-border overflow-hidden shadow-sm">
            <ResizablePanel defaultSize={55} minSize={30}>
              <div className="h-full bg-background flex flex-col">
                <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/30">
                  <Edit3 className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Editor</span>
                </div>
                {formContent}
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle className="bg-border/50 hover:bg-primary/20 transition-colors w-1.5" />
            <ResizablePanel defaultSize={45} minSize={25}>
              <div className="h-full bg-secondary/10 flex flex-col">
                <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/30">
                  <Eye className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live Device Preview</span>
                </div>
                <div className="flex-1 overflow-auto p-4 md:p-8">
                  <div className="max-w-3xl mx-auto bg-background rounded-2xl shadow-2xl border border-border min-h-full overflow-hidden">
                    <ArticlePreview data={formData} />
                  </div>
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          <div className="h-full border border-border rounded-xl bg-background overflow-hidden shadow-sm flex flex-col">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/30">
              <Edit3 className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Full Width Editor</span>
            </div>
            {formContent}
          </div>
        )}
      </div>
    </div>
  );
}
