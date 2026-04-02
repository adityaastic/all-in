import { useEffect, useState } from "react";
import { articlesApi } from "@/services/articlesApi";
import { Article } from "@/types/article";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText } from "lucide-react";
import { SEO } from "./SEO";

// Helper to unescape basic HTML entities in case the API returns escaped content
const unescapeHtml = (text: string) => {
  if (!text) return "";
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
};

interface ArticleContentProps {
  toolId: string;
}

const ArticleContent = ({ toolId }: ArticleContentProps) => {
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      try {
        // Generate route path variants based on toolId patterns
        const routeVariants: string[] = [
          `/tools/${toolId}`,
          `/${toolId}`,
          toolId,
        ];
        
        // Handle PDF tools: "split-pdf" → "/pdf/split"
        if (toolId.endsWith('-pdf')) {
          const action = toolId.replace('-pdf', '');
          routeVariants.push(`/pdf/${action}`);
        }
        
        // Handle image tools: "jpg-to-png" → "/image/jpg-to-png", "image-compressor" → "/image/compress"
        if (toolId.includes('jpg') || toolId.includes('png') || toolId.includes('heic') || 
            toolId.includes('webp') || toolId.includes('svg') || toolId.includes('image')) {
          routeVariants.push(`/image/${toolId}`);
          if (toolId === 'image-compressor') {
            routeVariants.push('/image/compress');
          }
        }
        
        // Handle tool category paths: "word-counter" → "/tools/writing/word-counter"
        routeVariants.push(`/tools/writing/${toolId}`);
        routeVariants.push(`/tools/seo/${toolId}`);
        routeVariants.push(`/tools/utility/${toolId}`);
        routeVariants.push(`/tools/nlp/${toolId}`);
        
        for (const routePath of routeVariants) {
          const response = await articlesApi.getByRoutePath(routePath);
          if (response.success && response.data.length > 0) {
            setArticle(response.data[0]);
            break;
          }
        }
      } catch (error) {
        console.error("Failed to fetch article:", error);
      } finally {
        setLoading(false);
      }
    };

    if (toolId) {
      fetchArticle();
    }
  }, [toolId]);

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8">
        <Skeleton className="h-8 w-1/3 mb-4" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-2/3 mb-6" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!article) {
    return null; // Don't show anything if no article exists
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-8 md:p-10">
      <SEO 
        title={article.seoMetadata?.metaTitle || article.title}
        description={article.seoMetadata?.metaDescription || (article.description || "").replace(/<[^>]*>?/gm, '').trim()}
        keywords={article.seoMetadata?.keywords}
      />
      {/* Article Header */}
      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          <FileText className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">{article.title}</h2>
          <div 
            className="text-muted-foreground space-y-4 [&>p]:mb-4 last:[&>p]:mb-0"
            dangerouslySetInnerHTML={{ __html: unescapeHtml(article.description || "") }}
          />
        </div>
      </div>

      {/* Headings as quick links */}
      {article.headings && article.headings.length > 0 && (
        <div className="mb-6 p-4 bg-secondary/50 rounded-xl">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            In this article
          </h3>
          <ul className="space-y-2">
            {article.headings.map((heading, index) => (
              <li key={index} className="text-sm text-foreground hover:text-primary transition-colors">
                • {heading}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Content */}
      <div 
        className="prose prose-sm md:prose-base dark:prose-invert max-w-none
          prose-headings:text-foreground prose-headings:font-bold
          prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-6
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-strong:text-foreground
          prose-ul:text-muted-foreground prose-ol:text-muted-foreground
          prose-code:bg-secondary prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
          prose-pre:bg-secondary prose-pre:border prose-pre:border-border"
        dangerouslySetInnerHTML={{ __html: article.content || "" }}
      />

      {/* Subheadings */}
      {article.subheadings && article.subheadings.length > 0 && (
        <div className="mt-8 pt-6 border-t border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Related Topics</h3>
          <div className="flex flex-wrap gap-2">
            {article.subheadings.map((subheading, index) => (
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
      {article.seoMetadata?.keywords && article.seoMetadata.keywords.length > 0 && (
        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex flex-wrap gap-2">
            {article.seoMetadata.keywords.map((keyword, index) => (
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
    </div>
  );
};

export default ArticleContent;
