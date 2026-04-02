import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, Edit, DatabaseBackup, Search, Save, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import Header from "@/components/Header";
import { toolsDirectoryApi } from "@/services/toolsDirectoryApi";
import DynamicIcon from "@/components/DynamicIcon";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Exclusively for DB Migration (One time strict use)
import { categories as staticCategories } from "@/data/toolsData";
import * as LucideIcons from "lucide-react";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMigrating, setIsMigrating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    _id: "",
    categoryId: "",
    name: "",
    description: "",
    iconName: "Folder",
    color: "primary",
    sortOrder: 0
  });

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await toolsDirectoryApi.getCategories();
      if (res.success) {
        setCategories(res.data);
      }
    } catch (error) {
      toast.error("Failed to load categories.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleMigration = async () => {
    if (!confirm("WARNING: This will completely WIPE the existing directories and restore everything from static files. Are you sure?")) {
      return;
    }
    
    setIsMigrating(true);
    try {
      // Build dynamic migration payload resolving Icon string names from React objects
      const payload = staticCategories.map(cat => {
        const getIconName = (iconComp: any) => {
          for (const [key, value] of Object.entries(LucideIcons)) {
            if (value === iconComp) return key;
          }
          return "Box";
        };

        return {
          id: cat.id,
          name: cat.name,
          description: cat.description,
          iconName: getIconName(cat.icon),
          color: cat.color,
          tools: cat.tools.map(tool => ({
            id: tool.id,
            name: tool.name,
            href: tool.href,
            iconName: getIconName(tool.icon),
            description: tool.description,
            isPopular: tool.isPopular
          }))
        };
      });

      const res = await toolsDirectoryApi.seedDatabase(payload);
      if (res.success) {
        toast.success(res.message);
        fetchCategories(); // Refresh table
      }
    } catch (error) {
      toast.error("Database migration failed!");
      console.error(error);
    } finally {
      setIsMigrating(false);
    }
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (formData._id) {
        // Update
        const res = await toolsDirectoryApi.updateCategory(formData._id, formData);
        toast.success("Category updated!");
      } else {
        // Create
        const res = await toolsDirectoryApi.createCategory(formData);
        toast.success("Category created!");
      }
      setIsDialogOpen(false);
      fetchCategories();
    } catch (error) {
      toast.error("Error saving category.");
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this specific category? All tools inside will also be deleted permanently!")) return;
    
    try {
      await toolsDirectoryApi.deleteCategory(id);
      toast.success("Category deleted!");
      fetchCategories();
    } catch (error) {
      toast.error("Failed to delete.");
    }
  };

  const resetForm = () => {
    setFormData({
      _id: "",
      categoryId: "",
      name: "",
      description: "",
      iconName: "Folder",
      color: "primary",
      sortOrder: categories.length
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary-light">
              Categories Management
            </h1>
            <p className="text-muted-foreground mt-2">Manage the main global category folders dynamically.</p>
          </div>
          <div className="flex items-center gap-3 mt-4 md:mt-0">
            <Link to="/admin/tools-directory">
              <Button variant="outline">Manage Tools Directory</Button>
            </Link>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}><Plus className="w-5 h-5 mr-2" /> New Category</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>{formData._id ? 'Edit Category' : 'Create Category'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateOrUpdate} className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <label>Internal ID (URL-safe string)</label>
                    <Input 
                      value={formData.categoryId} 
                      onChange={e => setFormData({ ...formData, categoryId: e.target.value })} 
                      placeholder="e.g. text-writing" 
                      required 
                    />
                  </div>
                  <div className="grid gap-2">
                    <label>Display Name</label>
                    <Input 
                      value={formData.name} 
                      onChange={e => setFormData({ ...formData, name: e.target.value })} 
                      placeholder="Text & Writing Tools" 
                      required 
                    />
                  </div>
                  <div className="grid gap-2">
                    <label>Description</label>
                    <Input 
                      value={formData.description} 
                      onChange={e => setFormData({ ...formData, description: e.target.value })} 
                      required 
                    />
                  </div>
                  <div className="grid gap-2">
                    <label>Lucide Icon Name String</label>
                    <div className="flex gap-4">
                      <Input 
                        value={formData.iconName} 
                        onChange={e => setFormData({ ...formData, iconName: e.target.value })} 
                        required 
                      />
                      <div className="w-10 h-10 border border-border rounded flex items-center justify-center shrink-0">
                         <DynamicIcon name={formData.iconName} className="w-5 h-5 text-primary" />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <label>Color Tailwind Variable</label>
                      <Input 
                        value={formData.color} 
                        onChange={e => setFormData({ ...formData, color: e.target.value })} 
                        required 
                      />
                    </div>
                    <div className="grid gap-2">
                      <label>Sort Order Index</label>
                      <Input 
                        type="number"
                        value={formData.sortOrder} 
                        onChange={e => setFormData({ ...formData, sortOrder: Number(e.target.value) })} 
                        required 
                      />
                    </div>
                  </div>
                  <Button type="submit" className="mt-4"><Save className="w-4 h-4 mr-2" /> Save Category</Button>
                </form>
              </DialogContent>
            </Dialog>
            <Button variant="destructive" onClick={handleMigration} disabled={isMigrating}>
              <DatabaseBackup className="w-4 h-4 mr-2" />
              {isMigrating ? "Migrating..." : "Run Hard DB Migration"}
            </Button>
          </div>
        </div>

        {/* Banner */}
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 p-4 rounded-xl mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm">
            <strong>Warning:</strong> Ensure you hit "Run Hard DB Migration" at least once initially to pull all your 175 static tools into MongoDB before the homepage switches over!
          </p>
        </div>

        {/* Categories Table */}
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground w-16">Icon</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">Order</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">Category Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">Internal ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">Color Hex/Tailwind</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-muted-foreground">Loading specific categories...</td>
                  </tr>
                ) : categories.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-muted-foreground">No Categories Found. Run Hard DB Migration first!</td>
                  </tr>
                ) : (
                  categories.map((cat, idx) => (
                    <tr key={cat._id} className="border-b border-border hover:bg-secondary/10 transition-colors">
                      <td className="px-6 py-4">
                        <div className={`w-8 h-8 rounded-md bg-${cat.color}/10 flex items-center justify-center`}>
                          <DynamicIcon name={cat.iconName} className={`w-4 h-4 text-${cat.color}`} />
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-muted-foreground">{cat.sortOrder}</td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-foreground">{cat.name}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{cat.description}</p>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs">{cat.categoryId}</td>
                      <td className="px-6 py-4 font-mono text-xs">{cat.color}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => {
                              setFormData(cat);
                              setIsDialogOpen(true);
                            }}
                          >
                            <Edit className="w-4 h-4 text-blue-500" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDelete(cat._id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
