import { ArticleFormData } from "@/types/article";
import { FileText, Eye } from "lucide-react";

interface ArticlePreviewProps {
  data: ArticleFormData;
}

export function ArticlePreview({ data }: ArticlePreviewProps) {
  const hasContent = data.title || data.description || data.content;

  if (!hasContent) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-8">
        <Eye className="w-12 h-12 mb-4 opacity-30" />
        <p className="text-center">
          Start filling the form to see a live preview of your article
        </p>
      </div>
    );
  }

  // Strip HTML tags for description preview if it contains HTML
  const descriptionText = (data.description || "").replace(/<[^>]*>/g, '').trim();

  return (
    <div className="h-full overflow-auto p-6">
      <div className="bg-card border border-border rounded-2xl p-8">
        {/* Article Header */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {data.title || "Article Title"}
            </h2>
            <p className="text-muted-foreground">
              {descriptionText || "Article description will appear here"}
            </p>
          </div>
        </div>

        {/* Route Path Badge */}
        {data.routePath && (
          <div className="mb-6">
            <span className="inline-flex items-center px-3 py-1 text-xs font-mono bg-secondary rounded-full text-muted-foreground">
              Route: {data.routePath}
            </span>
          </div>
        )}

        {/* Headings as quick links */}
        {data.headings.length > 0 && (
          <div className="mb-6 p-4 bg-secondary/50 rounded-xl">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              In this article
            </h3>
            <ul className="space-y-2">
              {data.headings.map((heading, index) => (
                <li key={index} className="text-sm text-foreground hover:text-primary transition-colors">
                  • {heading}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Main Content */}
        {data.content && (
          <div 
            className="prose prose-sm dark:prose-invert max-w-none
              prose-headings:text-foreground prose-headings:font-bold
              prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-strong:text-foreground
              prose-ul:text-muted-foreground prose-ol:text-muted-foreground
              prose-code:bg-secondary prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
              prose-pre:bg-secondary prose-pre:border prose-pre:border-border"
            dangerouslySetInnerHTML={{ __html: data.content }}
          />
        )}

        {/* Subheadings */}
        {data.subheadings.length > 0 && (
          <div className="mt-8 pt-6 border-t border-border">
            <h3 className="text-lg font-semibold text-foreground mb-4">Related Topics</h3>
            <div className="flex flex-wrap gap-2">
              {data.subheadings.map((subheading, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 text-sm bg-secondary text-foreground rounded-full"
                >
                  {subheading}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* SEO Keywords */}
        {(data.seoMetadata?.keywords?.length || 0) > 0 && (
          <div className="mt-6 pt-6 border-t border-border">
            <div className="flex flex-wrap gap-2">
              {data.seoMetadata?.keywords?.map((keyword, index) => (
                <span
                  key={index}
                  className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-md"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* SEO Meta Preview */}
        {(data.seoMetadata?.metaTitle || data.seoMetadata?.metaDescription) && (
          <div className="mt-8 pt-6 border-t border-border">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              SEO Preview
            </h3>
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-primary text-lg font-medium truncate">
                {data.seoMetadata?.metaTitle || data.title || "Page Title"}
              </p>
              <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                {window.location.origin}{data.routePath || "/your-route"}
              </p>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {data.seoMetadata?.metaDescription || descriptionText || "Meta description will appear here..."}
              </p>
            </div>
          </div>
        )}

        {/* API Info */}
        {data.apiUsage.endpoint && (
          <div className="mt-6 pt-6 border-t border-border">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              API Endpoint
            </h3>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 text-xs font-mono bg-primary/10 text-primary rounded">
                {data.apiUsage.method}
              </span>
              <code className="text-sm font-mono text-foreground">
                {data.apiUsage.endpoint}
              </code>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
