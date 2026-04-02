import { Star, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToolsDirectory } from "@/hooks/useToolsDirectory";
import DynamicIcon from "@/components/DynamicIcon";

const PopularTools = () => {
  const { data: categories = [] } = useToolsDirectory();
  return (
    <section id="popular" className="py-20 md:py-28 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-6">
            <Star className="w-4 h-4 text-accent fill-accent" />
            <span className="text-sm font-medium text-accent">Most Popular Categories</span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Popular Tools
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover our collection of tools organized by their primary functions
          </p>
        </div>

        {/* Popular Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
          {categories.map((category: any) => {
            const className = `group relative flex items-center gap-4 p-5 rounded-2xl bg-card border border-border hover:border-${category.color}/30 transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1`;
            
            return (
              <a 
                key={category.id} 
                href={`/#${category.id}`} 
                className={className}
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl bg-${category.color}/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  <DynamicIcon name={category.iconName} className={`w-6 h-6 text-${category.color}`} />
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold text-foreground group-hover:text-${category.color} transition-colors truncate`}>
                    {category.name}
                  </h3>
                  <p className="text-sm text-muted-foreground truncate">
                    {category.tools.length} Tools
                  </p>
                </div>
                
                {/* Arrow */}
                <ArrowRight className={`w-5 h-5 text-muted-foreground group-hover:text-${category.color} group-hover:translate-x-1 transition-all`} />
                
                {/* Hover Overlay */}
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-${category.color}/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`} />
              </a>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button variant="hero" size="lg" asChild>
            <a href="#categories">
              Explore All Tools
              <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default PopularTools;
