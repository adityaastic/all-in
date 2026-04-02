import React from "react";
import { LucideIcon } from "lucide-react";

interface SeoResultCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  variant?: "default" | "primary" | "success" | "warning" | "error";
  size?: "sm" | "md" | "lg";
}

const SeoResultCard: React.FC<SeoResultCardProps> = ({ 
  label, 
  value, 
  icon: Icon,
  variant = "default",
  size = "md"
}) => {
  const variantStyles = {
    default: "bg-secondary/50 border-border",
    primary: "bg-primary/10 border-primary/30",
    success: "bg-green-500/10 border-green-500/30",
    warning: "bg-yellow-500/10 border-yellow-500/30",
    error: "bg-destructive/10 border-destructive/30"
  };

  const textColors = {
    default: "text-foreground",
    primary: "text-primary",
    success: "text-green-500",
    warning: "text-yellow-500",
    error: "text-destructive"
  };

  const sizes = {
    sm: { padding: "p-3", text: "text-lg", label: "text-xs" },
    md: { padding: "p-4", text: "text-xl", label: "text-xs" },
    lg: { padding: "p-6", text: "text-3xl", label: "text-sm" }
  };

  return (
    <div className={`rounded-xl border-2 ${variantStyles[variant]} ${sizes[size].padding} transition-all duration-200 hover:scale-[1.02] hover:shadow-md`}>
      <div className="flex items-start gap-3">
        {Icon && (
          <div className={`p-2 rounded-lg ${variant === "default" ? "bg-muted" : variantStyles[variant]}`}>
            <Icon className={`w-4 h-4 ${textColors[variant]}`} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className={`${sizes[size].label} text-muted-foreground font-medium mb-1`}>{label}</p>
          <p className={`${sizes[size].text} font-bold ${textColors[variant]} truncate`}>
            {value ?? "-"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SeoResultCard;
