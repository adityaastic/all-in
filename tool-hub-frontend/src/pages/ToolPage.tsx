import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Share2, Heart, Clock, Wrench, Star, Info, ChevronRight, LayoutGrid, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { toast } from "sonner";
import { allTools, categories } from "@/data/toolsData";
import PdfToolInterface from "@/components/PdfToolInterface";
import UtilityToolInterface from "@/components/UtilityToolInterface";
import SeoToolInterface, { type SeoToolType } from "@/components/SeoToolInterface";
import WritingToolInterface, { type WritingToolType } from "@/components/WritingToolInterface";
import ConverterToolInterface, { type ConverterToolType } from "@/components/ConverterToolInterface";
import MinifierBeautifierInterface, { type MinifierBeautifierToolType } from "@/components/MinifierBeautifierInterface";
import ValidatorsInterface, { type ValidatorToolType } from "@/components/ValidatorsInterface";
import FormattersInterface, { type FormatterToolType } from "@/components/FormattersInterface";
import CodeViewersEditorsInterface, { type CodeViewerEditorToolType } from "@/components/CodeViewersEditorsInterface";
import EncodersDecodersInterface, { type EncoderDecoderToolType } from "@/components/EncodersDecodersInterface";
import FinancialCalculator, { type FinancialToolType } from "@/components/calculators/FinancialCalculator";
import HealthCalculator, { type HealthToolType } from "@/components/calculators/HealthCalculator";
import MathCalculator, { type MathToolType } from "@/components/calculators/MathCalculator";
import OtherCalculator, { type OtherToolType } from "@/components/calculators/OtherCalculator";
import ArticleContent from "@/components/ArticleContent";
import ImageEditingInterface, { type ImageEditingToolType } from "@/components/ImageEditingInterface";
import MergePdfInterface from "@/components/MergePdfInterface";
import GenerativeToolInterface, { type GenerativeToolType } from "@/components/GenerativeToolInterface";
import LocalTextInterface, { type LocalTextToolType } from "@/components/LocalTextInterface";
import DesignStudioInterface, { type DesignToolType } from "@/components/DesignStudioInterface";
import ResumeBuilderInterface from "@/components/ResumeBuilderInterface";

// File-based tools config
const fileToolsConfig: Record<string, { acceptedFormats: string; acceptLabel: string }> = {
  // PDF tools
  "split-pdf": { acceptedFormats: ".pdf", acceptLabel: "PDF" },
  "compress-pdf": { acceptedFormats: ".pdf", acceptLabel: "PDF" },
  "pdf-to-word": { acceptedFormats: ".pdf", acceptLabel: "PDF" },
  "word-to-pdf": { acceptedFormats: ".doc,.docx", acceptLabel: "DOC, DOCX" },
  "pdf-to-jpg": { acceptedFormats: ".pdf", acceptLabel: "PDF" },
  "jpg-to-pdf": { acceptedFormats: ".jpg,.jpeg,.png", acceptLabel: "JPG, JPEG, PNG" },
  // Image conversion tools
  "jpg-to-png": { acceptedFormats: ".jpg,.jpeg", acceptLabel: "JPG, JPEG" },
  "png-to-jpg": { acceptedFormats: ".png", acceptLabel: "PNG" },
  "heic-to-jpg": { acceptedFormats: ".heic,.heif", acceptLabel: "HEIC, HEIF" },
  "webp-to-png": { acceptedFormats: ".webp", acceptLabel: "WEBP" },
  "image-compressor": { acceptedFormats: ".jpg,.jpeg,.png,.webp", acceptLabel: "JPG, PNG, WEBP" },
  // SVG conversion tools
  "svg-to-png": { acceptedFormats: ".svg", acceptLabel: "SVG" },
  // NOTE: New image editing tools (resize, crop, etc.) are handled by ImageEditingInterface, not here
  "svg-to-jpg": { acceptedFormats: ".svg", acceptLabel: "SVG" },
  "svg-to-pdf": { acceptedFormats: ".svg", acceptLabel: "SVG" },
  // Additional PDF tools
  "remove-pdf-pages": { acceptedFormats: ".pdf", acceptLabel: "PDF" },
  "pdf-to-zip": { acceptedFormats: ".pdf", acceptLabel: "PDF" },
  "lock-pdf": { acceptedFormats: ".pdf", acceptLabel: "PDF" },
  "unlock-pdf": { acceptedFormats: ".pdf", acceptLabel: "PDF" },
};

