import React from "react";
import { Copy, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { toast } from "sonner";

interface KeywordBadgeProps {
  keyword: string;
  count?: number;
  density?: number;
  trend?: "up" | "down" | "neutral";
  rank?: number;
}

const KeywordBadge: React.FC<KeywordBadgeProps> = ({ 
  keyword, 
  count, 
  density,
  trend,
  rank
}) => {
  const copyKeyword = () => {
    navigator.clipboard.writeText(keyword);
    toast.success("Keyword copied!");
  };

  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  return (
    <div 
      onClick={copyKeyword}
      className="group relative flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-secondary/80 to-secondary/40 border border-border hover:border-primary/30 hover:shadow-md cursor-pointer transition-all duration-200"
    >
      {rank !== undefined && (
        <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
          {rank}
        </span>
      )}
      
      <span className="text-sm font-medium text-foreground">{keyword}</span>
      
      {count !== undefined && (
        <span className="px-2 py-0.5 rounded-full bg-muted text-xs font-medium text-muted-foreground">
          {count}x
        </span>
      )}
      
      {density !== undefined && (
        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-xs font-bold text-primary">
          {density.toFixed(2)}%
        </span>
      )}
      
      {trend && (
        <TrendIcon className={`w-4 h-4 ${
          trend === "up" ? "text-green-500" : 
          trend === "down" ? "text-destructive" : 
          "text-muted-foreground"
        }`} />
      )}
      
      <Copy className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
};

export default KeywordBadge;
