import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, CheckCircle, Divide, Plus, BarChart3, TrendingUp, Circle, Box, Percent } from "lucide-react";
import ResultCard from "./ResultCard";
import ValidationAlert from "./ValidationAlert";
import { useCalculatorValidation, validators } from "./useCalculatorValidation";

export type MathToolType = 
  | "scientific-calculator"
  | "basic-calculator"
  | "percentage-calc"
  | "fraction-calculator"
  | "quadratic-formula-calculator"
  | "area-calculator"
  | "volume-calculator"
  | "mean-median-mode-calculator"
  | "standard-deviation-calculator"
  | "probability-calculator"
  | "slope-calculator"
  | "square-root-calculator";

interface MathCalculatorProps {
  toolId: MathToolType;
  toolName: string;
}

const toolIcons: Record<MathToolType, React.ElementType> = {
  "scientific-calculator": Calculator,
  "basic-calculator": Plus,
  "percentage-calc": Percent,
  "fraction-calculator": Divide,
  "quadratic-formula-calculator": TrendingUp,
  "area-calculator": Circle,
  "volume-calculator": Box,
  "mean-median-mode-calculator": BarChart3,
  "standard-deviation-calculator": TrendingUp,
  "probability-calculator": Dice,
  "slope-calculator": TrendingUp,
  "square-root-calculator": Calculator,
};

// Simple Dice icon since it's not in lucide
function Dice(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
      <path d="M16 8h.01"/><path d="M12 12h.01"/><path d="M8 16h.01"/>
    </svg>
  );
}

