import { categories } from "@/data/toolsData";

const CategoryQuickNav = () => {
  return (
    <section id="categories" className="py-16 md:py-20 border-b border-border">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Browse by Category
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Jump directly to any category or scroll down to explore all tools
          </p>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <a
                key={category.id}
                href={`#${category.id}`}
                className="group relative flex flex-col items-center p-6 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1"
              >
                {/* Icon */}
                <div className={`w-14 h-14 rounded-2xl bg-${category.color}/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-7 h-7 text-${category.color}`} />
                </div>
                
                {/* Name */}
                <h3 className="text-sm font-semibold text-foreground text-center group-hover:text-primary transition-colors mb-1">
                  {category.name.replace(" Tools", "").replace(" & ", " & ")}
                </h3>
                
                {/* Tool Count */}
                <span className="text-xs text-muted-foreground">
                  {category.tools.length} tools
                </span>
                
                {/* Hover Gradient */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryQuickNav;
