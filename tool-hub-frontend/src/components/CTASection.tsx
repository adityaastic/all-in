import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const CTASection = () => {
  return (
    <section className="py-20 md:py-28 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Start Free Today</span>
          </div>
          
          {/* Headline */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Ready to Boost Your
            <span className="text-gradient"> Productivity?</span>
          </h2>
          
          {/* Description */}
          <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
            Join millions of users who trust ToolHub for their daily tasks. 
            All tools are free, fast, and require no signup.
          </p>
          
          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button variant="hero" size="xl" asChild>
              <a href="#categories">
                Explore All Tools
                <ArrowRight className="w-5 h-5 ml-2" />
              </a>
            </Button>
            <Button variant="outline" size="xl">
              Create Free Account
            </Button>
          </div>
          
          {/* Trust Text */}
          <p className="text-sm text-muted-foreground mt-8">
            ✓ No credit card required &nbsp;•&nbsp; ✓ No signup for basic tools &nbsp;•&nbsp; ✓ 100% free forever
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
