\\\import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import ScrollToTop from "@/components/ScrollToTop";
import Index from "./pages/Index";
import ToolPage from "./pages/ToolPage";
import StaticPageViewer from "./pages/StaticPageViewer";
import { AdminLayout } from "@/components/admin/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import AdminArticlesPage from "./pages/AdminArticlesPage";
import AdminStaticPagesPage from "./pages/AdminStaticPagesPage";
import AdminFooterPage from "./pages/AdminFooterPage";
import AdminSettingsPage from "./pages/AdminSettingsPage";
import AdminCategoriesPage from "./pages/AdminCategoriesPage";
import AdminToolsDirectoryPage from "./pages/AdminToolsDirectoryPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ScrollToTop />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/tools/:toolId" element={<ToolPage />} />
            
            {/* Admin routes with sidebar layout */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="articles" element={<AdminArticlesPage />} />
              <Route path="static-pages" element={<AdminStaticPagesPage />} />
              <Route path="footer" element={<AdminFooterPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            {/* Standalone DB CMS Dashboards */}
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/tools-directory" element={<AdminToolsDirectoryPage />} />

            {/* Static pages - dynamic slugs */}
            <Route path="/Privacy-Policy" element={<StaticPageViewer />} />
            <Route path="/Terms-of-Service" element={<StaticPageViewer />} />
            <Route path="/Cookie-Policy" element={<StaticPageViewer />} />
            <Route path="/About-Us" element={<StaticPageViewer />} />
            <Route path="/Contact" element={<StaticPageViewer />} />
            <Route path="/Legal" element={<StaticPageViewer />} />
            <Route path="/:slug" element={<StaticPageViewer />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