const MathCalculator: React.FC<MathCalculatorProps> = ({ toolId, toolName }) => {
  const [result, setResult] = useState<any>(null);
  const { errors, validate, getError, clearErrors } = useCalculatorValidation();
  
  // States
  const [expression, setExpression] = useState("");
  const [num1, setNum1] = useState("");
  const [num2, setNum2] = useState("");
  const [operation, setOperation] = useState("add");
  const [numbers, setNumbers] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [c, setC] = useState("");
  const [shape, setShape] = useState("rectangle");
  const [dimension1, setDimension1] = useState("");
  const [dimension2, setDimension2] = useState("");
  const [dimension3, setDimension3] = useState("");
  const [x1, setX1] = useState("");
  const [y1, setY1] = useState("");
  const [x2, setX2] = useState("");
  const [y2, setY2] = useState("");
  const [favorable, setFavorable] = useState("");
  const [total, setTotal] = useState("");
  const [numer1, setNumer1] = useState("");
  const [denom1, setDenom1] = useState("");
  const [numer2, setNumer2] = useState("");
  const [denom2, setDenom2] = useState("");
  const [fractionOp, setFractionOp] = useState("add");

  const Icon = toolIcons[toolId];

  const gcd = (a: number, b: number): number => {
    return b === 0 ? a : gcd(b, a % b);
  };

  const validateInputs = (): boolean => {
    clearErrors();

    switch (toolId) {
      case "scientific-calculator":
        return validate([
          validators.required(expression, "Expression"),
        ]);

      case "basic-calculator":
        return validate([
          validators.required(num1, "First Number"),
          validators.required(num2, "Second Number"),
          validators.validNumber(num1, "First Number"),
          validators.validNumber(num2, "Second Number"),
          operation === "divide" && parseFloat(num2) === 0 
            ? { field: "Second Number", message: "Cannot divide by zero" } 
            : null,
        ]);

      case "percentage-calc":
        return validate([
          validators.required(num1, "First Number"),
          validators.required(num2, "Second Number"),
          validators.validNumber(num1, "First Number"),
          validators.validNumber(num2, "Second Number"),
        ]);

      case "fraction-calculator":
        return validate([
          validators.required(numer1, "First Numerator"),
          validators.required(denom1, "First Denominator"),
          validators.required(numer2, "Second Numerator"),
          validators.required(denom2, "Second Denominator"),
          parseInt(denom1) === 0 ? { field: "First Denominator", message: "Denominator cannot be zero" } : null,
          parseInt(denom2) === 0 ? { field: "Second Denominator", message: "Denominator cannot be zero" } : null,
          fractionOp === "divide" && parseInt(numer2) === 0 
            ? { field: "Second Numerator", message: "Cannot divide by zero" } 
            : null,
        ]);

      case "quadratic-formula-calculator":
        return validate([
          validators.required(a, "Coefficient a"),
          validators.required(b, "Coefficient b"),
          validators.required(c, "Coefficient c"),
          validators.validNumber(a, "Coefficient a"),
          validators.validNumber(b, "Coefficient b"),
          validators.validNumber(c, "Coefficient c"),
          parseFloat(a) === 0 ? { field: "Coefficient a", message: "Coefficient 'a' cannot be zero (not a quadratic equation)" } : null,
        ]);

      case "area-calculator":
      case "volume-calculator":
        return validate([
          validators.positiveNumber(dimension1, "Dimension 1"),
          (shape !== "square" && shape !== "circle" && shape !== "cube" && shape !== "sphere") 
            ? validators.positiveNumber(dimension2, "Dimension 2") 
            : null,
          (shape === "trapezoid" || shape === "rectangular" || shape === "cylinder" || shape === "cone") 
            ? validators.positiveNumber(dimension3, "Dimension 3") 
            : null,
        ]);

      case "mean-median-mode-calculator":
      case "standard-deviation-calculator":
        return validate([
          validators.numberList(numbers, "Numbers"),
        ]);

      case "probability-calculator":
        return validate([
          validators.nonNegativeNumber(favorable, "Favorable Outcomes"),
          validators.positiveNumber(total, "Total Outcomes"),
          parseFloat(favorable) > parseFloat(total) 
            ? { field: "Favorable Outcomes", message: "Favorable outcomes cannot exceed total outcomes" } 
            : null,
        ]);

      case "slope-calculator":
        return validate([
          validators.required(x1, "X₁"),
          validators.required(y1, "Y₁"),
          validators.required(x2, "X₂"),
          validators.required(y2, "Y₂"),
          validators.validNumber(x1, "X₁"),
          validators.validNumber(y1, "Y₁"),
          validators.validNumber(x2, "X₂"),
          validators.validNumber(y2, "Y₂"),
        ]);

      case "square-root-calculator":
        return validate([
          validators.required(num1, "Number"),
          validators.validNumber(num1, "Number"),
        ]);

      default:
        return true;
    }
  };

  const calculate = () => {
    if (!validateInputs()) return;

    switch (toolId) {
      case "basic-calculator": {
        const n1 = parseFloat(num1) || 0;
        const n2 = parseFloat(num2) || 0;
        let res = 0;
        
        switch (operation) {
          case "add": res = n1 + n2; break;
          case "subtract": res = n1 - n2; break;
          case "multiply": res = n1 * n2; break;
          case "divide": res = n2 !== 0 ? n1 / n2 : NaN; break;
          case "power": res = Math.pow(n1, n2); break;
          case "modulo": res = n1 % n2; break;
        }

        setResult({
          result: isNaN(res) ? "Error: Division by zero" : res,
          expression: `${n1} ${operation === "add" ? "+" : operation === "subtract" ? "-" : operation === "multiply" ? "×" : operation === "divide" ? "÷" : operation === "power" ? "^" : "%"} ${n2}`,
        });
        break;
      }

      case "scientific-calculator": {
        try {
          // Safe evaluation with basic math functions
          const sanitized = expression
            .replace(/sin\(/g, 'Math.sin(')
            .replace(/cos\(/g, 'Math.cos(')
            .replace(/tan\(/g, 'Math.tan(')
            .replace(/sqrt\(/g, 'Math.sqrt(')
            .replace(/log\(/g, 'Math.log10(')
            .replace(/ln\(/g, 'Math.log(')
            .replace(/abs\(/g, 'Math.abs(')
            .replace(/π/g, 'Math.PI')
            .replace(/pi/g, 'Math.PI')
            .replace(/e(?![a-z])/g, 'Math.E')
            .replace(/\^/g, '**');

          // Only allow safe characters
          if (!/^[0-9+\-*/().Math\s\w]+$/.test(sanitized)) {
            throw new Error("Invalid expression");
          }

          const res = eval(sanitized);
          setResult({
            result: typeof res === "number" ? (Number.isInteger(res) ? res : res.toFixed(10).replace(/\.?0+$/, '')) : res,
            expression: expression,
          });
        } catch {
          setResult({ error: "Invalid expression. Check syntax and try again." });
        }
        break;
      }

      case "percentage-calc": {
        const n1 = parseFloat(num1) || 0;
        const n2 = parseFloat(num2) || 0;

        if (n2 === 0) {
          setResult({ error: "Second number cannot be zero for percentage calculations" });
          return;
        }

        setResult({
          percentageOf: `${n1}% of ${n2} = ${(n1 / 100) * n2}`,
          whatPercent: `${n1} is ${((n1 / n2) * 100).toFixed(2)}% of ${n2}`,
          percentageChange: `From ${n1} to ${n2} = ${(((n2 - n1) / Math.abs(n1)) * 100).toFixed(2)}%`,
          increase: `${n1} + ${n2}% = ${n1 + (n1 * n2 / 100)}`,
          decrease: `${n1} - ${n2}% = ${n1 - (n1 * n2 / 100)}`,
        });
        break;
      }

      case "fraction-calculator": {
        const n1 = parseInt(numer1) || 0;
        const d1 = parseInt(denom1) || 1;
        const n2 = parseInt(numer2) || 0;
        const d2 = parseInt(denom2) || 1;

        let resNumer = 0, resDenom = 1;

        switch (fractionOp) {
          case "add":
            resNumer = n1 * d2 + n2 * d1;
            resDenom = d1 * d2;
            break;
          case "subtract":
            resNumer = n1 * d2 - n2 * d1;
            resDenom = d1 * d2;
            break;
          case "multiply":
            resNumer = n1 * n2;
            resDenom = d1 * d2;
            break;
          case "divide":
            resNumer = n1 * d2;
            resDenom = d1 * n2;
            break;
        }

        const divisor = gcd(Math.abs(resNumer), Math.abs(resDenom));
        const simplifiedNumer = resNumer / divisor;
        const simplifiedDenom = resDenom / divisor;

        setResult({
          result: `${simplifiedNumer}/${simplifiedDenom}`,
          decimal: (simplifiedNumer / simplifiedDenom).toFixed(6),
          mixed: Math.abs(simplifiedNumer) >= Math.abs(simplifiedDenom)
            ? `${Math.floor(simplifiedNumer / simplifiedDenom)} ${Math.abs(simplifiedNumer % simplifiedDenom)}/${Math.abs(simplifiedDenom)}`
            : `${simplifiedNumer}/${simplifiedDenom}`,
        });
        break;
      }

      case "quadratic-formula-calculator": {
        const aVal = parseFloat(a) || 0;
        const bVal = parseFloat(b) || 0;
        const cVal = parseFloat(c) || 0;

        const discriminant = bVal * bVal - 4 * aVal * cVal;

        if (discriminant < 0) {
          const realPart = (-bVal / (2 * aVal)).toFixed(4);
          const imagPart = (Math.sqrt(-discriminant) / (2 * aVal)).toFixed(4);
          setResult({
            discriminant: discriminant.toFixed(4),
            nature: "Complex roots",
            x1: `${realPart} + ${imagPart}i`,
            x2: `${realPart} - ${imagPart}i`,
          });
        } else {
          const x1Val = (-bVal + Math.sqrt(discriminant)) / (2 * aVal);
          const x2Val = (-bVal - Math.sqrt(discriminant)) / (2 * aVal);
          setResult({
            discriminant: discriminant.toFixed(4),
            nature: discriminant === 0 ? "One real root" : "Two real roots",
            x1: x1Val.toFixed(4),
            x2: x2Val.toFixed(4),
            vertex: `(${(-bVal / (2 * aVal)).toFixed(4)}, ${(cVal - bVal * bVal / (4 * aVal)).toFixed(4)})`,
          });
        }
        break;
      }

      case "area-calculator": {
        const d1 = parseFloat(dimension1) || 0;
        const d2 = parseFloat(dimension2) || 0;
        const d3 = parseFloat(dimension3) || 0;
        let area = 0;

        switch (shape) {
          case "rectangle": area = d1 * d2; break;
          case "square": area = d1 * d1; break;
          case "triangle": area = 0.5 * d1 * d2; break;
          case "circle": area = Math.PI * d1 * d1; break;
          case "trapezoid": area = 0.5 * (d1 + d2) * d3; break;
          case "ellipse": area = Math.PI * d1 * d2; break;
        }

        setResult({
          area: area.toFixed(4),
          shape: shape.charAt(0).toUpperCase() + shape.slice(1),
        });
        break;
      }

      case "volume-calculator": {
        const d1 = parseFloat(dimension1) || 0;
        const d2 = parseFloat(dimension2) || 0;
        const d3 = parseFloat(dimension3) || 0;
        let volume = 0;

        switch (shape) {
          case "cube": volume = d1 * d1 * d1; break;
          case "rectangular": volume = d1 * d2 * d3; break;
          case "sphere": volume = (4 / 3) * Math.PI * d1 * d1 * d1; break;
          case "cylinder": volume = Math.PI * d1 * d1 * d2; break;
          case "cone": volume = (1 / 3) * Math.PI * d1 * d1 * d2; break;
        }

        setResult({
          volume: volume.toFixed(4),
          shape: shape.charAt(0).toUpperCase() + shape.slice(1),
        });
        break;
      }

      case "mean-median-mode-calculator": {
        const nums = numbers.split(",").map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
        
        const sorted = [...nums].sort((a, b) => a - b);
        const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
        const median = nums.length % 2 === 0
          ? (sorted[nums.length / 2 - 1] + sorted[nums.length / 2]) / 2
          : sorted[Math.floor(nums.length / 2)];

        // Mode calculation
        const frequency: Record<number, number> = {};
        let maxFreq = 0;
        nums.forEach(n => {
          frequency[n] = (frequency[n] || 0) + 1;
          maxFreq = Math.max(maxFreq, frequency[n]);
        });
        const modes = Object.keys(frequency)
          .filter(k => frequency[parseFloat(k)] === maxFreq)
          .map(n => parseFloat(n));

        setResult({
          mean: mean.toFixed(4),
          median: median.toFixed(4),
          mode: maxFreq > 1 ? modes.join(", ") : "No mode",
          range: (sorted[sorted.length - 1] - sorted[0]).toFixed(4),
          count: nums.length,
        });
        break;
      }

      case "standard-deviation-calculator": {
        const nums = numbers.split(",").map(n => parseFloat(n.trim())).filter(n => !isNaN(n));

        if (nums.length < 2) {
          setResult({ error: "Please enter at least 2 numbers for standard deviation" });
          return;
        }

        const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
        const variance = nums.reduce((sum, n) => sum + Math.pow(n - mean, 2), 0) / nums.length;
        const stdDev = Math.sqrt(variance);
        const sampleVariance = nums.reduce((sum, n) => sum + Math.pow(n - mean, 2), 0) / (nums.length - 1);
        const sampleStdDev = Math.sqrt(sampleVariance);

        setResult({
          populationStdDev: stdDev.toFixed(4),
          sampleStdDev: sampleStdDev.toFixed(4),
          variance: variance.toFixed(4),
          sampleVariance: sampleVariance.toFixed(4),
          mean: mean.toFixed(4),
        });
        break;
      }

      case "probability-calculator": {
        const fav = parseFloat(favorable) || 0;
        const tot = parseFloat(total) || 1;

        const probability = fav / tot;
        const odds = fav / (tot - fav);

        setResult({
          probability: probability.toFixed(6),
          percentage: (probability * 100).toFixed(2) + "%",
          oddsInFavor: `${fav}:${tot - fav}`,
          oddsAgainst: `${tot - fav}:${fav}`,
          complementary: (1 - probability).toFixed(6),
        });
        break;
      }

      case "slope-calculator": {
        const xA = parseFloat(x1) || 0;
        const yA = parseFloat(y1) || 0;
        const xB = parseFloat(x2) || 0;
        const yB = parseFloat(y2) || 0;

        if (xB === xA) {
          setResult({ 
            slope: "Undefined",
            equation: `x = ${xA}`,
            nature: "Vertical line (undefined slope)",
            distance: Math.abs(yB - yA).toFixed(4),
          });
          return;
        }

        const slope = (yB - yA) / (xB - xA);
        const yIntercept = yA - slope * xA;
        const distance = Math.sqrt(Math.pow(xB - xA, 2) + Math.pow(yB - yA, 2));
        const angle = Math.atan(slope) * (180 / Math.PI);

        setResult({
          slope: slope.toFixed(4),
          yIntercept: yIntercept.toFixed(4),
          equation: `y = ${slope.toFixed(2)}x + ${yIntercept.toFixed(2)}`,
          distance: distance.toFixed(4),
          angle: angle.toFixed(2) + "°",
        });
        break;
      }

      case "square-root-calculator": {
        const n = parseFloat(num1) || 0;

        if (n < 0) {
          setResult({
            squareRoot: `${Math.sqrt(-n).toFixed(6)}i`,
            cubeRoot: (-Math.cbrt(-n)).toFixed(6),
            nature: "Imaginary",
          });
        } else {
          setResult({
            squareRoot: Math.sqrt(n).toFixed(6),
            cubeRoot: Math.cbrt(n).toFixed(6),
            fourthRoot: Math.pow(n, 0.25).toFixed(6),
            squared: (n * n).toFixed(6),
            cubed: (n * n * n).toFixed(6),
          });
        }
        break;
      }
    }
  };

  const renderForm = () => {
    switch (toolId) {
      case "scientific-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Expression") ? "text-destructive" : ""}>Expression</Label>
              <Input 
                type="text" 
                placeholder="e.g., sqrt(16) + sin(45) * 2" 
                value={expression} 
                onChange={(e) => setExpression(e.target.value)} 
                className={`mt-2 font-mono ${getError("Expression") ? "border-destructive" : ""}`}
              />
              {getError("Expression") && <p className="text-xs text-destructive mt-1">{getError("Expression")}</p>}
              <p className="text-xs text-muted-foreground mt-2">
                Supports: sin, cos, tan, sqrt, log, ln, abs, ^, π, e
              </p>
            </div>
          </div>
        );

      case "basic-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className={getError("First Number") ? "text-destructive" : ""}>First Number</Label>
                <Input 
                  type="number" 
                  placeholder="10" 
                  value={num1} 
                  onChange={(e) => setNum1(e.target.value)} 
                  className={`mt-2 ${getError("First Number") ? "border-destructive" : ""}`}
                />
                {getError("First Number") && <p className="text-xs text-destructive mt-1">{getError("First Number")}</p>}
              </div>
              <div>
                <Label>Operation</Label>
                <Select value={operation} onValueChange={setOperation}>
                  <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="add">+ Add</SelectItem>
                    <SelectItem value="subtract">− Subtract</SelectItem>
                    <SelectItem value="multiply">× Multiply</SelectItem>
                    <SelectItem value="divide">÷ Divide</SelectItem>
                    <SelectItem value="power">^ Power</SelectItem>
                    <SelectItem value="modulo">% Modulo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className={getError("Second Number") ? "text-destructive" : ""}>Second Number</Label>
                <Input 
                  type="number" 
                  placeholder="5" 
                  value={num2} 
                  onChange={(e) => setNum2(e.target.value)} 
                  className={`mt-2 ${getError("Second Number") ? "border-destructive" : ""}`}
                />
                {getError("Second Number") && <p className="text-xs text-destructive mt-1">{getError("Second Number")}</p>}
              </div>
            </div>
          </div>
        );

      case "percentage-calc":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("First Number") ? "text-destructive" : ""}>First Number</Label>
                <Input 
                  type="number" 
                  placeholder="25" 
                  value={num1} 
                  onChange={(e) => setNum1(e.target.value)} 
                  className={`mt-2 ${getError("First Number") ? "border-destructive" : ""}`}
                />
                {getError("First Number") && <p className="text-xs text-destructive mt-1">{getError("First Number")}</p>}
              </div>
              <div>
                <Label className={getError("Second Number") ? "text-destructive" : ""}>Second Number</Label>
                <Input 
                  type="number" 
                  placeholder="200" 
                  value={num2} 
                  onChange={(e) => setNum2(e.target.value)} 
                  className={`mt-2 ${getError("Second Number") ? "border-destructive" : ""}`}
                />
                {getError("Second Number") && <p className="text-xs text-destructive mt-1">{getError("Second Number")}</p>}
              </div>
            </div>
          </div>
        );

      case "fraction-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className={getError("First Numerator") || getError("First Denominator") ? "text-destructive" : ""}>
                  First Fraction
                </Label>
                <div className="flex gap-2 items-center">
                  <Input 
                    type="number" 
                    placeholder="1" 
                    value={numer1} 
                    onChange={(e) => setNumer1(e.target.value)} 
                    className={getError("First Numerator") ? "border-destructive" : ""}
                  />
                  <span>/</span>
                  <Input 
                    type="number" 
                    placeholder="2" 
                    value={denom1} 
                    onChange={(e) => setDenom1(e.target.value)} 
                    className={getError("First Denominator") ? "border-destructive" : ""}
                  />
                </div>
                {(getError("First Numerator") || getError("First Denominator")) && (
                  <p className="text-xs text-destructive">{getError("First Numerator") || getError("First Denominator")}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className={getError("Second Numerator") || getError("Second Denominator") ? "text-destructive" : ""}>
                  Second Fraction
                </Label>
                <div className="flex gap-2 items-center">
                  <Input 
                    type="number" 
                    placeholder="1" 
                    value={numer2} 
                    onChange={(e) => setNumer2(e.target.value)} 
                    className={getError("Second Numerator") ? "border-destructive" : ""}
                  />
                  <span>/</span>
                  <Input 
                    type="number" 
                    placeholder="4" 
                    value={denom2} 
                    onChange={(e) => setDenom2(e.target.value)} 
                    className={getError("Second Denominator") ? "border-destructive" : ""}
                  />
                </div>
                {(getError("Second Numerator") || getError("Second Denominator")) && (
                  <p className="text-xs text-destructive">{getError("Second Numerator") || getError("Second Denominator")}</p>
                )}
              </div>
            </div>
            <div>
              <Label>Operation</Label>
              <Select value={fractionOp} onValueChange={setFractionOp}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="add">+ Add</SelectItem>
                  <SelectItem value="subtract">− Subtract</SelectItem>
                  <SelectItem value="multiply">× Multiply</SelectItem>
                  <SelectItem value="divide">÷ Divide</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case "quadratic-formula-calculator":
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Solve ax² + bx + c = 0</p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className={getError("Coefficient a") ? "text-destructive" : ""}>a (coefficient)</Label>
                <Input 
                  type="number" 
                  placeholder="1" 
                  value={a} 
                  onChange={(e) => setA(e.target.value)} 
                  className={`mt-2 ${getError("Coefficient a") ? "border-destructive" : ""}`}
                />
                {getError("Coefficient a") && <p className="text-xs text-destructive mt-1">{getError("Coefficient a")}</p>}
              </div>
              <div>
                <Label className={getError("Coefficient b") ? "text-destructive" : ""}>b (coefficient)</Label>
                <Input 
                  type="number" 
                  placeholder="-5" 
                  value={b} 
                  onChange={(e) => setB(e.target.value)} 
                  className={`mt-2 ${getError("Coefficient b") ? "border-destructive" : ""}`}
                />
                {getError("Coefficient b") && <p className="text-xs text-destructive mt-1">{getError("Coefficient b")}</p>}
              </div>
              <div>
                <Label className={getError("Coefficient c") ? "text-destructive" : ""}>c (constant)</Label>
                <Input 
                  type="number" 
                  placeholder="6" 
                  value={c} 
                  onChange={(e) => setC(e.target.value)} 
                  className={`mt-2 ${getError("Coefficient c") ? "border-destructive" : ""}`}
                />
                {getError("Coefficient c") && <p className="text-xs text-destructive mt-1">{getError("Coefficient c")}</p>}
              </div>
            </div>
          </div>
        );

      case "area-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label>Shape</Label>
              <Select value={shape} onValueChange={setShape}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="rectangle">Rectangle</SelectItem>
                  <SelectItem value="square">Square</SelectItem>
                  <SelectItem value="triangle">Triangle</SelectItem>
                  <SelectItem value="circle">Circle</SelectItem>
                  <SelectItem value="trapezoid">Trapezoid</SelectItem>
                  <SelectItem value="ellipse">Ellipse</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Dimension 1") ? "text-destructive" : ""}>
                  {shape === "circle" ? "Radius" : shape === "square" ? "Side" : shape === "ellipse" ? "Semi-major axis" : "Length/Base 1"}
                </Label>
                <Input 
                  type="number" 
                  placeholder="10" 
                  value={dimension1} 
                  onChange={(e) => setDimension1(e.target.value)} 
                  className={`mt-2 ${getError("Dimension 1") ? "border-destructive" : ""}`}
                />
                {getError("Dimension 1") && <p className="text-xs text-destructive mt-1">{getError("Dimension 1")}</p>}
              </div>
              {(shape !== "square" && shape !== "circle") && (
                <div>
                  <Label className={getError("Dimension 2") ? "text-destructive" : ""}>
                    {shape === "trapezoid" ? "Base 2" : shape === "ellipse" ? "Semi-minor axis" : "Width/Height"}
                  </Label>
                  <Input 
                    type="number" 
                    placeholder="5" 
                    value={dimension2} 
                    onChange={(e) => setDimension2(e.target.value)} 
                    className={`mt-2 ${getError("Dimension 2") ? "border-destructive" : ""}`}
                  />
                  {getError("Dimension 2") && <p className="text-xs text-destructive mt-1">{getError("Dimension 2")}</p>}
                </div>
              )}
            </div>
            {shape === "trapezoid" && (
              <div>
                <Label className={getError("Dimension 3") ? "text-destructive" : ""}>Height</Label>
                <Input 
                  type="number" 
                  placeholder="8" 
                  value={dimension3} 
                  onChange={(e) => setDimension3(e.target.value)} 
                  className={`mt-2 ${getError("Dimension 3") ? "border-destructive" : ""}`}
                />
                {getError("Dimension 3") && <p className="text-xs text-destructive mt-1">{getError("Dimension 3")}</p>}
              </div>
            )}
          </div>
        );

      case "volume-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label>Shape</Label>
              <Select value={shape} onValueChange={setShape}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cube">Cube</SelectItem>
                  <SelectItem value="rectangular">Rectangular Prism</SelectItem>
                  <SelectItem value="sphere">Sphere</SelectItem>
                  <SelectItem value="cylinder">Cylinder</SelectItem>
                  <SelectItem value="cone">Cone</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Dimension 1") ? "text-destructive" : ""}>
                  {shape === "cube" ? "Side" : shape === "sphere" ? "Radius" : shape === "cylinder" || shape === "cone" ? "Radius" : "Length"}
                </Label>
                <Input 
                  type="number" 
                  placeholder="10" 
                  value={dimension1} 
                  onChange={(e) => setDimension1(e.target.value)} 
                  className={`mt-2 ${getError("Dimension 1") ? "border-destructive" : ""}`}
                />
                {getError("Dimension 1") && <p className="text-xs text-destructive mt-1">{getError("Dimension 1")}</p>}
              </div>
              {(shape !== "cube" && shape !== "sphere") && (
                <div>
                  <Label className={getError("Dimension 2") ? "text-destructive" : ""}>
                    {shape === "cylinder" || shape === "cone" ? "Height" : "Width"}
                  </Label>
                  <Input 
                    type="number" 
                    placeholder="5" 
                    value={dimension2} 
                    onChange={(e) => setDimension2(e.target.value)} 
                    className={`mt-2 ${getError("Dimension 2") ? "border-destructive" : ""}`}
                  />
                  {getError("Dimension 2") && <p className="text-xs text-destructive mt-1">{getError("Dimension 2")}</p>}
                </div>
              )}
            </div>
            {shape === "rectangular" && (
              <div>
                <Label className={getError("Dimension 3") ? "text-destructive" : ""}>Height</Label>
                <Input 
                  type="number" 
                  placeholder="8" 
                  value={dimension3} 
                  onChange={(e) => setDimension3(e.target.value)} 
                  className={`mt-2 ${getError("Dimension 3") ? "border-destructive" : ""}`}
                />
                {getError("Dimension 3") && <p className="text-xs text-destructive mt-1">{getError("Dimension 3")}</p>}
              </div>
            )}
          </div>
        );

      case "mean-median-mode-calculator":
      case "standard-deviation-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Numbers") ? "text-destructive" : ""}>Numbers (comma-separated)</Label>
              <Input 
                type="text" 
                placeholder="1, 2, 3, 4, 5, 6, 7, 8, 9, 10" 
                value={numbers} 
                onChange={(e) => setNumbers(e.target.value)} 
                className={`mt-2 ${getError("Numbers") ? "border-destructive" : ""}`}
              />
              {getError("Numbers") && <p className="text-xs text-destructive mt-1">{getError("Numbers")}</p>}
              <p className="text-xs text-muted-foreground mt-1">Enter numbers separated by commas</p>
            </div>
          </div>
        );

      case "probability-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Favorable Outcomes") ? "text-destructive" : ""}>Favorable Outcomes</Label>
                <Input 
                  type="number" 
                  placeholder="3" 
                  value={favorable} 
                  onChange={(e) => setFavorable(e.target.value)} 
                  className={`mt-2 ${getError("Favorable Outcomes") ? "border-destructive" : ""}`}
                />
                {getError("Favorable Outcomes") && <p className="text-xs text-destructive mt-1">{getError("Favorable Outcomes")}</p>}
              </div>
              <div>
                <Label className={getError("Total Outcomes") ? "text-destructive" : ""}>Total Outcomes</Label>
                <Input 
                  type="number" 
                  placeholder="10" 
                  value={total} 
                  onChange={(e) => setTotal(e.target.value)} 
                  className={`mt-2 ${getError("Total Outcomes") ? "border-destructive" : ""}`}
                />
                {getError("Total Outcomes") && <p className="text-xs text-destructive mt-1">{getError("Total Outcomes")}</p>}
              </div>
            </div>
          </div>
        );

      case "slope-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("X₁") ? "text-destructive" : ""}>X₁</Label>
                <Input 
                  type="number" 
                  placeholder="1" 
                  value={x1} 
                  onChange={(e) => setX1(e.target.value)} 
                  className={`mt-2 ${getError("X₁") ? "border-destructive" : ""}`}
                />
                {getError("X₁") && <p className="text-xs text-destructive mt-1">{getError("X₁")}</p>}
              </div>
              <div>
                <Label className={getError("Y₁") ? "text-destructive" : ""}>Y₁</Label>
                <Input 
                  type="number" 
                  placeholder="2" 
                  value={y1} 
                  onChange={(e) => setY1(e.target.value)} 
                  className={`mt-2 ${getError("Y₁") ? "border-destructive" : ""}`}
                />
                {getError("Y₁") && <p className="text-xs text-destructive mt-1">{getError("Y₁")}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("X₂") ? "text-destructive" : ""}>X₂</Label>
                <Input 
                  type="number" 
                  placeholder="4" 
                  value={x2} 
                  onChange={(e) => setX2(e.target.value)} 
                  className={`mt-2 ${getError("X₂") ? "border-destructive" : ""}`}
                />
                {getError("X₂") && <p className="text-xs text-destructive mt-1">{getError("X₂")}</p>}
              </div>
              <div>
                <Label className={getError("Y₂") ? "text-destructive" : ""}>Y₂</Label>
                <Input 
                  type="number" 
                  placeholder="6" 
                  value={y2} 
                  onChange={(e) => setY2(e.target.value)} 
                  className={`mt-2 ${getError("Y₂") ? "border-destructive" : ""}`}
                />
                {getError("Y₂") && <p className="text-xs text-destructive mt-1">{getError("Y₂")}</p>}
              </div>
            </div>
          </div>
        );

      case "square-root-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Number") ? "text-destructive" : ""}>Number</Label>
              <Input 
                type="number" 
                placeholder="16" 
                value={num1} 
                onChange={(e) => setNum1(e.target.value)} 
                className={`mt-2 ${getError("Number") ? "border-destructive" : ""}`}
              />
              {getError("Number") && <p className="text-xs text-destructive mt-1">{getError("Number")}</p>}
              <p className="text-xs text-muted-foreground mt-1">Negative numbers will show imaginary roots</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderResult = () => {
    if (!result) return null;

    if (result.error) {
      return <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive">{result.error}</div>;
    }

    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Object.entries(result).map(([key, value]) => (
          <ResultCard 
            key={key} 
            label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} 
            value={value as string | number} 
            highlight={key === "result" || key === "mean" || key === "slope" || key === "area" || key === "volume"} 
          />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-8 md:p-12">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Icon className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">{toolName}</h2>
        </div>

        <ValidationAlert errors={errors} />

        <div className="mb-6">{renderForm()}</div>

        <Button onClick={calculate} variant="hero" className="w-full">
          <Calculator className="w-4 h-4 mr-2" />
          Calculate
        </Button>

        {result && (
          <div className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <h3 className="text-lg font-semibold text-foreground">Results</h3>
            </div>
            {renderResult()}
          </div>
        )}
      </div>
    </div>
  );
};

export default MathCalculator;
