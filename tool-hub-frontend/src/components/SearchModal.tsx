import { useState, useMemo } from "react";
import { Search, X, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { allTools, categories } from "@/data/toolsData";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

const SearchModal = ({ isOpen, onClose, initialQuery = "" }: SearchModalProps) => {
  const [query, setQuery] = useState(initialQuery);

  const filteredTools = useMemo(() => {
    if (!query.trim()) return [];
    
    const lowerQuery = query.toLowerCase();
    return allTools
      .filter(tool => 
        tool.name.toLowerCase().includes(lowerQuery) ||
        tool.category.toLowerCase().includes(lowerQuery)
      )
      .slice(0, 12);
  }, [query]);

  const filteredCategories = useMemo(() => {
    if (!query.trim()) return [];
    
    const lowerQuery = query.toLowerCase();
    return categories
      .filter(cat => 
        cat.name.toLowerCase().includes(lowerQuery) ||
        cat.description.toLowerCase().includes(lowerQuery)
      )
      .slice(0, 4);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 md:pt-32">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-foreground/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-2xl mx-4 bg-card rounded-2xl shadow-lg border border-border overflow-hidden animate-scale-in">
        {/* Search Input */}
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <Search className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for tools..."
            className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground text-lg"
            autoFocus
          />
          <button 
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto">
          {query.trim() === "" ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">
                Start typing to search for tools...
              </p>
            </div>
          ) : filteredTools.length === 0 && filteredCategories.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">
                No tools found for "{query}"
              </p>
            </div>
          ) : (
            <div className="p-4">
              {/* Categories */}
              {filteredCategories.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 px-2">
                    Categories
                  </h3>
                  <div className="space-y-1">
                    {filteredCategories.map((category) => {
                      const Icon = category.icon;
                      return (
                        <a
                          key={category.id}
                          href={`/#${category.id}`}
                          onClick={onClose}
                          className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors"
                        >
                          <div className={`w-10 h-10 rounded-lg bg-${category.color}/10 flex items-center justify-center`}>
                            <Icon className={`w-5 h-5 text-${category.color}`} />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-foreground">{category.name}</p>
                            <p className="text-sm text-muted-foreground">{category.tools.length} tools</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tools */}
              {filteredTools.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 px-2">
                    Tools
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {filteredTools.map((tool) => {
                      const Icon = tool.icon;
                      const className = "flex items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors";
                      const content = (
                        <>
                          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Icon className="w-4 h-4 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground text-sm truncate">{tool.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{tool.category}</p>
                          </div>
                        </>
                      );
                      
                      return tool.href.startsWith("http") ? (
                        <a key={tool.id} href={tool.href} onClick={onClose} target="_blank" rel="noopener noreferrer" className={className}>
                          {content}
                        </a>
                      ) : (
                        <Link key={tool.id} to={tool.href} onClick={onClose} className={className}>
                          {content}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-border bg-secondary/30">
          <p className="text-xs text-muted-foreground">
            Press <kbd className="px-1.5 py-0.5 rounded bg-secondary border border-border text-xs">ESC</kbd> to close
          </p>
          <p className="text-xs text-muted-foreground">
            {allTools.length} tools available
          </p>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
