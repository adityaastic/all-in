import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Palmtree, Mail, CreditCard, PaintBucket, ImageIcon, Type, Download, Trash } from "lucide-react";

export type DesignToolType = 
  | "logo-maker"
  | "flyer-maker"
  | "poster-maker"
  | "invitation-maker"
  | "business-card-maker"
  | "meme-generator";

const toolIcons: Record<DesignToolType, React.ElementType> = {
  "logo-maker": PaintBucket,
  "flyer-maker": Palmtree,
  "poster-maker": ImageIcon,
  "invitation-maker": Mail,
  "business-card-maker": CreditCard,
  "meme-generator": ImageIcon,
};

const DesignStudioInterface: React.FC<{ toolId: string; toolName: string }> = ({ toolId, toolName }) => {
  const [text, setText] = useState("Your Design Text");
  const [secondaryText, setSecondaryText] = useState("");
  const [color, setColor] = useState("#4f46e5");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [fontSize, setFontSize] = useState("48");
  const [bgImage, setBgImage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const Icon = toolIcons[toolId as DesignToolType] || PaintBucket;

  const isMeme = toolId === "meme-generator";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Reset and Set dimensions
    canvas.width = 600;
    canvas.height = 400;

    if (bgImage) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Draw background color underneath
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw image stretched to cover
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        drawText(ctx);
      };
      img.src = bgImage;
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawText(ctx);
    }

  }, [text, secondaryText, color, bgColor, fontSize, bgImage, toolId]);

  const drawText = (ctx: CanvasRenderingContext2D) => {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (isMeme) {
      // Meme font
      ctx.font = `bold ${fontSize}px Impact, sans-serif`;
      ctx.fillStyle = color;
      ctx.strokeStyle = "black";
      ctx.lineWidth = parseInt(fontSize) / 10;
      
      // Top Text
      ctx.strokeText(text.toUpperCase(), 300, 50);
      ctx.fillText(text.toUpperCase(), 300, 50);

      // Bottom Text
      if (secondaryText) {
        ctx.strokeText(secondaryText.toUpperCase(), 300, 350);
        ctx.fillText(secondaryText.toUpperCase(), 300, 350);
      }
    } else {
      // Standard design font
      ctx.font = `bold ${fontSize}px Inter, sans-serif`;
      ctx.fillStyle = color;
      ctx.fillText(text, 300, secondaryText ? 180 : 200);

      if (secondaryText) {
        ctx.font = `${parseInt(fontSize)/2}px Inter, sans-serif`;
        ctx.fillStyle = "#64748b";
        ctx.fillText(secondaryText, 300, 240);
      }
    }
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `${toolId}-design.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setBgImage(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">{toolName}</h2>
          <p className="text-sm text-muted-foreground">Adjust your design below and download</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div>
            <Label htmlFor="text">{isMeme ? "Top Text" : "Main Text"}</Label>
            <Input 
              id="text" 
              value={text}
              onChange={e => setText(e.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="secondaryText">{isMeme ? "Bottom Text" : "Slogan / Subtitle"}</Label>
            <Input 
              id="secondaryText" 
              value={secondaryText}
              onChange={e => setSecondaryText(e.target.value)}
              className="mt-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="color">Text Color</Label>
              <div className="flex gap-2 mt-2">
                <Input 
                  id="color" 
                  type="color" 
                  value={color}
                  onChange={e => setColor(e.target.value)}
                  className="w-12 p-1 h-10"
                />
                <Input value={color} readOnly className="flex-1" />
              </div>
            </div>
            {!isMeme && (
              <div>
                <Label htmlFor="bgColor">Background Color</Label>
                <div className="flex gap-2 mt-2">
                  <Input 
                    id="bgColor" 
                    type="color" 
                    value={bgColor}
                    onChange={e => setBgColor(e.target.value)}
                    className="w-12 p-1 h-10"
                  />
                  <Input value={bgColor} readOnly className="flex-1" />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fontSize">Font Size</Label>
              <Input 
                id="fontSize" 
                type="number" 
                value={fontSize}
                onChange={e => setFontSize(e.target.value)}
                className="mt-2"
                min="10"
                max="120"
              />
            </div>
            <div>
              <Label htmlFor="imageUpload">{isMeme ? "Upload Image" : "Background Image"}</Label>
              <Input 
                id="imageUpload" 
                type="file" 
                accept="image/*"
                onChange={handleImageUpload}
                className="mt-2"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Button onClick={handleDownload} className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Download Full Image
            </Button>
            {bgImage && (
              <Button variant="outline" onClick={() => setBgImage(null)}>
                <Trash className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="flex justify-center items-center bg-secondary/20 rounded-xl border border-dashed border-border p-4">
          <canvas 
            ref={canvasRef} 
            className="max-w-full h-auto rounded shadow-sm bg-white"
            style={{ width: "100%", maxWidth: "600px", aspectRatio: "3/2" }}
          ></canvas>
        </div>
      </div>
    </div>
  );
};

export default DesignStudioInterface;
