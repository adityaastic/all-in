import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { settingsApi } from "@/services/settingsApi";
import { SiteSettings } from "@/types/settings";
import { Save, Globe } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await settingsApi.get();
      if (response.success) setSettings(response.data);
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
      const response = await settingsApi.update({ general: settings.general });
      if (response.success) {
        toast.success("Settings updated successfully");
      }
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const updateGeneral = (field: keyof SiteSettings['general'], value: string) => {
    if (!settings) return;
    setSettings({
      ...settings,
      general: { ...settings.general, [field]: value }
    });
  };

  if (isLoading) return <div className="p-8 text-center">Loading settings...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Globe className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">General Settings</h1>
            <p className="text-muted-foreground mt-1">Manage your site name and identity.</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2 shadow-sm">
          <Save className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-xl">Site Identity</CardTitle>
          <CardDescription>Configure basic information about your platform.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 max-w-2xl">
          <div className="grid gap-2">
            <Label htmlFor="siteName">Site Name</Label>
            <Input
              id="siteName"
              value={settings?.general.siteName}
              onChange={(e) => updateGeneral("siteName", e.target.value)}
              placeholder="ToolHub"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="siteDescription">Site Description</Label>
            <Input
              id="siteDescription"
              value={settings?.general.siteDescription}
              onChange={(e) => updateGeneral("siteDescription", e.target.value)}
              placeholder="Your one-stop destination for all free online tools."
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
