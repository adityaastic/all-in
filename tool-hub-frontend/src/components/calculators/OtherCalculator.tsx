import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calculator, CheckCircle, Calendar, Clock, GraduationCap, Fuel, Coffee, ArrowLeftRight, Box, Home, Ruler, Zap, KeyRound, Copy } from "lucide-react";
import { toast } from "sonner";
import ResultCard from "./ResultCard";
import ValidationAlert from "./ValidationAlert";
import { useCalculatorValidation, validators } from "./useCalculatorValidation";

export type OtherToolType = 
  | "date-calculator"
  | "time-calculator"
  | "gpa-calculator"
  | "fuel-cost-calculator"
  | "tip-calculator"
  | "unit-conversion-calculator"
  | "concrete-calculator"
  | "roofing-calculator"
  | "tile-calculator"
  | "gas-mileage-calculator"
  | "voltage-calculator"
  | "password-generator";

interface OtherCalculatorProps {
  toolId: OtherToolType;
  toolName: string;
}

const toolIcons: Record<OtherToolType, React.ElementType> = {
  "date-calculator": Calendar,
  "time-calculator": Clock,
  "gpa-calculator": GraduationCap,
  "fuel-cost-calculator": Fuel,
  "tip-calculator": Coffee,
  "unit-conversion-calculator": ArrowLeftRight,
  "concrete-calculator": Box,
  "roofing-calculator": Home,
  "tile-calculator": Ruler,
  "gas-mileage-calculator": Fuel,
  "voltage-calculator": Zap,
  "password-generator": KeyRound,
};

