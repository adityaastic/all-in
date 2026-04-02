import React from "react";
import { ExternalLink, Copy, CheckCircle, AlertCircle, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface LinkResultItemProps {
  url: string;
  variant?: "default" | "success" | "error" | "backlink";
  index?: number;
  showCopy?: boolean;
}

const LinkResultItem: React.FC<LinkResultItemProps> = ({ 
  url, 
  variant = "default",
  index,
  showCopy = false
}) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(url);
    toast.success("Copied to clipboard!");
  };

  const variantConfig = {
    default: {
      bg: "bg-secondary/40 hover:bg-secondary/60",
      border: "border-border",
      icon: LinkIcon,
      iconColor: "text-muted-foreground"
    },
    success: {
      bg: "bg-green-500/5 hover:bg-green-500/10",
      border: "border-green-500/20",
      icon: CheckCircle,
      iconColor: "text-green-500"
    },
    error: {
      bg: "bg-destructive/5 hover:bg-destructive/10",
      border: "border-destructive/20",
      icon: AlertCircle,
      iconColor: "text-destructive"
    },
    backlink: {
      bg: "bg-primary/5 hover:bg-primary/10",
      border: "border-primary/20",
      icon: LinkIcon,
      iconColor: "text-primary"
    }
  };

  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <div 
      className={`group flex items-center gap-3 p-4 rounded-xl border ${config.border} ${config.bg} transition-all duration-200`}
    >
      {index !== undefined && (
        <span className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
          {index + 1}
        </span>
      )}
      
      <div className={`p-2 rounded-lg ${config.bg}`}>
        <Icon className={`w-4 h-4 ${config.iconColor}`} />
      </div>
      
      <span className="flex-1 text-sm text-foreground truncate font-medium">
        {url}
      </span>
      
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {showCopy && (
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyToClipboard}>
            <Copy className="w-4 h-4" />
          </Button>
        )}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-lg hover:bg-muted transition-colors"
        >
          <ExternalLink className="w-4 h-4 text-muted-foreground" />
        </a>
      </div>
    </div>
  );
};

export default LinkResultItem;
