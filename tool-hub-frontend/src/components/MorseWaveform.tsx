import React, { useEffect, useState } from "react";

interface MorseWaveformProps {
  isPlaying: boolean;
  currentSymbol: "." | "-" | null;
}

const MorseWaveform: React.FC<MorseWaveformProps> = ({ isPlaying, currentSymbol }) => {
  const [tick, setTick] = useState(0);
  
  // Animate the waveform by updating tick
  useEffect(() => {
    if (!isPlaying) return;
    
    let animationId: number;
    const animate = () => {
      setTick(t => t + 1);
      animationId = requestAnimationFrame(animate);
    };
    
    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [isPlaying]);

  const isActive = currentSymbol !== null;
  const isDash = currentSymbol === "-";

  return (
    <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 mb-4">
      <div className="flex items-center justify-center gap-1 h-16">
        {Array.from({ length: 24 }).map((_, i) => {
          // Calculate height based on animation tick and bar position
          const phase = (tick * 0.15 + i * 0.4);
          const height = isActive
            ? Math.sin(phase) * 18 + (isDash ? 42 : 24)
            : 8;
          
          // Calculate opacity for wave effect  
          const opacity = isActive
            ? 0.6 + Math.sin(phase * 0.8) * 0.4
            : 0.3;

          return (
            <div
              key={i}
              className="w-1.5 rounded-full transition-colors duration-100"
              style={{
                height: `${Math.max(4, height)}px`,
                backgroundColor: isActive 
                  ? `hsl(var(--primary) / ${opacity})`
                  : 'hsl(var(--muted-foreground) / 0.3)',
              }}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-2 mt-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-primary font-medium">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          {currentSymbol === "." ? "Dit" : currentSymbol === "-" ? "Dah" : "Waiting..."}
        </span>
      </div>
    </div>
  );
};

export default MorseWaveform;
