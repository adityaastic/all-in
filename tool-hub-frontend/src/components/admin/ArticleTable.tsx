import { Article } from "@/types/article";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, ExternalLink, FileText } from "lucide-react";
import { format } from "date-fns";

interface ArticleTableProps {
  articles: Article[];
  onEdit: (article: Article) => void;
  onDelete: (article: Article) => void;
  isLoading?: boolean;
}

export function ArticleTable({ articles, onEdit, onDelete, isLoading }: ArticleTableProps) {
  if (isLoading) {
    return (
      <div className="rounded-lg border border-border bg-card">
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading articles...</p>
        </div>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card">
        <div className="p-8 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground">No articles yet</h3>
          <p className="text-muted-foreground mt-2">Create your first article to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Title</TableHead>
            <TableHead className="font-semibold">Route Path</TableHead>
            <TableHead className="font-semibold">API Endpoint</TableHead>
            <TableHead className="font-semibold">Last Updated</TableHead>
            <TableHead className="font-semibold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {articles.map((article) => (
            <TableRow key={article._id} className="hover:bg-muted/30 transition-colors">
              <TableCell>
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-foreground">{article.title}</span>
                  <span className="text-xs text-muted-foreground line-clamp-1">
                    {article.description}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="font-mono text-xs">
                  {article.routePath}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant="outline" 
                    className={
                      article.apiUsage.method === "POST" 
                        ? "border-green-500/50 text-green-600 dark:text-green-400" 
                        : article.apiUsage.method === "GET"
                        ? "border-blue-500/50 text-blue-600 dark:text-blue-400"
                        : article.apiUsage.method === "PUT"
                        ? "border-orange-500/50 text-orange-600 dark:text-orange-400"
                        : "border-red-500/50 text-red-600 dark:text-red-400"
                    }
                  >
                    {article.apiUsage.method}
                  </Badge>
                  <span className="text-xs text-muted-foreground font-mono truncate max-w-[150px]">
                    {article.apiUsage.endpoint}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {article.updatedAt ? format(new Date(article.updatedAt), "MMM d, yyyy 'at' h:mm a") : "Never"}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(article.routePath, "_blank")}
                    className="h-8 w-8 p-0"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(article)}
                    className="h-8 w-8 p-0 text-primary hover:text-primary"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(article)}
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
