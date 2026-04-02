import { useState, useEffect } from "react";
import { StaticPage, StaticPageFormData } from "@/types/staticPage";
import { staticPagesApi } from "@/services/staticPagesApi";
import { StaticPageTable } from "@/components/admin/StaticPageTable";
import { StaticPageForm } from "@/components/admin/StaticPageForm";
import { DeleteStaticPageDialog } from "@/components/admin/DeleteStaticPageDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, Search, RefreshCw, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

type ViewMode = "list" | "create" | "edit";

export default function AdminStaticPagesPage() {
  const [pages, setPages] = useState<StaticPage[]>([]);
  const [filteredPages, setFilteredPages] = useState<StaticPage[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedPage, setSelectedPage] = useState<StaticPage | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<StaticPage | null>(null);

  useEffect(() => {
    fetchPages();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredPages(pages);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredPages(
        pages.filter(
          (page) =>
            page.title.toLowerCase().includes(query) ||
            page.slug.toLowerCase().includes(query)
        )
      );
    }
  }, [searchQuery, pages]);

  const fetchPages = async () => {
    setIsLoading(true);
    try {
      const response = await staticPagesApi.getAll();
      if (response.success) {
        setPages(response.data);
      } else {
        toast.error(response.message || "Failed to fetch pages");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to fetch pages");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClick = () => {
    setSelectedPage(null);
    setViewMode("create");
  };

  const handleEditClick = (page: StaticPage) => {
    setSelectedPage(page);
    setViewMode("edit");
  };

  const handleDeleteClick = (page: StaticPage) => {
    setPageToDelete(page);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!pageToDelete) return;

    setIsDeleting(true);
    try {
      const response = await staticPagesApi.delete(pageToDelete._id);
      if (response.success) {
        toast.success("Page deleted successfully");
        setDeleteDialogOpen(false);
        setPageToDelete(null);
        fetchPages();
      } else {
        toast.error(response.message || "Failed to delete page");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete page");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFormSubmit = async (data: StaticPageFormData) => {
    setIsSubmitting(true);
    try {
      let response;
      if (viewMode === "edit" && selectedPage) {
        response = await staticPagesApi.update(selectedPage._id, data);
      } else {
        response = await staticPagesApi.create(data);
      }

      if (response.success) {
        toast.success(viewMode === "edit" ? "Page updated successfully" : "Page created successfully");
        setViewMode("list");
        setSelectedPage(null);
        fetchPages();
      } else {
        toast.error(response.message || "Failed to save page");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save page");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (viewMode === "create" || viewMode === "edit") {
    return (
      <div className="container mx-auto px-4 py-8">
        <StaticPageForm
          page={selectedPage}
          onSubmit={handleFormSubmit}
          onCancel={() => setViewMode("list")}
          isSubmitting={isSubmitting}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Static Pages</h1>
            <p className="text-muted-foreground">Manage Privacy Policy, Terms, About Us, etc.</p>
          </div>
        </div>
        <Button onClick={handleCreateClick} className="gap-2 shadow-sm">
          <Plus className="h-4 w-4" />
          Create New Page
        </Button>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by title or slug..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="icon" onClick={fetchPages} disabled={isLoading} title="Refresh Pages">
          <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
        </Button>
      </div>

      <StaticPageTable
        pages={filteredPages}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
        isLoading={isLoading}
      />

      <DeleteStaticPageDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        page={pageToDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
