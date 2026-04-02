import { useState, useEffect } from "react";
import { StaticPage, StaticPageFormData } from "@/types/staticPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { X, Plus, Save, ArrowLeft, Eye, Edit3 } from "lucide-react";
import { RichTextEditor } from "./RichTextEditor";
import { cn } from "@/lib/utils";

interface StaticPageFormProps {
  page?: StaticPage | null;
  onSubmit: (data: StaticPageFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const defaultFormData: StaticPageFormData = {
  slug: "",
  title: "",
  content: "",
  seoMetadata: {
    metaTitle: "",
    metaDescription: "",
    keywords: [],
  },
  isActive: true,
};

export function StaticPageForm({ page, onSubmit, onCancel, isSubmitting }: StaticPageFormProps) {
  const [formData, setFormData] = useState<StaticPageFormData>(defaultFormData);
  const [newKeyword, setNewKeyword] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (page) {
      setFormData({
        slug: page.slug,
        title: page.title,
        content: page.content,
        seoMetadata: {
          metaTitle: page.seoMetadata?.metaTitle || "",
          metaDescription: page.seoMetadata?.metaDescription || "",
          keywords: page.seoMetadata?.keywords || [],
        },
        isActive: page.isActive,
      });
    } else {
      setFormData(defaultFormData);
    }
  }, [page]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const addKeyword = () => {
    if (!newKeyword.trim()) return;
    setFormData(prev => ({
      ...prev,
      seoMetadata: {
        ...(prev.seoMetadata || { metaTitle: "", metaDescription: "", keywords: [] }),
        keywords: [...(prev.seoMetadata?.keywords || []), newKeyword.trim()],
      },
    }));
    setNewKeyword("");
  };

  const removeKeyword = (index: number) => {
    setFormData(prev => ({
      ...prev,
      seoMetadata: {
        ...(prev.seoMetadata || { metaTitle: "", metaDescription: "", keywords: [] }),
        keywords: (prev.seoMetadata?.keywords || []).filter((_, i) => i !== index),
      },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onCancel}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-2xl font-bold text-foreground">
            {page ? "Edit Static Page" : "Create Static Page"}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
            className="gap-2"
          >
            {showPreview ? <Edit3 className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showPreview ? "Edit Mode" : "Preview Mode"}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="gap-2"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? "Saving..." : "Save Page"}
          </Button>
        </div>
      </div>

      {showPreview ? (
        <div className="bg-card border border-border rounded-xl p-8 max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">{formData.title}</h1>
          <div 
            className="prose prose-sm md:prose-base dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: formData.content }}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Page Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Privacy Policy"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">URL Slug</Label>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground font-mono text-sm">/</span>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                    placeholder="privacy-policy"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Page Content</Label>
                <RichTextEditor
                  content={formData.content}
                  onChange={(content) => setFormData(prev => ({ ...prev, content }))}
                  placeholder="Enter page content here..."
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <h3 className="font-semibold text-foreground border-b border-border pb-2">Settings</h3>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Active Status</Label>
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                />
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <h3 className="font-semibold text-foreground border-b border-border pb-2">SEO Metadata</h3>
              
              <div className="space-y-2">
                <Label htmlFor="metaTitle">Meta Title</Label>
                <Input
                  id="metaTitle"
                  value={formData.seoMetadata.metaTitle}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    seoMetadata: { ...prev.seoMetadata, metaTitle: e.target.value }
                  }))}
                  placeholder="Privacy Policy - ToolHub"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaDescription">Meta Description</Label>
                <Input
                  id="metaDescription"
                  value={formData.seoMetadata.metaDescription}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    seoMetadata: { ...prev.seoMetadata, metaDescription: e.target.value }
                  }))}
                  placeholder="Read our privacy policy..."
                />
              </div>

              <div className="space-y-2">
                <Label>Keywords</Label>
                <div className="flex gap-2">
                  <Input
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                    placeholder="privacy, data"
                  />
                  <Button type="button" variant="secondary" onClick={addKeyword}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.seoMetadata.keywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="gap-1">
                      {keyword}
                      <X
                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                        onClick={() => removeKeyword(index)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
