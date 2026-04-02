import { useState, useEffect } from "react";
import { Article, ArticleFormData } from "@/types/article";
import { articlesApi } from "@/services/articlesApi";
import { ArticleTable } from "@/components/admin/ArticleTable";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { Plus, Search, RefreshCw, FileText } from "lucide-react";

type ViewMode = "list" | "create" | "edit";

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<Article | null>(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredArticles(articles);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredArticles(
        articles.filter(
          (article) =>
            article.title.toLowerCase().includes(query) ||
            article.routePath.toLowerCase().includes(query) ||
            article.description.toLowerCase().includes(query)
        )
      );
    }
  }, [searchQuery, articles]);

  const fetchArticles = async () => {
    setIsLoading(true);
    try {
      const response = await articlesApi.getAll();
      if (response.success) {
        setArticles(response.data);
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to fetch articles",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch articles",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClick = () => {
    setSelectedArticle(null);
    setViewMode("create");
  };

  const handleEditClick = (article: Article) => {
    setSelectedArticle(article);
    setViewMode("edit");
  };

  const handleDeleteClick = (article: Article) => {
    setArticleToDelete(article);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!articleToDelete) return;

    setIsDeleting(true);
    try {
      const response = await articlesApi.delete(articleToDelete._id);
      if (response.success) {
        toast({
          title: "Success",
          description: "Article deleted successfully",
        });
        setDeleteDialogOpen(false);
        setArticleToDelete(null);
        fetchArticles();
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to delete article",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete article",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFormSubmit = async (data: ArticleFormData) => {
    setIsSubmitting(true);
    try {
      if (viewMode === "edit" && selectedArticle) {
        const response = await articlesApi.update(selectedArticle._id, data);
        if (response.success) {
          toast({
            title: "Success",
            description: "Article updated successfully",
          });
          setViewMode("list");
          fetchArticles();
        } else {
          toast({
            title: "Error",
            description: response.message || "Failed to update article",
            variant: "destructive",
          });
        }
      } else {
        const response = await articlesApi.create(data);
        if (response.success) {
          toast({
            title: "Success",
            description: "Article created successfully",
          });
          setViewMode("list");
          fetchArticles();
        } else {
          toast({
            title: "Error",
            description: response.message || "Failed to create article",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormCancel = () => {
    setViewMode("list");
    setSelectedArticle(null);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Articles</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage SEO articles for tools</p>
        </div>
      </div>

      {viewMode === "list" ? (
        <>
          {/* Stats & Actions Bar */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
                <FileText className="h-5 w-5 text-primary" />
                <span className="text-sm text-muted-foreground">Total Articles:</span>
                <span className="font-bold text-foreground">{articles.length}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button variant="outline" size="icon" onClick={fetchArticles} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              </Button>
              <Button onClick={handleCreateClick} className="gap-2">
                <Plus className="h-4 w-4" />
                New Article
              </Button>
            </div>
          </div>

          {/* Table */}
          <ArticleTable
            articles={filteredArticles}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
            isLoading={isLoading}
          />
        </>
      ) : (
        <ArticleForm
          article={viewMode === "edit" ? selectedArticle : null}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        article={articleToDelete}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
