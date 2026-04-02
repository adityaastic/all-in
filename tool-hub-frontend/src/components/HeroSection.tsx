import { Search, ArrowRight, Sparkles, Zap, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { totalToolsCount } from "@/data/toolsData";
import SearchModal from "./SearchModal";

const HeroSection = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  const features = [
    { icon: Sparkles, text: "100+ Free Tools" },
    { icon: Zap, text: "Lightning Fast" },
    { icon: Shield, text: "Secure & Private" },
  ];

  // Handle parallax scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSearchOpen) {
        setIsSearchOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen]);

  const handleSearchClick = () => {
    setIsSearchOpen(true);
  };

  return (
    <>
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-20">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-hero opacity-[0.03]" />
        
        {/* Animated Orbs */}
        <div 
          className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl animate-float-slow" 
          style={{ transform: `translateY(${scrollY * 0.5}px)` }}
        />
        <div 
          className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-tr from-category-ai/15 to-transparent rounded-full blur-3xl animate-float-slow" 
          style={{ animationDelay: '-4s', transform: `translateY(${scrollY * 0.3}px)` }}
        />
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-category-seo/10 to-transparent rounded-full blur-3xl animate-pulse-glow opacity-50" 
          style={{ transform: `translate(-50%, calc(-50% + ${scrollY * 0.4}px))` }}
        />
        
        {/* Decorative shapes */}
        <div className="absolute top-32 right-20 w-20 h-20 border-2 border-primary/10 rounded-2xl rotate-12 animate-float hidden lg:block" style={{ transform: `translateY(${scrollY * 0.25}px) rotate(12deg)` }} />
        <div className="absolute bottom-40 left-16 w-16 h-16 border-2 border-category-ai/10 rounded-full animate-bounce-subtle hidden lg:block" style={{ transform: `translateY(${scrollY * 0.35}px)` }} />
        <div className="absolute top-1/2 right-32 w-3 h-3 bg-category-design rounded-full animate-pulse hidden lg:block" style={{ transform: `translateY(${scrollY * 0.2}px)` }} />
        <div className="absolute bottom-1/3 left-1/4 w-2 h-2 bg-primary rounded-full animate-pulse hidden lg:block" style={{ animationDelay: '1s', transform: `translateY(${scrollY * 0.4}px)` }} />
        
        {/* Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
            backgroundSize: '80px 80px'
          }}
        />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-primary/10 to-category-ai/10 border border-primary/20 mb-8 animate-fade-in-up backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-sm font-semibold bg-gradient-to-r from-primary to-category-ai bg-clip-text text-transparent">
                {totalToolsCount}+ Free Online Tools
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <span className="inline-block">All Free Online Tools</span>
              <br />
              <span className="text-gradient inline-block mt-2">In One Place</span>
            </h1>

            {/* Description */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in-up leading-relaxed" style={{ animationDelay: '0.2s' }}>
              Boost your productivity with our comprehensive suite of AI, SEO, image, PDF, and text tools. 
              <span className="text-foreground font-medium"> No signup required</span> – start using any tool instantly.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-10 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <div 
                className="relative group cursor-pointer"
                onClick={handleSearchClick}
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-category-ai/30 to-category-design/30 rounded-2xl opacity-0 blur-xl group-hover:opacity-100 transition-all duration-500" />
                <div className="relative flex items-center bg-card/80 backdrop-blur-xl border-2 border-border rounded-2xl p-2 shadow-md group-hover:shadow-lg group-hover:border-primary/30 transition-all duration-300">
                  <Search className="w-5 h-5 text-muted-foreground ml-4 group-hover:text-primary transition-colors" />
                  <div className="flex-1 px-4 py-3 text-muted-foreground text-left">
                    Search for tools... (e.g., PDF compressor, image converter)
                  </div>
                  <div className="hidden md:flex items-center gap-1 mr-2 text-xs text-muted-foreground">
                    <kbd className="px-2 py-1 rounded-md bg-secondary/80 border border-border font-mono">⌘</kbd>
                    <kbd className="px-2 py-1 rounded-md bg-secondary/80 border border-border font-mono">K</kbd>
                  </div>
                  <Button variant="hero" size="lg" className="rounded-xl shadow-sm group-hover:shadow-md transition-shadow">
                    Search
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
                  </Button>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 mb-12 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
              <Button variant="hero" size="xl" asChild className="group shadow-md hover:shadow-lg transition-shadow">
                <a href="#categories">
                  Explore All Tools
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </a>
              </Button>
              <Button variant="outline" size="xl" asChild className="group hover:bg-secondary/50 transition-colors">
                <a href="#popular">
                  View Popular Tools
                  <Sparkles className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              </Button>
            </div>

            {/* Feature Pills */}
            <div className="flex flex-wrap items-center justify-center gap-8 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
              {features.map((feature, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-3 px-4 py-2 rounded-full bg-secondary/50 border border-border/50 hover:border-primary/30 hover:bg-secondary/80 transition-all duration-300 cursor-default group"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <feature.icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">{feature.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Gradient Fade */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </section>

      {/* Search Modal */}
      <SearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)}
        initialQuery={searchQuery}
      />
    </>
  );
};

export default HeroSection;
