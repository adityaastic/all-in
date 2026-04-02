import React from "react";

interface ScoreGaugeProps {
  score: number;
  maxScore?: number;
  label?: string;
  size?: "sm" | "md" | "lg";
}

const ScoreGauge: React.FC<ScoreGaugeProps> = ({ 
  score, 
  maxScore = 100, 
  label,
  size = "md" 
}) => {
  const percentage = Math.min((score / maxScore) * 100, 100);
  
  const getColor = () => {
    if (percentage >= 70) return { bg: "bg-green-500/20", ring: "stroke-green-500", text: "text-green-500" };
    if (percentage >= 40) return { bg: "bg-yellow-500/20", ring: "stroke-yellow-500", text: "text-yellow-500" };
    return { bg: "bg-destructive/20", ring: "stroke-destructive", text: "text-destructive" };
  };

  const colors = getColor();
  
  const sizes = {
    sm: { container: "w-24 h-24", text: "text-2xl", label: "text-xs", strokeWidth: 6 },
    md: { container: "w-36 h-36", text: "text-4xl", label: "text-sm", strokeWidth: 8 },
    lg: { container: "w-48 h-48", text: "text-5xl", label: "text-base", strokeWidth: 10 }
  };

  const sizeConfig = sizes[size];
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`${sizeConfig.container} relative`}>
        {/* Background circle */}
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            className="stroke-muted"
            strokeWidth={sizeConfig.strokeWidth}
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            className={`${colors.ring} transition-all duration-1000 ease-out`}
            strokeWidth={sizeConfig.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        
        {/* Score text in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`${sizeConfig.text} font-bold ${colors.text}`}>
            {Math.round(score)}
          </span>
          {label && (
            <span className={`${sizeConfig.label} ${colors.text} font-medium capitalize`}>
              {label}
            </span>
          )}
        </div>
      </div>
      
      {/* Progress indicator */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <div className={`w-2 h-2 rounded-full ${colors.text.replace('text-', 'bg-')}`} />
        <span>
          {percentage >= 70 ? "Excellent" : percentage >= 40 ? "Average" : "Needs Improvement"}
        </span>
      </div>
    </div>
  );
};

export default ScoreGauge;
