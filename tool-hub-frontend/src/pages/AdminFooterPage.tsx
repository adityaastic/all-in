import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { settingsApi } from "@/services/settingsApi";
import { staticPagesApi } from "@/services/staticPagesApi";
import { SiteSettings, FooterColumn, FooterLink } from "@/types/settings";
import { StaticPage } from "@/types/staticPage";
import { Plus, Trash2, Save, LayoutGrid, LayoutDashboard, X } from "lucide-react";

export default function AdminFooterPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [staticPages, setStaticPages] = useState<StaticPage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [settingsRes, pagesRes] = await Promise.all([
        settingsApi.get(),
        staticPagesApi.getAll()
      ]);
      
      if (settingsRes.success) setSettings(settingsRes.data);
      if (pagesRes.success) setStaticPages(pagesRes.data);
    } catch (error) {
      toast.error("Failed to load settings data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      const response = await settingsApi.update({ footer: settings.footer });
      if (response.success) {
        toast.success("Footer settings updated successfully");
      }
    } catch (error) {
      toast.error("Failed to save footer settings");
    } finally {
      setIsSaving(false);
    }
  };

  const updateFooter = (field: keyof SiteSettings['footer'], value: any) => {
    if (!settings) return;
    setSettings({
      ...settings,
      footer: { ...settings.footer, [field]: value }
    });
  };

  const addColumn = () => {
    if (!settings) return;
    const newColumn: FooterColumn = { title: "New Column", links: [] };
    updateFooter("columns", [...settings.footer.columns, newColumn]);
  };

  const removeColumn = (index: number) => {
    if (!settings) return;
    const newColumns = settings.footer.columns.filter((_, i) => i !== index);
    updateFooter("columns", newColumns);
  };

  const addLink = (colIndex: number) => {
    if (!settings) return;
    const newColumns = [...settings.footer.columns];
    newColumns[colIndex].links.push({ name: "New Link", href: "/" });
    updateFooter("columns", newColumns);
  };

  const removeLink = (colIndex: number, linkIndex: number) => {
    if (!settings) return;
    const newColumns = [...settings.footer.columns];
    newColumns[colIndex].links = newColumns[colIndex].links.filter((_, i) => i !== linkIndex);
    updateFooter("columns", newColumns);
  };

  if (isLoading) return <div className="p-8 text-center">Loading footer settings...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <LayoutGrid className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Footer Management</h1>
            <p className="text-muted-foreground mt-1">Manage links, columns, and copyright in your site footer.</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2 shadow-sm">
          <Save className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save Footer"}
        </Button>
      </div>

      <Card className="border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-xl">Footer Configuration</CardTitle>
            <CardDescription>Structure your footer columns and link them to your static pages.</CardDescription>
          </div>
          <Button onClick={addColumn} variant="outline" size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Add Column
          </Button>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid gap-2 max-w-md">
            <Label htmlFor="copyrightText">Copyright Text</Label>
            <Input
              id="copyrightText"
              value={settings?.footer.copyrightText}
              onChange={(e) => updateFooter("copyrightText", e.target.value)}
              placeholder="© 2026 ToolHub. All rights reserved."
            />
          </div>

          <div className="space-y-6">
            <h3 className="text-lg font-semibold border-b border-border pb-2">Footer Columns</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {settings?.footer.columns.map((column, colIndex) => (
                <Card key={colIndex} className="bg-muted/30 border-border">
                  <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
                    <Input
                      value={column.title}
                      onChange={(e) => {
                        const newCols = [...settings.footer.columns];
                        newCols[colIndex].title = e.target.value;
                        updateFooter("columns", newCols);
                      }}
                      className="font-bold border-none bg-transparent h-8 w-auto px-1 focus-visible:ring-0 text-foreground"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      onClick={() => removeColumn(colIndex)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 space-y-3">
                    {column.links.map((link, linkIndex) => (
                      <div key={linkIndex} className="flex gap-2 items-center">
                        <Input
                          value={link.name}
                          placeholder="Link Name"
                          onChange={(e) => {
                            const newCols = [...settings.footer.columns];
                            newCols[colIndex].links[linkIndex].name = e.target.value;
                            updateFooter("columns", newCols);
                          }}
                          className="h-9"
                        />
                        <select
                          value={link.href}
                          onChange={(e) => {
                            const newCols = [...settings.footer.columns];
                            newCols[colIndex].links[linkIndex].href = e.target.value;
                            updateFooter("columns", newCols);
                          }}
                          className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 flex-1 text-foreground"
                        >
                          <option value="/">Home</option>
                          <option value="/Contact">Contact</option>
                          <option value="/About-Us">About Us</option>
                          <optgroup label="Static Pages">
                            {staticPages.map(page => (
                              <option key={page._id} value={`/${page.slug}`}>
                                {page.title}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Custom URL">
                            <option value={link.href}>Current: {link.href}</option>
                          </optgroup>
                        </select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 flex-shrink-0"
                          onClick={() => removeLink(colIndex, linkIndex)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-2 text-xs h-9 border-dashed border border-border bg-transparent hover:bg-muted/50"
                      onClick={() => addLink(colIndex)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Link
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
