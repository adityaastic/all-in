import React from "react";

interface ResultCardProps {
  label: string;
  value: string | number;
  highlight?: boolean;
  status?: "success" | "error";
}

const ResultCard: React.FC<ResultCardProps> = ({ label, value, highlight, status }) => (
  <div className={`p-4 rounded-xl border ${
    highlight 
      ? "bg-primary/10 border-primary/20" 
      : status === "success"
        ? "bg-green-500/10 border-green-500/20"
        : status === "error"
          ? "bg-destructive/10 border-destructive/20"
          : "bg-secondary/50 border-border"
  }`}>
    <p className="text-xs text-muted-foreground mb-1">{label}</p>
    <p className={`font-semibold ${
      highlight ? "text-primary" : 
      status === "success" ? "text-green-500" : 
      status === "error" ? "text-destructive" : 
      "text-foreground"
    }`}>
      {value ?? "-"}
    </p>
  </div>
);

export default ResultCard;
