import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categories } from "@/data/toolsData";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-strong">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <img 
              src="/logo.png" 
              alt="THEDAPACHECKER Logo" 
              className="h-10 w-auto transition-transform group-hover:scale-105" 
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-transparent hover:bg-secondary">
                    Tools
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid grid-cols-3 gap-3 p-6 w-[700px]">
                      {categories.slice(0, 6).map((category) => (
                        <NavigationMenuLink key={category.id} asChild>
                          <a
                            href={`#${category.id}`}
                            className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary transition-colors group"
                          >
                            <div className={`w-10 h-10 rounded-lg bg-${category.color}/10 flex items-center justify-center flex-shrink-0`}>
                              <category.icon className={`w-5 h-5 text-${category.color}`} />
                            </div>
                            <div>
                              <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                                {category.name}
                              </p>
                              <p className="text-xs text-muted-foreground line-clamp-2">
                                {category.tools.length} tools
                              </p>
                            </div>
                          </a>
                        </NavigationMenuLink>
                      ))}
                    </div>
                    <div className="border-t border-border p-4 bg-secondary/50">
                      <a href="#categories" className="text-sm font-medium text-primary hover:underline">
                        View all categories →
                      </a>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
            
            <a href="#popular" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Popular
            </a>
            <a href="#categories" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Categories
            </a>
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
            <Button variant="ghost" size="sm">
              Sign In
            </Button>
            <Button variant="hero" size="sm">
              Get Started Free
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="lg:hidden flex items-center gap-2">
            <ThemeToggle />
            <button
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-foreground" />
              ) : (
                <Menu className="w-6 h-6 text-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-border py-4 animate-fade-in-up">
            <nav className="flex flex-col gap-2">
              <a 
                href="#popular" 
                className="px-4 py-3 text-foreground hover:bg-secondary rounded-lg transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Popular Tools
              </a>
              <a 
                href="#categories" 
                className="px-4 py-3 text-foreground hover:bg-secondary rounded-lg transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                All Categories
              </a>
              <div className="border-t border-border my-2" />
              <div className="flex flex-col gap-2 px-4">
                <Button variant="ghost" className="w-full justify-center">
                  Sign In
                </Button>
                <Button variant="hero" className="w-full justify-center">
                  Get Started Free
                </Button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
