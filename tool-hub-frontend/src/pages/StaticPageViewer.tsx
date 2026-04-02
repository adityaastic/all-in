import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { staticPagesApi } from "@/services/staticPagesApi";
import { StaticPage } from "@/types/staticPage";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const StaticPageViewer = () => {
  const { slug: paramSlug } = useParams<{ slug: string }>();
  const location = useLocation();
  const [page, setPage] = useState<StaticPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Determine the slug from params or pathname
  const slug = paramSlug || location.pathname.substring(1);

  useEffect(() => {
    const fetchPage = async () => {
      if (!slug) return;
      setLoading(true);
      setError(null);
      try {
        const response = await staticPagesApi.getBySlug(slug);
        if (response.success && response.data) {
          setPage(response.data);
        } else {
          setError(response.message || "Page not found");
        }
      } catch (err) {
        setError("Failed to load page content");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
    window.scrollTo(0, 0);
  }, [slug]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {page && (
        <SEO 
          title={`${page.seoMetadata?.metaTitle || page.title} - ToolHub`}
          description={page.seoMetadata?.metaDescription}
          keywords={page.seoMetadata?.keywords}
        />
      )}
      <Header />
      
      <main className="flex-1 pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8 group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>

          {loading ? (
            <div className="space-y-8 animate-pulse">
              <div className="space-y-4">
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-4 w-1/4" />
              </div>
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-64 w-full rounded-2xl" />
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-20 bg-card/50 backdrop-blur-sm border border-border rounded-3xl shadow-sm">
              <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-destructive" />
              </div>
              <h1 className="text-2xl font-bold mb-4">{error}</h1>
              <p className="text-muted-foreground mb-8">The page you're looking for doesn't exist or has been moved.</p>
              <Button asChild className="rounded-full px-8">
                <Link to="/">Go Home</Link>
              </Button>
            </div>
          ) : page ? (
            <article className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <header className="mb-12 pb-10 border-b border-border/50">
                <h1 className="text-4xl md:text-6xl font-extrabold text-foreground mb-6 tracking-tight leading-tight">
                  {page.title}
                </h1>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 text-primary rounded-full border border-primary/10">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    Updated {page.updatedAt ? new Date(page.updatedAt).toLocaleDateString('en-US', { 
                      month: 'long', day: 'numeric', year: 'numeric' 
                    }) : "Recently"}
                  </div>
                  <div className="text-muted-foreground/60">
                    • {Math.ceil((page.content || "").split(' ').length / 200)} min read
                  </div>
                </div>
              </header>

              <div 
                className="prose prose-lg md:prose-xl dark:prose-invert max-w-none
                  whitespace-pre-wrap break-words
                  prose-headings:text-foreground prose-headings:font-bold prose-headings:tracking-tight
                  prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6
                  prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4
                  prose-p:text-muted-foreground/90 prose-p:leading-relaxed prose-p:mb-6 prose-p:min-h-[1em]
                  prose-a:text-primary prose-a:font-medium prose-a:no-underline hover:prose-a:underline
                  prose-strong:text-foreground prose-strong:font-semibold
                  prose-ul:list-disc prose-ul:pl-6 prose-ul:mb-6 prose-ul:text-muted-foreground/90
                  prose-ol:list-decimal prose-ol:pl-6 prose-ol:mb-6 prose-ol:text-muted-foreground/90
                  prose-li:marker:text-primary prose-li:mb-2
                  prose-blockquote:border-l-primary/40 prose-blockquote:bg-primary/5 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-xl prose-blockquote:italic
                  prose-img:rounded-3xl prose-img:shadow-2xl prose-img:border prose-img:border-border/50
                  prose-hr:border-border/50
                  [&_[style*='text-align: center']]:text-center
                  [&_[style*='text-align: right']]:text-right
                  [&_[style*='text-align: justify']]:text-justify"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />

              <footer className="mt-20 pt-10 border-t border-border/50">
                <div className="bg-secondary/30 rounded-3xl p-8 md:p-12 text-center">
                  <h3 className="text-xl font-bold mb-4">Have questions about our {page.title}?</h3>
                  <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                    If you need further clarification regarding our policies or have any concerns, please don't hesitate to reach out.
                  </p>
                  <Button asChild variant="outline" className="rounded-full px-8">
                    <Link to="/contact">Contact Support</Link>
                  </Button>
                </div>
              </footer>
            </article>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default StaticPageViewer;
