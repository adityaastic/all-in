import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Edit, Eye, EyeOff, Star, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import Header from "@/components/Header";
import { toolsDirectoryApi } from "@/services/toolsDirectoryApi";
import DynamicIcon from "@/components/DynamicIcon";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminToolsDirectoryPage() {
  const [tools, setTools] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    _id: "",
    toolId: "",
    name: "",
    description: "",
    iconName: "Settings",
    href: "",
    category: "",
    isPopular: false,
    isActive: true,
    sortOrder: 0
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [toolsRes, catsRes] = await Promise.all([
        toolsDirectoryApi.getTools(),
        toolsDirectoryApi.getCategories()
      ]);
      if (toolsRes.success) setTools(toolsRes.data);
      if (catsRes.success) setCategories(catsRes.data);
    } catch (error) {
      toast.error("Failed to load tools directory.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (formData._id) {
        await toolsDirectoryApi.updateTool(formData._id, formData);
        toast.success("Tool updated successfully!");
        setIsDialogOpen(false);
        fetchData();
      }
    } catch (error) {
      toast.error("Error saving tool.");
      console.error(error);
    }
  };

  const toggleStatus = async (tool: any, field: 'isActive' | 'isPopular') => {
    try {
      const updatedValue = !tool[field];
      await toolsDirectoryApi.updateTool(tool._id, { ...tool, [field]: updatedValue });
      
      // Optimistic UI update
      setTools(tools.map(t => 
        t._id === tool._id ? { ...t, [field]: updatedValue } : t
      ));
      
      toast.success(`${tool.name} is now ${updatedValue ? (field === 'isActive' ? 'Active' : 'Popular') : (field === 'isActive' ? 'Hidden' : 'Standard')}`);
    } catch (error) {
      toast.error("Status update failed");
    }
  };

  const filteredTools = tools.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.toolId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/admin/categories">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary-light">
              Tools Directory Management
            </h1>
            <p className="text-muted-foreground mt-2">Manage all 175+ individual tools dynamically.</p>
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Edit Tool Meta</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdate} className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Display Name</label>
                  <Input 
                    value={formData.name} 
                    onChange={e => setFormData({ ...formData, name: e.target.value })} 
                    required 
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Internal Tool URI path</label>
                  <Input 
                    value={formData.toolId} 
                    onChange={e => setFormData({ ...formData, toolId: e.target.value })} 
                    required 
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Direct href link</label>
                <Input 
                  value={formData.href} 
                  onChange={e => setFormData({ ...formData, href: e.target.value })} 
                  required 
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Short Description</label>
                <Input 
                  value={formData.description} 
                  onChange={e => setFormData({ ...formData, description: e.target.value })} 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Lucide Icon Name</label>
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
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Category Binding</label>
                  <select 
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                  >
                    {categories.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <Button type="submit" className="mt-4">Update Database</Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Toolbar */}
        <div className="bg-card border border-border p-4 rounded-xl mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search 175+ tools by name or path..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 pb-0 shadow-sm"
            />
          </div>
          <div className="text-sm text-muted-foreground font-mono bg-secondary/50 px-3 py-1.5 rounded-md">
            Total Live: {tools.filter(t => t.isActive).length}/{tools.length}
          </div>
        </div>

        {/* Categories Table */}
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="px-6 py-4 text-left font-semibold text-muted-foreground w-12">#</th>
                  <th className="px-6 py-4 text-left font-semibold text-muted-foreground w-12">Icon</th>
                  <th className="px-6 py-4 text-left font-semibold text-muted-foreground">Tool Display Name</th>
                  <th className="px-6 py-4 text-left font-semibold text-muted-foreground">Parent Category</th>
                  <th className="px-6 py-4 text-left font-semibold text-muted-foreground w-32">Popular?</th>
                  <th className="px-6 py-4 text-left font-semibold text-muted-foreground w-32">Visibility</th>
                  <th className="px-6 py-4 text-right font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-muted-foreground">Fetching massive directory...</td>
                  </tr>
                ) : filteredTools.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-muted-foreground">No matches found in directory.</td>
                  </tr>
                ) : (
                  filteredTools.map((tool, idx) => (
                    <tr key={tool._id} className="border-b border-border hover:bg-secondary/10 transition-colors">
                      <td className="px-6 py-4 text-muted-foreground/50">{idx + 1}</td>
                      <td className="px-6 py-4">
                        <DynamicIcon name={tool.iconName} className={`w-5 h-5 text-foreground opacity-70`} />
                      </td>
                      <td className="px-6 py-4">
                        <p className={`font-semibold ${!tool.isActive && 'text-muted-foreground line-through'}`}>{tool.name}</p>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">{tool.href}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-primary/10 text-primary px-2.5 py-1 rounded-sm text-xs border border-primary/20">
                          {tool.category?.name || "Uncategorized"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                         <div className="flex items-center gap-2">
                           <Switch 
                             checked={tool.isPopular} 
                             onCheckedChange={() => toggleStatus(tool, 'isPopular')} 
                           />
                           {tool.isPopular ? <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> : <Star className="w-4 h-4 text-muted-foreground/30" />}
                         </div>
                      </td>
                      <td className="px-6 py-4">
                         <div className="flex items-center gap-2">
                           <Switch 
                             checked={tool.isActive} 
                             onCheckedChange={() => toggleStatus(tool, 'isActive')} 
                           />
                           {tool.isActive ? <Eye className="w-4 h-4 text-green-500" /> : <EyeOff className="w-4 h-4 text-red-500" />}
                         </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => {
                            setFormData({
                              ...tool,
                              category: tool.category?._id || ""
                            });
                            setIsDialogOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4 mr-2" /> Edit Meta
                        </Button>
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