// Utility/Calculator tools
const utilityTools = [
  "age-calculator",
  "percentage-calculator",
  "average-calculator",
  "hours-calculator",
  "credit-card-validator",
  "fake-name-generator",
];

// SEO & Website tools
const seoTools: SeoToolType[] = [
  "backlink-maker",
  "broken-link-checker",
  "website-seo-score",
  "sitemap-generator",
  "robots-txt-generator",
  "url-shortener",
  "page-speed-test",
  "backlink-checker",
  "keyword-research",
  "keyword-density",
  "keyword-difficulty",
  "long-tail-keyword",
  "meta-tag-generator",
];

// Writing & Text tools
const writingTools: WritingToolType[] = [
  "word-counter",
  "text-case-converter",
  "reverse-text",
  "morse-code-translator",
  "invisible-character",
  "grammar-checker",
];

// Financial calculators
const financialCalculators: FinancialToolType[] = [
  "mortgage-calculator",
  "loan-calculator",
  "auto-loan-calculator",
  "interest-calculator",
  "payment-calculator",
  "retirement-calculator",
  "amortization-calculator",
  "savings-calculator",
  "income-tax-calculator",
  "credit-card-payoff-calculator",
  "debt-payoff-calculator",
  "compound-interest-calculator",
];

// Health calculators
const healthCalculators: HealthToolType[] = [
  "bmi-calculator",
  "bmr-calculator",
  "calorie-calculator",
  "body-fat-calculator",
  "tdee-calculator",
  "ideal-weight-calculator",
  "protein-calculator",
  "fat-intake-calculator",
  "one-rep-max-calculator",
  "pregnancy-calculator",
  "ovulation-calculator",
  "target-heart-rate-calculator",
];

// Math calculators
const mathCalculators: MathToolType[] = [
  "scientific-calculator",
  "basic-calculator",
  "percentage-calc",
  "fraction-calculator",
  "quadratic-formula-calculator",
  "area-calculator",
  "volume-calculator",
  "mean-median-mode-calculator",
  "standard-deviation-calculator",
  "probability-calculator",
  "slope-calculator",
  "square-root-calculator",
];

// Online code viewers / editors
const codeViewerEditorTools: CodeViewerEditorToolType[] = [
  "json-viewer",
  "json-editor",
  "html-code-editor",
  "xml-tree-viewer",
  "xpath-tester",
];

// Online formatters
const formatterTools: FormatterToolType[] = [
  "html-strip",
  "html-formatter",
  "line-break-remover",
  "remove-accents",
  "add-line-numbers",
  "string-repeater",
  "left-pad-lines",
  "find-replace-text",
  "delete-whitespace",
  "wrap-words",
  "word-sorter",
  "number-sort",
];

// Encoders & decoders
const encoderDecoderTools: EncoderDecoderToolType[] = [
  "base64-encoder",
  "url-encoder-decoder",
  "json-decoder",
  "html-entities-encode-decode",
];

// Online validators
const validatorTools: ValidatorToolType[] = [
  "mime-file-type-checker",
  "html-validator",
  "json-validator",
  "xml-validator",
  "css-validator",
  "file-difference",
  "javascript-validator",
];

// Code minifiers / beautifiers
const minifierBeautifierTools: MinifierBeautifierToolType[] = [
  "css-minify",
  "minify-javascript",
  "json-formatter",
  "sql-formatter",
  "javascript-beautifier",
  "css-beautifier",
  "unminify-html",
  "unminify-css",
  "unminify-javascript",
  "xml-formatter",
  "xml-minifier",
];

// Converter tools (number systems, case, and other converters)
const converterTools: ConverterToolType[] = [
  "binary-to-decimal",
  "decimal-to-binary",
  "binary-to-hex",
  "octal-to-decimal",
  "case-converter",
  "hex-to-binary",
  "hex-to-decimal",
  "decimal-to-hex",
  "table-to-div-converter",
  "number-to-words",
  "unix-epoch-to-timestamp",
  "remove-duplicate-lines",
  "reverse-text-numbers",
  "json-to-csv-converter",
  "json-to-xml-converter",
  "binary-to-text-converter",
  "string-to-hex-converter",
  "hex-to-string-converter",
  "xml-to-json-converter",
  "hex-to-ascii-converter",
  "csv-to-json-converter",
  "hex-to-octal-converter",
  "binary-to-octal-converter",
  "decimal-to-octal-converter",
  "octal-to-binary-converter",
  "octal-to-hex-converter",
  "text-to-binary",
  "text-to-ascii",
  "text-to-barcode-generator",
  "string-to-json",
  "text-to-link-converter",
  "unicode-converter",
  "ascii-to-text",
  "time-zone-converter",
  "hex-to-rgb-converter",
  "hex-to-pantone-converter",
  "rgb-to-pantone-converter",
  "cmyk-to-pantone-converter",
  "cmyk-to-rgb-converter",
  "less-to-css-converter",
  "png-to-jpg-converter",
  "seconds-to-hms-converter",
  "ip-to-hex-converter",
  "hex-to-cmyk-converter",
  "decimal-to-roman-numerals",
  "hsv-to-rgb-converter",
  "hsl-to-rgb-converter",
  "hex-to-hsl-converter",
  "hex-to-hsv-converter",
];

