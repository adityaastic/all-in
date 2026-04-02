import React from "react";
import { cn } from "@/lib/utils";

interface MacWindowProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  children: React.ReactNode;
}

export function MacWindow({ title, children, className, ...props }: MacWindowProps) {
  return (
    <div 
      className={cn(
        "rounded-2xl border border-border/60 bg-card shadow-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-primary/5",
        className
      )} 
      {...props}
    >
      <div className="flex items-center px-4 py-3 bg-muted/40 border-b border-border/60 backdrop-blur-md">
        <div className="flex gap-2 mr-4 shrink-0">
          <div className="w-3 h-3 rounded-full bg-red-400/90 shadow-sm" />
          <div className="w-3 h-3 rounded-full bg-amber-400/90 shadow-sm" />
          <div className="w-3 h-3 rounded-full bg-green-400/90 shadow-sm" />
        </div>
        {title && (
          <div className="text-xs font-semibold tracking-wide text-muted-foreground/70 flex-1 text-center pr-12 truncate select-none">
            {title}
          </div>
        )}
      </div>
      <div className="flex-1 relative bg-background/50 flex flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
}
