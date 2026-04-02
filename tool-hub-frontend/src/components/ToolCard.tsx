import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Tool } from "@/data/toolsData";
import { isToolActive } from "@/data/activeTools";

interface ToolCardProps {
  tool: Tool;
  categoryColor?: string;
}

const ToolCard = ({ tool, categoryColor = "primary" }: ToolCardProps) => {
  const Icon = tool.icon;
  const isActive = isToolActive(tool.id);
  
  const className = "group relative flex flex-col items-center p-6 rounded-2xl bg-card border-2 border-border hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:-translate-y-1.5 overflow-hidden";
  
  const content = (
    <>
      {/* Top Left Badges */}
      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
        {tool.isPopular && isActive && (
          <div className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-400 rounded-sm">
            Popular
          </div>
        )}
        {!isActive && (
          <div className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-secondary border border-border text-muted-foreground rounded-sm">
            Coming Soon
          </div>
        )}
      </div>

      {/* Active Green Dot */}
      {isActive && (
        <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] z-10" />
      )}
      
      {/* Animated Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:via-transparent group-hover:to-category-ai/5 transition-all duration-500" />
      
      {/* Shimmer Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      </div>
      
      {/* Icon Container */}
      <div className={`relative w-14 h-14 rounded-xl bg-${categoryColor}/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
        <div className={`absolute inset-0 rounded-xl bg-${categoryColor}/20 opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-300`} />
        <Icon className={`relative w-7 h-7 text-${categoryColor} group-hover:text-primary transition-colors duration-300`} />
      </div>
      
      {/* Tool Name */}
      <h3 className="text-sm font-semibold text-foreground text-center mb-1 group-hover:text-primary transition-colors duration-300 relative z-10">
        {tool.name}
      </h3>
      
      {/* Hover Arrow */}
      <div className="flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 mt-2 transform translate-y-2 group-hover:translate-y-0">
        <span className="text-xs text-primary font-semibold flex items-center gap-1.5">
          Open Tool
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </>
  );

  return tool.href.startsWith("http") ? (
    <a href={tool.href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <Link to={tool.href} className={className}>
      {content}
    </Link>
  );
};

export default ToolCard;
