import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import ToolCard from "./ToolCard";
import type { Category } from "@/data/toolsData";

interface CategorySectionProps {
  category: Category;
  index: number;
}

const CategorySection = ({ category, index }: CategorySectionProps) => {
  const [showAll, setShowAll] = useState(false);
  const Icon = category.icon;
  
  const displayedTools = showAll ? category.tools : category.tools.slice(0, 8);
  const hasMoreTools = category.tools.length > 8;
  
  const isEven = index % 2 === 0;

  return (
    <section 
      id={category.id}
      className={`py-16 md:py-24 relative overflow-hidden ${isEven ? 'bg-background' : 'bg-secondary/30'}`}
    >
      {/* Decorative background elements */}
      <div className={`absolute top-0 right-0 w-96 h-96 bg-${category.color}/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none`} />
      <div className={`absolute bottom-0 left-0 w-64 h-64 bg-${category.color}/3 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none`} />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Category Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="flex items-start gap-5">
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br from-${category.color}/20 to-${category.color}/5 flex items-center justify-center flex-shrink-0 shadow-sm border border-${category.color}/10`}>
              <Icon className={`w-8 h-8 text-${category.color}`} />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                {category.name}
              </h2>
              <p className="text-muted-foreground max-w-xl leading-relaxed">
                {category.description}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border/50">
            <span className={`w-2 h-2 rounded-full bg-${category.color} animate-pulse`} />
            <span className="text-sm text-muted-foreground font-medium">
              {category.tools.length} tools available
            </span>
          </div>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 md:gap-5 stagger-children">
          {displayedTools.map((tool) => (
            <ToolCard 
              key={tool.id} 
              tool={tool} 
              categoryColor={category.color}
            />
          ))}
        </div>

        {/* Show More/Less Button */}
        {hasMoreTools && (
          <div className="flex justify-center mt-8">
            <Button
              variant="ghost"
              size="lg"
              onClick={() => setShowAll(!showAll)}
              className="group"
            >
              {showAll ? (
                <>
                  Show Less
                  <ChevronUp className="w-4 h-4 ml-2 group-hover:-translate-y-0.5 transition-transform" />
                </>
              ) : (
                <>
                  Show All {category.tools.length} Tools
                  <ChevronDown className="w-4 h-4 ml-2 group-hover:translate-y-0.5 transition-transform" />
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default CategorySection;
