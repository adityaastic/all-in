import { Link } from "react-router-dom";
import { Wrench, Mail, Twitter, Github, Linkedin, Heart } from "lucide-react";
import { categories } from "@/data/toolsData";
import { useEffect, useState } from "react";
import { settingsApi } from "@/services/settingsApi";
import { SiteSettings } from "@/types/settings";

const Footer = () => {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await settingsApi.get();
        if (response.success) {
          setSettings(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch footer settings", error);
      }
    };
    fetchSettings();
  }, []);

  const socialLinks = [
    { name: "Twitter", icon: Twitter, href: "https://twitter.com" },
    { name: "GitHub", icon: Github, href: "https://github.com" },
    { name: "LinkedIn", icon: Linkedin, href: "https://linkedin.com" },
    { name: "Email", icon: Mail, href: "mailto:hello@toolhub.com" },
  ];

  return (
    <footer className="bg-foreground text-background">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center mb-6">
              <img 
                src="/logo.png" 
                alt="THEDAPACHECKER Logo" 
                className="h-12 w-auto" 
              />
            </Link>
            <p className="text-background/70 mb-6 text-sm leading-relaxed">
              {settings?.general?.siteDescription || "Your one-stop destination for all free online tools. Boost your productivity with our comprehensive suite of AI, SEO, image, PDF, and text tools."}
            </p>
            <div className="flex items-center gap-3">
              {settings?.footer?.socialLinks?.map((social) => {
                // Map icon string to component if needed, or use default icons
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-background/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                    aria-label={social.name}
                  >
                    <Mail className="w-5 h-5" /> {/* Default icon for now */}
                  </a>
                );
              }) || socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg bg-background/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  aria-label={social.name}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Dynamic Columns */}
          {settings?.footer?.columns?.map((column, idx) => (
            <div key={idx}>
              <h4 className="text-lg font-semibold mb-6">{column.title}</h4>
              <ul className="space-y-3">
                {column.links?.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className="text-background/70 hover:text-primary-glow transition-colors text-sm"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Categories (Fallback/Static) */}
          {!settings && (
            <>
              <div>
                <h4 className="text-lg font-semibold mb-6">Quick Links</h4>
                <ul className="space-y-3">
                  <li><Link to="/" className="text-background/70 hover:text-primary-glow transition-colors text-sm">Home</Link></li>
                  <li><Link to="/About-Us" className="text-background/70 hover:text-primary-glow transition-colors text-sm">About Us</Link></li>
                  <li><Link to="/Contact" className="text-background/70 hover:text-primary-glow transition-colors text-sm">Contact</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="text-lg font-semibold mb-6">Legal</h4>
                <ul className="space-y-3">
                  <li><Link to="/Privacy-Policy" className="text-background/70 hover:text-primary-glow transition-colors text-sm">Privacy Policy</Link></li>
                  <li><Link to="/Terms-of-Service" className="text-background/70 hover:text-primary-glow transition-colors text-sm">Terms of Service</Link></li>
                  <li><Link to="/Cookie-Policy" className="text-background/70 hover:text-primary-glow transition-colors text-sm">Cookie Policy</Link></li>
                  <li><Link to="/Legal" className="text-background/70 hover:text-primary-glow transition-colors text-sm">Legal</Link></li>
                </ul>
              </div>
            </>
          )}

          {/* Categories Column - Always show some categories for SEO */}
          <div>
            <h4 className="text-lg font-semibold mb-6">Categories</h4>
            <ul className="space-y-3">
              {categories.slice(0, 5).map((category) => (
                <li key={category.id}>
                  <a
                    href={`#${category.id}`}
                    className="text-background/70 hover:text-primary-glow transition-colors text-sm"
                  >
                    {category.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-background/10 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-background/50">
          <p>{settings?.footer?.copyrightText || `© ${new Date().getFullYear()} ToolHub. All rights reserved.`}</p>
          <div className="flex items-center gap-1">
            Made with <Heart className="w-4 h-4 text-destructive fill-destructive" /> for productivity
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
