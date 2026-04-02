import { Users, Wrench, Globe, Zap } from "lucide-react";
import { useToolsDirectory } from "@/hooks/useToolsDirectory";

const StatsSection = () => {
  const { data: categories = [] } = useToolsDirectory();
  const totalToolsCount = categories.reduce((acc: number, cat: any) => acc + (cat.tools?.length || 0), 0);
  const stats = [
    { 
      icon: Wrench, 
      value: `${totalToolsCount}+`, 
      label: "Free Tools",
      description: "Always growing"
    },
    { 
      icon: Users, 
      value: "2M+", 
      label: "Monthly Users",
      description: "And counting"
    },
    { 
      icon: Globe, 
      value: categories.length, 
      label: "Categories",
      description: "Well organized"
    },
    { 
      icon: Zap, 
      value: "100%", 
      label: "Free Forever",
      description: "No hidden fees"
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-gradient-hero">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center p-6 rounded-2xl bg-background/10 backdrop-blur-sm border border-background/20"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-background/20 mb-4">
                <stat.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="text-3xl md:text-4xl font-bold text-primary-foreground mb-1">
                {stat.value}
              </div>
              <div className="text-sm font-medium text-primary-foreground/90 mb-1">
                {stat.label}
              </div>
              <div className="text-xs text-primary-foreground/60">
                {stat.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
