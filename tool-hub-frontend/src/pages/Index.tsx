import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import PopularTools from "@/components/PopularTools";
import StatsSection from "@/components/StatsSection";
import CategoryQuickNav from "@/components/CategoryQuickNav";
import CategorySection from "@/components/CategorySection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import { useToolsDirectory } from "@/hooks/useToolsDirectory";
import { Loader2 } from "lucide-react";

const Index = () => {
  const { data: categories = [], isLoading, error } = useToolsDirectory();

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-destructive font-medium bg-destructive/10 px-6 py-4 rounded-xl border border-destructive/20">
          Critical Error: Backend Tools Directory API unreachable.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <HeroSection />
        
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-muted-foreground animate-pulse">Loading live directory from THEDAPACHECKER...</p>
          </div>
        ) : (
          <>
            <PopularTools />
            <StatsSection />
            <CategoryQuickNav />
            
            {/* Dynamic Category Sections */}
            {categories.map((category: any, index: number) => (
              <CategorySection 
                key={category.id} 
                category={category} 
                index={index}
              />
            ))}
          </>
        )}
        
        <CTASection />
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