const OtherCalculator: React.FC<OtherCalculatorProps> = ({ toolId, toolName }) => {
  const [result, setResult] = useState<any>(null);
  const { errors, validate, getError, clearErrors } = useCalculatorValidation();
  
  // Common states
  const [date1, setDate1] = useState("");
  const [date2, setDate2] = useState("");
  const [daysToAdd, setDaysToAdd] = useState("");
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");
  const [grades, setGrades] = useState([{ grade: "", credits: "" }]);
  const [distance, setDistance] = useState("");
  const [fuelEfficiency, setFuelEfficiency] = useState("");
  const [fuelPrice, setFuelPrice] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [tipPercent, setTipPercent] = useState("15");
  const [numPeople, setNumPeople] = useState("1");
  const [fromValue, setFromValue] = useState("");
  const [conversionType, setConversionType] = useState("length");
  const [fromUnit, setFromUnit] = useState("m");
  const [toUnit, setToUnit] = useState("ft");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [depth, setDepth] = useState("");
  const [area, setArea] = useState("");
  const [voltage, setVoltage] = useState("");
  const [current, setCurrent] = useState("");
  const [resistance, setResistance] = useState("");
  const [passwordLength, setPasswordLength] = useState("16");
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [gallons, setGallons] = useState("");
  const [miles, setMiles] = useState("");

  const Icon = toolIcons[toolId];

  const addGrade = () => {
    setGrades([...grades, { grade: "", credits: "" }]);
  };

  const updateGrade = (index: number, field: "grade" | "credits", value: string) => {
    const newGrades = [...grades];
    newGrades[index][field] = value;
    setGrades(newGrades);
  };

  const validateInputs = (): boolean => {
    clearErrors();

    switch (toolId) {
      case "date-calculator":
        if (!date2) {
          return validate([
            validators.date(date1, "Start Date"),
            daysToAdd ? validators.validNumber(daysToAdd, "Days to Add") : null,
            !daysToAdd ? { field: "daysToAdd", message: "Enter an end date or days to add/subtract" } : null,
          ]);
        }
        return validate([
          validators.date(date1, "Start Date"),
          validators.date(date2, "End Date"),
        ]);

      case "time-calculator":
        return validate([
          (hours || minutes || seconds) ? null : { field: "time", message: "Enter at least one time value" },
          hours ? validators.nonNegativeNumber(hours, "Hours") : null,
          minutes ? validators.nonNegativeNumber(minutes, "Minutes") : null,
          seconds ? validators.nonNegativeNumber(seconds, "Seconds") : null,
        ]);

      case "gpa-calculator": {
        const validGrades = grades.filter(g => g.grade && g.credits);
        if (validGrades.length === 0) {
          return validate([{ field: "grades", message: "Enter at least one course with grade and credits" }]);
        }
        const gradePoints: Record<string, number> = {
          "A+": 4.0, "A": 4.0, "A-": 3.7,
          "B+": 3.3, "B": 3.0, "B-": 2.7,
          "C+": 2.3, "C": 2.0, "C-": 1.7,
          "D+": 1.3, "D": 1.0, "D-": 0.7,
          "F": 0.0,
        };
        for (let i = 0; i < grades.length; i++) {
          const g = grades[i];
          if (g.grade && !gradePoints.hasOwnProperty(g.grade.toUpperCase())) {
            return validate([{ field: `grade${i}`, message: `Invalid grade "${g.grade}". Use A, B+, C-, etc.` }]);
          }
          if (g.credits && (isNaN(parseFloat(g.credits)) || parseFloat(g.credits) <= 0)) {
            return validate([{ field: `credits${i}`, message: `Credits must be a positive number` }]);
          }
        }
        return true;
      }

      case "fuel-cost-calculator":
        return validate([
          validators.positiveNumber(distance, "Distance"),
          validators.positiveNumber(fuelEfficiency, "Fuel Efficiency"),
          validators.positiveNumber(fuelPrice, "Fuel Price"),
        ]);

      case "tip-calculator":
        return validate([
          validators.positiveNumber(billAmount, "Bill Amount"),
          validators.nonNegativeNumber(tipPercent, "Tip Percentage"),
          validators.positiveNumber(numPeople, "Number of People"),
          validators.integer(numPeople, "Number of People"),
        ]);

      case "unit-conversion-calculator":
        return validate([
          validators.required(fromValue, "Value"),
          validators.validNumber(fromValue, "Value"),
        ]);

      case "concrete-calculator":
        return validate([
          validators.positiveNumber(length, "Length"),
          validators.positiveNumber(width, "Width"),
          validators.positiveNumber(depth, "Depth"),
        ]);

      case "roofing-calculator":
        return validate([
          validators.positiveNumber(area, "Roof Area"),
        ]);

      case "tile-calculator":
        return validate([
          validators.positiveNumber(area, "Room Area"),
          validators.positiveNumber(length, "Tile Length"),
          validators.positiveNumber(width, "Tile Width"),
        ]);

      case "gas-mileage-calculator":
        return validate([
          validators.positiveNumber(miles, "Miles Driven"),
          validators.positiveNumber(gallons, "Gallons Used"),
        ]);

      case "voltage-calculator": {
        const v = parseFloat(voltage) || 0;
        const i = parseFloat(current) || 0;
        const r = parseFloat(resistance) || 0;
        const filledCount = [v, i, r].filter(x => x > 0).length;
        if (filledCount < 2) {
          return validate([{ field: "voltage", message: "Enter at least 2 values to calculate the third" }]);
        }
        return true;
      }

      case "password-generator":
        return validate([
          validators.range(passwordLength, "Password Length", 4, 128),
          (!includeUppercase && !includeLowercase && !includeNumbers && !includeSymbols) 
            ? { field: "charset", message: "Select at least one character type" } 
            : null,
        ]);

      default:
        return true;
    }
  };

  const calculate = () => {
    if (!validateInputs()) return;

    switch (toolId) {
      case "date-calculator": {
        if (date1 && date2) {
          const d1 = new Date(date1);
          const d2 = new Date(date2);
          const diffTime = Math.abs(d2.getTime() - d1.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          const diffWeeks = Math.floor(diffDays / 7);
          const diffMonths = Math.floor(diffDays / 30.44);
          const diffYears = Math.floor(diffDays / 365.25);

          setResult({
            days: diffDays,
            weeks: diffWeeks,
            months: diffMonths,
            years: diffYears,
            hours: diffDays * 24,
            minutes: diffDays * 24 * 60,
          });
        } else if (date1 && daysToAdd) {
          const d = new Date(date1);
          d.setDate(d.getDate() + parseInt(daysToAdd));
          setResult({
            resultDate: d.toLocaleDateString(),
            dayOfWeek: d.toLocaleDateString('en-US', { weekday: 'long' }),
          });
        }
        break;
      }

      case "time-calculator": {
        const h = parseInt(hours) || 0;
        const m = parseInt(minutes) || 0;
        const s = parseInt(seconds) || 0;

        const totalSeconds = h * 3600 + m * 60 + s;
        const totalMinutes = totalSeconds / 60;
        const totalHours = totalSeconds / 3600;

        setResult({
          totalSeconds,
          totalMinutes: totalMinutes.toFixed(2),
          totalHours: totalHours.toFixed(4),
          formatted: `${Math.floor(totalHours)}h ${Math.floor(totalMinutes % 60)}m ${Math.floor(totalSeconds % 60)}s`,
        });
        break;
      }

      case "gpa-calculator": {
        const gradePoints: Record<string, number> = {
          "A+": 4.0, "A": 4.0, "A-": 3.7,
          "B+": 3.3, "B": 3.0, "B-": 2.7,
          "C+": 2.3, "C": 2.0, "C-": 1.7,
          "D+": 1.3, "D": 1.0, "D-": 0.7,
          "F": 0.0,
        };

        let totalPoints = 0;
        let totalCredits = 0;

        grades.forEach(({ grade, credits }) => {
          const upperGrade = grade.toUpperCase();
          const creditNum = parseFloat(credits) || 0;
          if (gradePoints[upperGrade] !== undefined && creditNum > 0) {
            totalPoints += gradePoints[upperGrade] * creditNum;
            totalCredits += creditNum;
          }
        });

        const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;

        setResult({
          gpa: gpa.toFixed(2),
          totalCredits,
          totalGradePoints: totalPoints.toFixed(2),
          letterGrade: gpa >= 3.7 ? "A" : gpa >= 3.3 ? "B+" : gpa >= 3.0 ? "B" : gpa >= 2.7 ? "B-" : gpa >= 2.3 ? "C+" : gpa >= 2.0 ? "C" : "Below C",
        });
        break;
      }

      case "fuel-cost-calculator": {
        const dist = parseFloat(distance) || 0;
        const eff = parseFloat(fuelEfficiency) || 1;
        const price = parseFloat(fuelPrice) || 0;

        const gallonsNeeded = dist / eff;
        const totalCost = gallonsNeeded * price;

        setResult({
          gallonsNeeded: gallonsNeeded.toFixed(2),
          totalCost: "$" + totalCost.toFixed(2),
          costPerMile: "$" + (totalCost / dist).toFixed(3),
        });
        break;
      }

      case "tip-calculator": {
        const bill = parseFloat(billAmount) || 0;
        const tip = parseFloat(tipPercent) || 0;
        const people = parseInt(numPeople) || 1;

        const tipAmount = bill * (tip / 100);
        const totalBill = bill + tipAmount;
        const perPerson = totalBill / people;

        setResult({
          tipAmount: "$" + tipAmount.toFixed(2),
          totalBill: "$" + totalBill.toFixed(2),
          perPerson: "$" + perPerson.toFixed(2),
          tipPerPerson: "$" + (tipAmount / people).toFixed(2),
        });
        break;
      }

      case "unit-conversion-calculator": {
        const val = parseFloat(fromValue) || 0;
        
        const conversions: Record<string, Record<string, number>> = {
          length: {
            "m-ft": 3.28084, "ft-m": 0.3048, "km-mi": 0.621371, "mi-km": 1.60934,
            "cm-in": 0.393701, "in-cm": 2.54, "m-km": 0.001, "km-m": 1000,
          },
          weight: {
            "kg-lb": 2.20462, "lb-kg": 0.453592, "g-oz": 0.035274, "oz-g": 28.3495,
            "kg-g": 1000, "g-kg": 0.001,
          },
          volume: {
            "l-gal": 0.264172, "gal-l": 3.78541, "ml-oz": 0.033814, "oz-ml": 29.5735,
            "l-ml": 1000, "ml-l": 0.001,
          },
        };

        const tempConversions: Record<string, (v: number) => number> = {
          "c-f": (v) => v * 9/5 + 32,
          "f-c": (v) => (v - 32) * 5/9,
          "c-k": (v) => v + 273.15,
          "k-c": (v) => v - 273.15,
        };

        const key = `${fromUnit}-${toUnit}`;
        let converted: number;

        if (conversionType === "temperature") {
          const fn = tempConversions[key];
          if (!fn) {
            setResult({ error: "Invalid temperature conversion. Select different units." });
            return;
          }
          converted = fn(val);
        } else {
          const factor = conversions[conversionType]?.[key];
          if (!factor) {
            setResult({ error: "Invalid conversion. Select different units." });
            return;
          }
          converted = val * factor;
        }

        setResult({
          result: converted.toFixed(6),
          conversion: `${val} ${fromUnit} = ${converted.toFixed(4)} ${toUnit}`,
        });
        break;
      }

      case "concrete-calculator": {
        const l = parseFloat(length) || 0;
        const w = parseFloat(width) || 0;
        const d = parseFloat(depth) || 0;

        const cubicFeet = l * w * (d / 12); // depth in inches
        const cubicYards = cubicFeet / 27;
        const bags40lb = Math.ceil(cubicFeet / 0.45);
        const bags60lb = Math.ceil(cubicFeet / 0.68);
        const bags80lb = Math.ceil(cubicFeet / 0.90);

        setResult({
          cubicFeet: cubicFeet.toFixed(2),
          cubicYards: cubicYards.toFixed(2),
          "40lb bags": bags40lb,
          "60lb bags": bags60lb,
          "80lb bags": bags80lb,
        });
        break;
      }

      case "roofing-calculator": {
        const a = parseFloat(area) || 0;
        
        const squares = a / 100;
        const bundles = Math.ceil(squares * 3);
        const nails = Math.ceil(a * 0.35);

        setResult({
          squareFeet: a,
          roofingSquares: squares.toFixed(2),
          shingleBundles: bundles,
          nailsNeeded: nails,
        });
        break;
      }

      case "tile-calculator": {
        const roomArea = parseFloat(area) || 0;
        const tileL = parseFloat(length) || 12;
        const tileW = parseFloat(width) || 12;

        const tileArea = (tileL * tileW) / 144; // convert sq inches to sq feet
        const tilesNeeded = Math.ceil(roomArea / tileArea);
        const withWaste = Math.ceil(tilesNeeded * 1.10); // 10% waste

        setResult({
          tilesNeeded,
          withWaste: withWaste + " (10% waste)",
          tileArea: tileArea.toFixed(2) + " sq ft each",
        });
        break;
      }

      case "gas-mileage-calculator": {
        const mi = parseFloat(miles) || 0;
        const gal = parseFloat(gallons) || 1;

        const mpg = mi / gal;
        const kpl = mpg * 0.425144;
        const l100km = 235.215 / mpg;

        setResult({
          mpg: mpg.toFixed(2) + " MPG",
          kmPerLiter: kpl.toFixed(2) + " km/L",
          litersPer100km: l100km.toFixed(2) + " L/100km",
        });
        break;
      }

      case "voltage-calculator": {
        const v = parseFloat(voltage) || 0;
        const i = parseFloat(current) || 0;
        const r = parseFloat(resistance) || 0;

        const results: any = {};

        if (i && r && !v) {
          results.voltage = (i * r).toFixed(4) + " V";
          results.power = (i * i * r).toFixed(4) + " W";
        } else if (v && r && !i) {
          results.current = (v / r).toFixed(4) + " A";
          results.power = ((v * v) / r).toFixed(4) + " W";
        } else if (v && i && !r) {
          results.resistance = (v / i).toFixed(4) + " Ω";
          results.power = (v * i).toFixed(4) + " W";
        } else {
          // All three provided, show power
          results.power = (v * i).toFixed(4) + " W";
          results.verifyOhmsLaw = Math.abs(v - i * r) < 0.01 ? "✓ Valid" : "✗ Values don't satisfy Ohm's Law";
        }

        setResult(results);
        break;
      }

      case "password-generator": {
        const len = parseInt(passwordLength) || 16;
        let charset = "";
        
        if (includeLowercase) charset += "abcdefghijklmnopqrstuvwxyz";
        if (includeUppercase) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        if (includeNumbers) charset += "0123456789";
        if (includeSymbols) charset += "!@#$%^&*()_+-=[]{}|;:,.<>?";

        let password = "";
        for (let i = 0; i < len; i++) {
          password += charset.charAt(Math.floor(Math.random() * charset.length));
        }

        setGeneratedPassword(password);
        
        // Strength calculation
        let strength = "Weak";
        let strengthColor = "text-destructive";
        if (len >= 16 && charset.length > 50) {
          strength = "Very Strong";
          strengthColor = "text-green-500";
        } else if (len >= 12 && charset.length > 40) {
          strength = "Strong";
          strengthColor = "text-green-500";
        } else if (len >= 8 && charset.length > 30) {
          strength = "Medium";
          strengthColor = "text-yellow-500";
        }

        setResult({
          password,
          length: len,
          strength,
          characterTypes: [
            includeLowercase && "lowercase",
            includeUppercase && "uppercase",
            includeNumbers && "numbers",
            includeSymbols && "symbols"
          ].filter(Boolean).join(", "),
        });
        break;
      }
    }
  };

  const copyPassword = () => {
    navigator.clipboard.writeText(generatedPassword);
    toast.success("Password copied to clipboard!");
  };

  const renderForm = () => {
    switch (toolId) {
      case "date-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Start Date") ? "text-destructive" : ""}>Start Date</Label>
              <Input 
                type="date" 
                value={date1} 
                onChange={(e) => setDate1(e.target.value)} 
                className={`mt-2 ${getError("Start Date") ? "border-destructive" : ""}`}
              />
              {getError("Start Date") && <p className="text-xs text-destructive mt-1">{getError("Start Date")}</p>}
            </div>
            <div>
              <Label className={getError("End Date") ? "text-destructive" : ""}>End Date (or leave empty to add days)</Label>
              <Input 
                type="date" 
                value={date2} 
                onChange={(e) => setDate2(e.target.value)} 
                className={`mt-2 ${getError("End Date") ? "border-destructive" : ""}`}
              />
              {getError("End Date") && <p className="text-xs text-destructive mt-1">{getError("End Date")}</p>}
            </div>
            {!date2 && (
              <div>
                <Label className={getError("daysToAdd") ? "text-destructive" : ""}>Days to Add/Subtract</Label>
                <Input 
                  type="number" 
                  placeholder="30 or -30" 
                  value={daysToAdd} 
                  onChange={(e) => setDaysToAdd(e.target.value)} 
                  className={`mt-2 ${getError("daysToAdd") ? "border-destructive" : ""}`}
                />
                {getError("daysToAdd") && <p className="text-xs text-destructive mt-1">{getError("daysToAdd")}</p>}
                <p className="text-xs text-muted-foreground mt-1">Use negative numbers to subtract days</p>
              </div>
            )}
          </div>
        );

      case "time-calculator":
        return (
          <div className="space-y-4">
            {getError("time") && <p className="text-sm text-destructive">{getError("time")}</p>}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className={getError("Hours") ? "text-destructive" : ""}>Hours</Label>
                <Input 
                  type="number" 
                  placeholder="2" 
                  value={hours} 
                  onChange={(e) => setHours(e.target.value)} 
                  className={`mt-2 ${getError("Hours") ? "border-destructive" : ""}`}
                />
                {getError("Hours") && <p className="text-xs text-destructive mt-1">{getError("Hours")}</p>}
              </div>
              <div>
                <Label className={getError("Minutes") ? "text-destructive" : ""}>Minutes</Label>
                <Input 
                  type="number" 
                  placeholder="30" 
                  value={minutes} 
                  onChange={(e) => setMinutes(e.target.value)} 
                  className={`mt-2 ${getError("Minutes") ? "border-destructive" : ""}`}
                />
                {getError("Minutes") && <p className="text-xs text-destructive mt-1">{getError("Minutes")}</p>}
              </div>
              <div>
                <Label className={getError("Seconds") ? "text-destructive" : ""}>Seconds</Label>
                <Input 
                  type="number" 
                  placeholder="45" 
                  value={seconds} 
                  onChange={(e) => setSeconds(e.target.value)} 
                  className={`mt-2 ${getError("Seconds") ? "border-destructive" : ""}`}
                />
                {getError("Seconds") && <p className="text-xs text-destructive mt-1">{getError("Seconds")}</p>}
              </div>
            </div>
          </div>
        );

      case "gpa-calculator":
        return (
          <div className="space-y-4">
            {getError("grades") && <p className="text-sm text-destructive mb-2">{getError("grades")}</p>}
            {grades.map((g, i) => (
              <div key={i} className="grid grid-cols-2 gap-4">
                <div>
                  <Label className={getError(`grade${i}`) ? "text-destructive" : ""}>Grade {i + 1}</Label>
                  <Input 
                    type="text" 
                    placeholder="A, B+, C..." 
                    value={g.grade} 
                    onChange={(e) => updateGrade(i, "grade", e.target.value)} 
                    className={`mt-2 ${getError(`grade${i}`) ? "border-destructive" : ""}`}
                  />
                  {getError(`grade${i}`) && <p className="text-xs text-destructive mt-1">{getError(`grade${i}`)}</p>}
                </div>
                <div>
                  <Label className={getError(`credits${i}`) ? "text-destructive" : ""}>Credits</Label>
                  <Input 
                    type="number" 
                    placeholder="3" 
                    value={g.credits} 
                    onChange={(e) => updateGrade(i, "credits", e.target.value)} 
                    className={`mt-2 ${getError(`credits${i}`) ? "border-destructive" : ""}`}
                  />
                  {getError(`credits${i}`) && <p className="text-xs text-destructive mt-1">{getError(`credits${i}`)}</p>}
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={addGrade} className="w-full">
              + Add Course
            </Button>
          </div>
        );

      case "fuel-cost-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Distance") ? "text-destructive" : ""}>Distance (miles)</Label>
              <Input 
                type="number" 
                placeholder="300" 
                value={distance} 
                onChange={(e) => setDistance(e.target.value)} 
                className={`mt-2 ${getError("Distance") ? "border-destructive" : ""}`}
              />
              {getError("Distance") && <p className="text-xs text-destructive mt-1">{getError("Distance")}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Fuel Efficiency") ? "text-destructive" : ""}>Fuel Efficiency (MPG)</Label>
                <Input 
                  type="number" 
                  placeholder="30" 
                  value={fuelEfficiency} 
                  onChange={(e) => setFuelEfficiency(e.target.value)} 
                  className={`mt-2 ${getError("Fuel Efficiency") ? "border-destructive" : ""}`}
                />
                {getError("Fuel Efficiency") && <p className="text-xs text-destructive mt-1">{getError("Fuel Efficiency")}</p>}
              </div>
              <div>
                <Label className={getError("Fuel Price") ? "text-destructive" : ""}>Fuel Price ($/gallon)</Label>
                <Input 
                  type="number" 
                  step="0.01" 
                  placeholder="3.50" 
                  value={fuelPrice} 
                  onChange={(e) => setFuelPrice(e.target.value)} 
                  className={`mt-2 ${getError("Fuel Price") ? "border-destructive" : ""}`}
                />
                {getError("Fuel Price") && <p className="text-xs text-destructive mt-1">{getError("Fuel Price")}</p>}
              </div>
            </div>
          </div>
        );

      case "tip-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Bill Amount") ? "text-destructive" : ""}>Bill Amount ($)</Label>
              <Input 
                type="number" 
                step="0.01" 
                placeholder="50.00" 
                value={billAmount} 
                onChange={(e) => setBillAmount(e.target.value)} 
                className={`mt-2 ${getError("Bill Amount") ? "border-destructive" : ""}`}
              />
              {getError("Bill Amount") && <p className="text-xs text-destructive mt-1">{getError("Bill Amount")}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tip Percentage (%)</Label>
                <Select value={tipPercent} onValueChange={setTipPercent}>
                  <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10%</SelectItem>
                    <SelectItem value="15">15%</SelectItem>
                    <SelectItem value="18">18%</SelectItem>
                    <SelectItem value="20">20%</SelectItem>
                    <SelectItem value="25">25%</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className={getError("Number of People") ? "text-destructive" : ""}>Number of People</Label>
                <Input 
                  type="number" 
                  placeholder="2" 
                  value={numPeople} 
                  onChange={(e) => setNumPeople(e.target.value)} 
                  className={`mt-2 ${getError("Number of People") ? "border-destructive" : ""}`}
                />
                {getError("Number of People") && <p className="text-xs text-destructive mt-1">{getError("Number of People")}</p>}
              </div>
            </div>
          </div>
        );

      case "unit-conversion-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label>Conversion Type</Label>
              <Select value={conversionType} onValueChange={(v) => {
                setConversionType(v);
                // Set default units for each type
                if (v === "length") { setFromUnit("m"); setToUnit("ft"); }
                else if (v === "weight") { setFromUnit("kg"); setToUnit("lb"); }
                else if (v === "volume") { setFromUnit("l"); setToUnit("gal"); }
                else if (v === "temperature") { setFromUnit("c"); setToUnit("f"); }
              }}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="length">Length</SelectItem>
                  <SelectItem value="weight">Weight</SelectItem>
                  <SelectItem value="volume">Volume</SelectItem>
                  <SelectItem value="temperature">Temperature</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className={getError("Value") ? "text-destructive" : ""}>Value</Label>
              <Input 
                type="number" 
                placeholder="100" 
                value={fromValue} 
                onChange={(e) => setFromValue(e.target.value)} 
                className={`mt-2 ${getError("Value") ? "border-destructive" : ""}`}
              />
              {getError("Value") && <p className="text-xs text-destructive mt-1">{getError("Value")}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>From</Label>
                <Select value={fromUnit} onValueChange={setFromUnit}>
                  <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {conversionType === "length" && (
                      <>
                        <SelectItem value="m">Meters</SelectItem>
                        <SelectItem value="ft">Feet</SelectItem>
                        <SelectItem value="km">Kilometers</SelectItem>
                        <SelectItem value="mi">Miles</SelectItem>
                        <SelectItem value="cm">Centimeters</SelectItem>
                        <SelectItem value="in">Inches</SelectItem>
                      </>
                    )}
                    {conversionType === "weight" && (
                      <>
                        <SelectItem value="kg">Kilograms</SelectItem>
                        <SelectItem value="lb">Pounds</SelectItem>
                        <SelectItem value="g">Grams</SelectItem>
                        <SelectItem value="oz">Ounces</SelectItem>
                      </>
                    )}
                    {conversionType === "volume" && (
                      <>
                        <SelectItem value="l">Liters</SelectItem>
                        <SelectItem value="gal">Gallons</SelectItem>
                        <SelectItem value="ml">Milliliters</SelectItem>
                        <SelectItem value="oz">Fluid Ounces</SelectItem>
                      </>
                    )}
                    {conversionType === "temperature" && (
                      <>
                        <SelectItem value="c">Celsius</SelectItem>
                        <SelectItem value="f">Fahrenheit</SelectItem>
                        <SelectItem value="k">Kelvin</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>To</Label>
                <Select value={toUnit} onValueChange={setToUnit}>
                  <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {conversionType === "length" && (
                      <>
                        <SelectItem value="m">Meters</SelectItem>
                        <SelectItem value="ft">Feet</SelectItem>
                        <SelectItem value="km">Kilometers</SelectItem>
                        <SelectItem value="mi">Miles</SelectItem>
                        <SelectItem value="cm">Centimeters</SelectItem>
                        <SelectItem value="in">Inches</SelectItem>
                      </>
                    )}
                    {conversionType === "weight" && (
                      <>
                        <SelectItem value="kg">Kilograms</SelectItem>
                        <SelectItem value="lb">Pounds</SelectItem>
                        <SelectItem value="g">Grams</SelectItem>
                        <SelectItem value="oz">Ounces</SelectItem>
                      </>
                    )}
                    {conversionType === "volume" && (
                      <>
                        <SelectItem value="l">Liters</SelectItem>
                        <SelectItem value="gal">Gallons</SelectItem>
                        <SelectItem value="ml">Milliliters</SelectItem>
                        <SelectItem value="oz">Fluid Ounces</SelectItem>
                      </>
                    )}
                    {conversionType === "temperature" && (
                      <>
                        <SelectItem value="c">Celsius</SelectItem>
                        <SelectItem value="f">Fahrenheit</SelectItem>
                        <SelectItem value="k">Kelvin</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case "concrete-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className={getError("Length") ? "text-destructive" : ""}>Length (ft)</Label>
                <Input 
                  type="number" 
                  placeholder="10" 
                  value={length} 
                  onChange={(e) => setLength(e.target.value)} 
                  className={`mt-2 ${getError("Length") ? "border-destructive" : ""}`}
                />
                {getError("Length") && <p className="text-xs text-destructive mt-1">{getError("Length")}</p>}
              </div>
              <div>
                <Label className={getError("Width") ? "text-destructive" : ""}>Width (ft)</Label>
                <Input 
                  type="number" 
                  placeholder="10" 
                  value={width} 
                  onChange={(e) => setWidth(e.target.value)} 
                  className={`mt-2 ${getError("Width") ? "border-destructive" : ""}`}
                />
                {getError("Width") && <p className="text-xs text-destructive mt-1">{getError("Width")}</p>}
              </div>
              <div>
                <Label className={getError("Depth") ? "text-destructive" : ""}>Depth (in)</Label>
                <Input 
                  type="number" 
                  placeholder="4" 
                  value={depth} 
                  onChange={(e) => setDepth(e.target.value)} 
                  className={`mt-2 ${getError("Depth") ? "border-destructive" : ""}`}
                />
                {getError("Depth") && <p className="text-xs text-destructive mt-1">{getError("Depth")}</p>}
              </div>
            </div>
          </div>
        );

      case "roofing-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Roof Area") ? "text-destructive" : ""}>Roof Area (sq ft)</Label>
              <Input 
                type="number" 
                placeholder="2000" 
                value={area} 
                onChange={(e) => setArea(e.target.value)} 
                className={`mt-2 ${getError("Roof Area") ? "border-destructive" : ""}`}
              />
              {getError("Roof Area") && <p className="text-xs text-destructive mt-1">{getError("Roof Area")}</p>}
              <p className="text-xs text-muted-foreground mt-1">Measure the actual roof surface area</p>
            </div>
          </div>
        );

      case "tile-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Room Area") ? "text-destructive" : ""}>Room Area (sq ft)</Label>
              <Input 
                type="number" 
                placeholder="200" 
                value={area} 
                onChange={(e) => setArea(e.target.value)} 
                className={`mt-2 ${getError("Room Area") ? "border-destructive" : ""}`}
              />
              {getError("Room Area") && <p className="text-xs text-destructive mt-1">{getError("Room Area")}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Tile Length") ? "text-destructive" : ""}>Tile Length (in)</Label>
                <Input 
                  type="number" 
                  placeholder="12" 
                  value={length} 
                  onChange={(e) => setLength(e.target.value)} 
                  className={`mt-2 ${getError("Tile Length") ? "border-destructive" : ""}`}
                />
                {getError("Tile Length") && <p className="text-xs text-destructive mt-1">{getError("Tile Length")}</p>}
              </div>
              <div>
                <Label className={getError("Tile Width") ? "text-destructive" : ""}>Tile Width (in)</Label>
                <Input 
                  type="number" 
                  placeholder="12" 
                  value={width} 
                  onChange={(e) => setWidth(e.target.value)} 
                  className={`mt-2 ${getError("Tile Width") ? "border-destructive" : ""}`}
                />
                {getError("Tile Width") && <p className="text-xs text-destructive mt-1">{getError("Tile Width")}</p>}
              </div>
            </div>
          </div>
        );

      case "gas-mileage-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Miles Driven") ? "text-destructive" : ""}>Miles Driven</Label>
                <Input 
                  type="number" 
                  placeholder="300" 
                  value={miles} 
                  onChange={(e) => setMiles(e.target.value)} 
                  className={`mt-2 ${getError("Miles Driven") ? "border-destructive" : ""}`}
                />
                {getError("Miles Driven") && <p className="text-xs text-destructive mt-1">{getError("Miles Driven")}</p>}
              </div>
              <div>
                <Label className={getError("Gallons Used") ? "text-destructive" : ""}>Gallons Used</Label>
                <Input 
                  type="number" 
                  step="0.01" 
                  placeholder="10" 
                  value={gallons} 
                  onChange={(e) => setGallons(e.target.value)} 
                  className={`mt-2 ${getError("Gallons Used") ? "border-destructive" : ""}`}
                />
                {getError("Gallons Used") && <p className="text-xs text-destructive mt-1">{getError("Gallons Used")}</p>}
              </div>
            </div>
          </div>
        );

      case "voltage-calculator":
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Enter any 2 values to calculate the third (Ohm's Law: V = I × R)</p>
            {getError("voltage") && <p className="text-sm text-destructive">{getError("voltage")}</p>}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Voltage (V)</Label>
                <Input 
                  type="number" 
                  placeholder="12" 
                  value={voltage} 
                  onChange={(e) => setVoltage(e.target.value)} 
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Current (A)</Label>
                <Input 
                  type="number" 
                  placeholder="2" 
                  value={current} 
                  onChange={(e) => setCurrent(e.target.value)} 
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Resistance (Ω)</Label>
                <Input 
                  type="number" 
                  placeholder="6" 
                  value={resistance} 
                  onChange={(e) => setResistance(e.target.value)} 
                  className="mt-2"
                />
              </div>
            </div>
          </div>
        );

      case "password-generator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Password Length") ? "text-destructive" : ""}>Password Length</Label>
              <Input 
                type="number" 
                placeholder="16" 
                value={passwordLength} 
                onChange={(e) => setPasswordLength(e.target.value)} 
                className={`mt-2 ${getError("Password Length") ? "border-destructive" : ""}`}
              />
              {getError("Password Length") && <p className="text-xs text-destructive mt-1">{getError("Password Length")}</p>}
              <p className="text-xs text-muted-foreground mt-1">Recommended: 16+ characters for strong security</p>
            </div>
            {getError("charset") && <p className="text-sm text-destructive">{getError("charset")}</p>}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox id="uppercase" checked={includeUppercase} onCheckedChange={(c) => setIncludeUppercase(!!c)} />
                <label htmlFor="uppercase" className="text-sm">Include Uppercase (A-Z)</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="lowercase" checked={includeLowercase} onCheckedChange={(c) => setIncludeLowercase(!!c)} />
                <label htmlFor="lowercase" className="text-sm">Include Lowercase (a-z)</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="numbers" checked={includeNumbers} onCheckedChange={(c) => setIncludeNumbers(!!c)} />
                <label htmlFor="numbers" className="text-sm">Include Numbers (0-9)</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="symbols" checked={includeSymbols} onCheckedChange={(c) => setIncludeSymbols(!!c)} />
                <label htmlFor="symbols" className="text-sm">Include Symbols (!@#$%...)</label>
              </div>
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

    // Special rendering for password generator
    if (toolId === "password-generator" && result.password) {
      return (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-secondary/50 border border-border">
            <div className="flex items-center justify-between gap-4">
              <code className="text-sm font-mono break-all flex-1">{result.password}</code>
              <Button variant="outline" size="sm" onClick={copyPassword}>
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <ResultCard label="Length" value={result.length} />
            <ResultCard 
              label="Strength" 
              value={result.strength} 
              status={result.strength === "Very Strong" || result.strength === "Strong" ? "success" : result.strength === "Weak" ? "error" : undefined}
            />
            <ResultCard label="Character Types" value={result.characterTypes} />
          </div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Object.entries(result).map(([key, value]) => (
          <ResultCard 
            key={key} 
            label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} 
            value={value as string | number} 
            highlight={key === "gpa" || key === "totalCost" || key === "totalBill" || key === "result" || key === "mpg"} 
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
          {toolId === "password-generator" ? (
            <>
              <KeyRound className="w-4 h-4 mr-2" />
              Generate Password
            </>
          ) : (
            <>
              <Calculator className="w-4 h-4 mr-2" />
              Calculate
            </>
          )}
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

export default OtherCalculator;