// Image editing tools (new)
const imageEditingTools: ImageEditingToolType[] = [
  "resize-image",
  "crop-image",
  "compress-to-size",
  "jpg-to-webp",
  "png-to-webp",
  "webp-to-jpg",
  "rotate-image",
  "image-to-grayscale",
  "image-border-frame",
];

// Other/Utility calculators
const otherCalculators: OtherToolType[] = [
  "date-calculator",
  "time-calculator",
  "gpa-calculator",
  "fuel-cost-calculator",
  "tip-calculator",
  "unit-conversion-calculator",
  "concrete-calculator",
  "roofing-calculator",
  "tile-calculator",
  "gas-mileage-calculator",
  "voltage-calculator",
  "password-generator",
];

const ToolPage = () => {
  const { toolId } = useParams();
  const navigate = useNavigate();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  // Find the tool from our data
  const tool = allTools.find(t => t.id === toolId);
  const category = categories.find(c => c.id === tool?.categoryId);
  
  // Scroll to top and initial meta tags (ArticleContent will override if data exists)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [toolId]);
  
  // Get related tools from the same category
  const relatedTools = category?.tools.filter(t => t.id !== toolId).slice(0, 6) || [];

  // Handle navigation with smooth scroll to top
  const handleToolClick = (href: string) => {
    setIsDrawerOpen(false);
    
    if (href.startsWith("http")) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }
    
    // Small delay to allow drawer to close smoothly
    setTimeout(() => {
      navigate(href);
    }, 150);
  };

  // Shared Related Tools content component
  const RelatedToolsList = () => (
    <div className="space-y-2">
      {relatedTools.map((relatedTool) => {
        const RelatedIcon = relatedTool.icon;
        return (
          <button
            key={relatedTool.id}
            onClick={() => handleToolClick(relatedTool.href)}
            className="group flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-all duration-200 w-full text-left animate-fade-in"
          >
            <div className={`w-10 h-10 rounded-lg bg-${category?.color || 'primary'}/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-200`}>
              <RelatedIcon className={`w-5 h-5 text-${category?.color || 'primary'}`} />
            </div>
            <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
              {relatedTool.name}
            </span>
          </button>
        );
      })}
      <Link 
        to={`/#${category?.id}`}
        onClick={() => setIsDrawerOpen(false)}
        className="block text-center text-sm text-primary hover:underline py-3 mt-2 border-t border-border"
      >
        View All {category?.name} Tools
      </Link>
    </div>
  );
  
  // Check if this tool has API integration
  const hasFileApi = toolId && toolId in fileToolsConfig;
  const fileToolConfig = hasFileApi ? fileToolsConfig[toolId as keyof typeof fileToolsConfig] : null;
  const hasUtilityApi = toolId && utilityTools.includes(toolId);
  const hasSeoApi = toolId && seoTools.includes(toolId as SeoToolType);
  const hasWritingApi = toolId && writingTools.includes(toolId as WritingToolType);
  const hasFinancialCalc = toolId && financialCalculators.includes(toolId as FinancialToolType);
  const hasHealthCalc = toolId && healthCalculators.includes(toolId as HealthToolType);
  const hasMathCalc = toolId && mathCalculators.includes(toolId as MathToolType);
  const hasOtherCalc = toolId && otherCalculators.includes(toolId as OtherToolType);
  const hasConverter = toolId && converterTools.includes(toolId as ConverterToolType);
  const hasMinifierBeautifier = toolId && minifierBeautifierTools.includes(toolId as MinifierBeautifierToolType);
  const hasValidator = toolId && validatorTools.includes(toolId as ValidatorToolType);
  const hasFormatter = toolId && formatterTools.includes(toolId as FormatterToolType);
  const hasCodeViewerEditor = toolId && codeViewerEditorTools.includes(toolId as CodeViewerEditorToolType);
  const hasEncoderDecoder = toolId && encoderDecoderTools.includes(toolId as EncoderDecoderToolType);
  const hasImageEditing = toolId && imageEditingTools.includes(toolId as ImageEditingToolType);
  const hasMergePdf = toolId === "merge-pdf";

  const generativeTools: GenerativeToolType[] = ["title-generator", "thesis-generator", "plot-generator"];
  const localTextTools: LocalTextToolType[] = ["text-summarizer", "spell-checker", "online-text-editor"];
  const designTools: DesignToolType[] = ["logo-maker", "flyer-maker", "poster-maker", "invitation-maker", "business-card-maker", "meme-generator"];
  
  const hasGenerativeTool = toolId && generativeTools.includes(toolId as GenerativeToolType);
  const hasLocalTextTool = toolId && localTextTools.includes(toolId as LocalTextToolType);
  const hasDesignTool = toolId && designTools.includes(toolId as DesignToolType);
  const hasResumeBuilder = toolId === "resume-builder";
  
  if (!tool) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold mb-4">Tool not found</h1>
        <Button onClick={() => navigate("/")}>Go back home</Button>
      </div>
    );
  }

  const handleShare = async () => {
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: tool.name,
          text: `Check out this free tool: ${tool.name} on THEDAPACHECKER!`,
          url: url,
        });
        return;
      } catch (err) {
        // If the user dismissed the share modal, don't show an error toast
        console.log("Share skipped or failed:", err);
      }
    }
    
    // Fallback if browser doesn't support native sharing
    navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard!");
  };

  const toolTitle = `${tool.name} - ${category?.name || 'ToolHub'}`;
  const toolDescription = `Free online ${tool.name.toLowerCase()} - fast, easy, and secure. Part of the ${category?.name || 'ToolHub'} suite.`;

  const Icon = tool.icon;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO 
        title={toolTitle}
        description={toolDescription}
      />
      <Header />
      
      <main className="pt-24 pb-20">
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 mb-8">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            <Link to={`/#${category?.id}`} className="hover:text-primary transition-colors">{category?.name}</Link>
            <span>/</span>
            <span className="text-foreground">{tool.name}</span>
          </nav>
        </div>

        {/* Tool Header */}
        <div className="container mx-auto px-4 mb-12">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className={`w-20 h-20 rounded-2xl bg-${category?.color || 'primary'}/10 flex items-center justify-center`}>
              <Icon className={`w-10 h-10 text-${category?.color || 'primary'}`} />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">{tool.name}</h1>
              <p className="text-muted-foreground text-lg">
                Free online {tool.name.toLowerCase()} - fast, easy, and secure.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="rounded-full">
                <Heart className="w-5 h-5" />
              </Button>
              <Button onClick={handleShare} variant="ghost" size="icon" className="rounded-full hover:bg-primary/20 hover:text-primary transition-colors">
                <Share2 className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content with Right Sidebar */}
        <div className="container mx-auto px-4 mb-16">
          <div className="flex gap-6">
            {/* Main Tool Area */}
            <div className="flex-1 min-w-0">
              {/* Tool Interface */}
              <div className="mb-16">
                {hasFileApi && fileToolConfig ? (
                  <PdfToolInterface
                    toolId={toolId as "split-pdf" | "compress-pdf" | "pdf-to-word" | "word-to-pdf" | "pdf-to-jpg" | "jpg-to-pdf" | "jpg-to-png" | "png-to-jpg" | "heic-to-jpg" | "webp-to-png" | "image-compressor" | "svg-to-png" | "svg-to-jpg" | "svg-to-pdf" | "remove-pdf-pages" | "pdf-to-zip" | "lock-pdf" | "unlock-pdf"}
                    toolName={tool.name}
                    acceptedFormats={fileToolConfig.acceptedFormats}
                    acceptLabel={fileToolConfig.acceptLabel}
                  />
                ) : hasMergePdf ? (
                  <MergePdfInterface />
                ) : hasUtilityApi ? (
                  <UtilityToolInterface
                    toolId={toolId as "age-calculator" | "percentage-calculator" | "average-calculator" | "hours-calculator" | "credit-card-validator" | "fake-name-generator"}
                    toolName={tool.name}
                  />
                ) : hasSeoApi ? (
                  <SeoToolInterface
                    toolId={toolId as SeoToolType}
                    toolName={tool.name}
                  />
                ) : hasWritingApi ? (
                  <WritingToolInterface
                    toolId={toolId as WritingToolType}
                    toolName={tool.name}
                  />
                ) : hasFinancialCalc ? (
                  <FinancialCalculator
                    toolId={toolId as FinancialToolType}
                    toolName={tool.name}
                  />
                ) : hasHealthCalc ? (
                  <HealthCalculator
                    toolId={toolId as HealthToolType}
                    toolName={tool.name}
                  />
                ) : hasMathCalc ? (
                  <MathCalculator
                    toolId={toolId as MathToolType}
                    toolName={tool.name}
                  />
                ) : hasOtherCalc ? (
                  <OtherCalculator
                    toolId={toolId as OtherToolType}
                    toolName={tool.name}
                  />
                ) : hasConverter ? (
                  <ConverterToolInterface
                    toolId={toolId as ConverterToolType}
                    toolName={tool.name}
                  />
                ) : hasMinifierBeautifier ? (
                  <MinifierBeautifierInterface
                    toolId={toolId as MinifierBeautifierToolType}
                    toolName={tool.name}
                  />
                ) : hasValidator ? (
                  <ValidatorsInterface
                    toolId={toolId as ValidatorToolType}
                    toolName={tool.name}
                  />
                ) : hasFormatter ? (
                  <FormattersInterface
                    toolId={toolId as FormatterToolType}
                    toolName={tool.name}
                  />
                ) : hasCodeViewerEditor ? (
                  <CodeViewersEditorsInterface
                    toolId={toolId as CodeViewerEditorToolType}
                    toolName={tool.name}
                  />
                ) : hasEncoderDecoder ? (
                  <EncodersDecodersInterface
                    toolId={toolId as EncoderDecoderToolType}
                    toolName={tool.name}
                  />
                ) : hasGenerativeTool ? (
                  <GenerativeToolInterface
                    toolId={toolId as string}
                    toolName={tool.name}
                  />
                ) : hasLocalTextTool ? (
                  <LocalTextInterface
                    toolId={toolId as string}
                    toolName={tool.name}
                  />
                ) : hasDesignTool ? (
                  <DesignStudioInterface
                    toolId={toolId as string}
                    toolName={tool.name}
                  />
                ) : hasResumeBuilder ? (
                  <ResumeBuilderInterface
                    toolName={tool.name}
                  />
                ) : hasImageEditing ? (
                  <ImageEditingInterface
                    toolId={toolId as ImageEditingToolType}
                    toolName={tool.name}
                  />
                ) : (
                  <div className="bg-card border border-border rounded-3xl p-8 md:p-12 min-h-[400px] flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6 animate-pulse-glow">
                      <Icon className="w-12 h-12 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold text-foreground mb-4">{tool.name}</h2>
                    <p className="text-muted-foreground max-w-md mb-8">
                      This tool interface will be available soon. Connect your backend API to enable full functionality.
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>Coming Soon</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Article Content Section */}
              {toolId && (
                <div className="mb-16">
                  <ArticleContent toolId={toolId} />
                </div>
              )}

              {/* Tool Features */}
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-8">Features</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { title: "Fast & Efficient", description: "Process your files in seconds with our optimized algorithms" },
                    { title: "Secure & Private", description: "Your files are encrypted and deleted after processing" },
                    { title: "No Sign-up Required", description: "Use this tool instantly without creating an account" },
                  ].map((feature, index) => (
                    <div key={index} className="p-6 rounded-2xl bg-secondary/50 border border-border">
                      <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Related Tools Sidebar - Desktop */}
            {relatedTools.length > 0 && (
              <aside className="hidden lg:block w-64 shrink-0">
                <div className="sticky top-28 bg-card border border-border rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-foreground">Related Tools</h3>
                    <Link 
                      to={`/#${category?.id}`}
                      className="text-xs text-primary hover:underline"
                    >
                      View All
                    </Link>
                  </div>
                  <RelatedToolsList />
                </div>
              </aside>
            )}
          </div>
        </div>

        {/* Mobile Related Tools Drawer */}
        {relatedTools.length > 0 && (
          <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
            <SheetTrigger asChild>
              <Button 
                variant="outline" 
                size="lg"
                className="fixed bottom-6 right-6 lg:hidden z-40 rounded-full shadow-lg gap-2"
              >
                <Wrench className="w-5 h-5" />
                Related Tools
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle>Related Tools</SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <RelatedToolsList />
              </div>
            </SheetContent>
          </Sheet>
        )}

      </main>
      
      <Footer />
    </div>
  );
};

export default ToolPage;
