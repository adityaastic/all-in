import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface SeoFormCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
  accentColor?: string;
}

const SeoFormCard: React.FC<SeoFormCardProps> = ({
  icon: Icon,
  title,
  description,
  children,
  accentColor = "primary"
}) => {
  return (
    <Card className="overflow-hidden border-2 border-border/50 shadow-lg">
      {/* Gradient Header */}
      <div className="h-2 bg-gradient-to-r from-category-seo via-category-backlink to-category-tracking" />
      
      <CardHeader className="text-center pb-2">
        <div className={`w-16 h-16 rounded-2xl bg-${accentColor}/10 flex items-center justify-center mx-auto mb-4 animate-pulse-glow`}>
          <Icon className={`w-8 h-8 text-${accentColor}`} />
        </div>
        <CardTitle className="text-xl font-bold">{title}</CardTitle>
        <CardDescription className="text-sm max-w-md mx-auto">
          {description}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="pt-4">
        {children}
      </CardContent>
    </Card>
  );
};

export default SeoFormCard;
