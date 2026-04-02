import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, CheckCircle, Scale, Flame, Apple, Dumbbell, Heart, Baby, Calendar, Target } from "lucide-react";
import ResultCard from "./ResultCard";
import ValidationAlert from "./ValidationAlert";
import { useCalculatorValidation, validators } from "./useCalculatorValidation";

export type HealthToolType = 
  | "bmi-calculator"
  | "bmr-calculator"
  | "calorie-calculator"
  | "body-fat-calculator"
  | "tdee-calculator"
  | "ideal-weight-calculator"
  | "protein-calculator"
  | "fat-intake-calculator"
  | "one-rep-max-calculator"
  | "pregnancy-calculator"
  | "ovulation-calculator"
  | "target-heart-rate-calculator";

interface HealthCalculatorProps {
  toolId: HealthToolType;
  toolName: string;
}

const toolIcons: Record<HealthToolType, React.ElementType> = {
  "bmi-calculator": Scale,
  "bmr-calculator": Flame,
  "calorie-calculator": Apple,
  "body-fat-calculator": Scale,
  "tdee-calculator": Flame,
  "ideal-weight-calculator": Target,
  "protein-calculator": Dumbbell,
  "fat-intake-calculator": Apple,
  "one-rep-max-calculator": Dumbbell,
  "pregnancy-calculator": Baby,
  "ovulation-calculator": Calendar,
  "target-heart-rate-calculator": Heart,
};

const HealthCalculator: React.FC<HealthCalculatorProps> = ({ toolId, toolName }) => {
  const [result, setResult] = useState<any>(null);
  const { errors, validate, getError, clearErrors } = useCalculatorValidation();
  
  // Common states
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("male");
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [unit, setUnit] = useState("metric");
  const [neck, setNeck] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [liftWeight, setLiftWeight] = useState("");
  const [reps, setReps] = useState("");
  const [lastPeriod, setLastPeriod] = useState("");
  const [cycleLength, setCycleLength] = useState("28");
  const [goal, setGoal] = useState("maintain");

  const Icon = toolIcons[toolId];

  const validateInputs = (): boolean => {
    clearErrors();

    switch (toolId) {
      case "bmi-calculator":
      case "ideal-weight-calculator":
        return validate([
          validators.positiveNumber(weight, "Weight"),
          validators.positiveNumber(height, "Height"),
          validators.range(weight, "Weight", unit === "metric" ? 20 : 44, unit === "metric" ? 300 : 660),
          validators.range(height, "Height", unit === "metric" ? 100 : 39, unit === "metric" ? 250 : 98),
        ]);

      case "bmr-calculator":
      case "calorie-calculator":
      case "tdee-calculator":
      case "protein-calculator":
      case "fat-intake-calculator":
        return validate([
          validators.positiveNumber(weight, "Weight"),
          validators.positiveNumber(height, "Height"),
          validators.age(age, "Age"),
          validators.range(weight, "Weight", unit === "metric" ? 20 : 44, unit === "metric" ? 300 : 660),
          validators.range(height, "Height", unit === "metric" ? 100 : 39, unit === "metric" ? 250 : 98),
        ]);

      case "body-fat-calculator":
        return validate([
          validators.positiveNumber(weight, "Weight"),
          validators.positiveNumber(height, "Height"),
          validators.positiveNumber(neck, "Neck circumference"),
          validators.positiveNumber(waist, "Waist circumference"),
          gender === "female" ? validators.positiveNumber(hip, "Hip circumference") : null,
          validators.range(neck, "Neck", 20, 60),
          validators.range(waist, "Waist", 40, 200),
        ]);

      case "one-rep-max-calculator":
        return validate([
          validators.positiveNumber(liftWeight, "Weight lifted"),
          validators.positiveNumber(reps, "Repetitions"),
          validators.range(reps, "Repetitions", 1, 30),
        ]);

      case "pregnancy-calculator":
        return validate([
          validators.date(lastPeriod, "Last period date"),
          validators.pastDate(lastPeriod, "Last period date"),
        ]);

      case "ovulation-calculator":
        return validate([
          validators.date(lastPeriod, "Last period date"),
          validators.pastDate(lastPeriod, "Last period date"),
          validators.range(cycleLength, "Cycle length", 21, 45),
        ]);

      case "target-heart-rate-calculator":
        return validate([
          validators.age(age, "Age"),
        ]);

      default:
        return true;
    }
  };

  const calculate = () => {
    if (!validateInputs()) return;

    const w = parseFloat(weight) || 0;
    const h = parseFloat(height) || 0;
    const a = parseFloat(age) || 25;
    const nck = parseFloat(neck) || 0;
    const wst = parseFloat(waist) || 0;
    const hp = parseFloat(hip) || 0;
    const lw = parseFloat(liftWeight) || 0;
    const r = parseFloat(reps) || 0;

    // Convert to metric if needed
    const weightKg = unit === "imperial" ? w * 0.453592 : w;
    const heightCm = unit === "imperial" ? h * 2.54 : h;
    const heightM = heightCm / 100;

    switch (toolId) {
      case "bmi-calculator": {
        const bmi = weightKg / (heightM * heightM);
        let category = "";
        if (bmi < 18.5) category = "Underweight";
        else if (bmi < 25) category = "Normal weight";
        else if (bmi < 30) category = "Overweight";
        else category = "Obese";

        const idealWeightMin = 18.5 * heightM * heightM;
        const idealWeightMax = 24.9 * heightM * heightM;

        setResult({
          bmi: bmi.toFixed(1),
          category,
          idealWeightRange: `${idealWeightMin.toFixed(1)} - ${idealWeightMax.toFixed(1)} kg`,
          healthRisk: bmi < 18.5 || bmi >= 30 ? "Elevated" : "Low",
        });
        break;
      }

      case "bmr-calculator": {
        // Mifflin-St Jeor Equation
        let bmr;
        if (gender === "male") {
          bmr = 10 * weightKg + 6.25 * heightCm - 5 * a + 5;
        } else {
          bmr = 10 * weightKg + 6.25 * heightCm - 5 * a - 161;
        }

        setResult({
          bmr: Math.round(bmr) + " kcal/day",
          hourly: Math.round(bmr / 24) + " kcal/hr",
          weekly: Math.round(bmr * 7) + " kcal/week",
          monthly: Math.round(bmr * 30) + " kcal/month",
        });
        break;
      }

      case "calorie-calculator":
      case "tdee-calculator": {
        // Calculate BMR first
        let bmr;
        if (gender === "male") {
          bmr = 10 * weightKg + 6.25 * heightCm - 5 * a + 5;
        } else {
          bmr = 10 * weightKg + 6.25 * heightCm - 5 * a - 161;
        }

        const activityMultipliers: Record<string, number> = {
          sedentary: 1.2,
          light: 1.375,
          moderate: 1.55,
          active: 1.725,
          veryActive: 1.9,
        };

        const tdee = bmr * activityMultipliers[activityLevel];
        
        let targetCalories = tdee;
        if (goal === "lose") targetCalories = tdee - 500;
        else if (goal === "gain") targetCalories = tdee + 500;

        setResult({
          bmr: Math.round(bmr) + " kcal",
          tdee: Math.round(tdee) + " kcal",
          targetCalories: Math.round(targetCalories) + " kcal",
          protein: Math.round(weightKg * 1.6) + "g",
          carbs: Math.round((targetCalories * 0.5) / 4) + "g",
          fat: Math.round((targetCalories * 0.3) / 9) + "g",
        });
        break;
      }

      case "body-fat-calculator": {
        // US Navy method
        let bodyFat;
        if (gender === "male") {
          bodyFat = 495 / (1.0324 - 0.19077 * Math.log10(wst - nck) + 0.15456 * Math.log10(heightCm)) - 450;
        } else {
          bodyFat = 495 / (1.29579 - 0.35004 * Math.log10(wst + hp - nck) + 0.22100 * Math.log10(heightCm)) - 450;
        }

        if (isNaN(bodyFat) || bodyFat < 0 || bodyFat > 60) {
          setResult({ error: "Invalid measurements. Please check your inputs." });
          return;
        }

        let category = "";
        if (gender === "male") {
          if (bodyFat < 6) category = "Essential fat";
          else if (bodyFat < 14) category = "Athletes";
          else if (bodyFat < 18) category = "Fitness";
          else if (bodyFat < 25) category = "Average";
          else category = "Obese";
        } else {
          if (bodyFat < 14) category = "Essential fat";
          else if (bodyFat < 21) category = "Athletes";
          else if (bodyFat < 25) category = "Fitness";
          else if (bodyFat < 32) category = "Average";
          else category = "Obese";
        }

        const fatMass = (weightKg * bodyFat) / 100;
        const leanMass = weightKg - fatMass;

        setResult({
          bodyFat: bodyFat.toFixed(1) + "%",
          category,
          fatMass: fatMass.toFixed(1) + " kg",
          leanMass: leanMass.toFixed(1) + " kg",
        });
        break;
      }

      case "ideal-weight-calculator": {
        // Multiple formulas
        const devine = gender === "male" 
          ? 50 + 2.3 * ((heightCm / 2.54) - 60)
          : 45.5 + 2.3 * ((heightCm / 2.54) - 60);
        
        const robinson = gender === "male"
          ? 52 + 1.9 * ((heightCm / 2.54) - 60)
          : 49 + 1.7 * ((heightCm / 2.54) - 60);

        const miller = gender === "male"
          ? 56.2 + 1.41 * ((heightCm / 2.54) - 60)
          : 53.1 + 1.36 * ((heightCm / 2.54) - 60);

        const bmiIdeal = 22 * heightM * heightM;

        setResult({
          devineFormula: devine.toFixed(1) + " kg",
          robinsonFormula: robinson.toFixed(1) + " kg",
          millerFormula: miller.toFixed(1) + " kg",
          bmiBasedIdeal: bmiIdeal.toFixed(1) + " kg",
        });
        break;
      }

      case "protein-calculator": {
        const goalMultipliers: Record<string, number> = {
          maintain: 1.6,
          lose: 2.0,
          gain: 1.8,
        };
        
        const activityMultipliers: Record<string, number> = {
          sedentary: 0.8,
          light: 1.0,
          moderate: 1.2,
          active: 1.4,
          veryActive: 1.6,
        };

        const baseProtein = weightKg * goalMultipliers[goal];
        const adjustedProtein = baseProtein * (activityMultipliers[activityLevel] / 1.2);

        setResult({
          dailyProtein: Math.round(adjustedProtein) + "g",
          perMeal3: Math.round(adjustedProtein / 3) + "g",
          perMeal4: Math.round(adjustedProtein / 4) + "g",
          perMeal5: Math.round(adjustedProtein / 5) + "g",
        });
        break;
      }

      case "fat-intake-calculator": {
        // Calculate TDEE first
        let bmr;
        if (gender === "male") {
          bmr = 10 * weightKg + 6.25 * heightCm - 5 * a + 5;
        } else {
          bmr = 10 * weightKg + 6.25 * heightCm - 5 * a - 161;
        }

        const activityMultipliers: Record<string, number> = {
          sedentary: 1.2,
          light: 1.375,
          moderate: 1.55,
          active: 1.725,
          veryActive: 1.9,
        };

        const tdee = bmr * activityMultipliers[activityLevel];
        const minFat = (tdee * 0.20) / 9;
        const maxFat = (tdee * 0.35) / 9;
        const optimalFat = (tdee * 0.25) / 9;

        setResult({
          optimalFatIntake: Math.round(optimalFat) + "g/day",
          minimumFat: Math.round(minFat) + "g/day",
          maximumFat: Math.round(maxFat) + "g/day",
          saturatedFatLimit: Math.round((tdee * 0.10) / 9) + "g/day",
        });
        break;
      }

      case "one-rep-max-calculator": {
        // Brzycki formula
        const oneRM = lw / (1.0278 - 0.0278 * r);
        
        setResult({
          oneRepMax: Math.round(oneRM) + " " + (unit === "imperial" ? "lbs" : "kg"),
          "95%": Math.round(oneRM * 0.95),
          "90%": Math.round(oneRM * 0.90),
          "85%": Math.round(oneRM * 0.85),
          "80%": Math.round(oneRM * 0.80),
          "75%": Math.round(oneRM * 0.75),
          "70%": Math.round(oneRM * 0.70),
        });
        break;
      }

      case "pregnancy-calculator": {
        const lmp = new Date(lastPeriod);
        const dueDate = new Date(lmp);
        dueDate.setDate(dueDate.getDate() + 280);

        const today = new Date();
        const daysPregnant = Math.floor((today.getTime() - lmp.getTime()) / (1000 * 60 * 60 * 24));
        const weeksPregnant = Math.floor(daysPregnant / 7);
        const daysRemaining = daysPregnant % 7;

        if (daysPregnant > 300) {
          setResult({ error: "The date entered is too far in the past. Please enter a more recent date." });
          return;
        }

        const trimester = weeksPregnant < 13 ? "First" : weeksPregnant < 27 ? "Second" : "Third";

        setResult({
          dueDate: dueDate.toLocaleDateString(),
          currentWeek: `${weeksPregnant} weeks, ${daysRemaining} days`,
          trimester,
          daysUntilDue: Math.max(0, 280 - daysPregnant),
        });
        break;
      }

      case "ovulation-calculator": {
        const cycle = parseInt(cycleLength) || 28;
        const lmp = new Date(lastPeriod);
        
        const ovulationDay = new Date(lmp);
        ovulationDay.setDate(ovulationDay.getDate() + cycle - 14);

        const fertileStart = new Date(ovulationDay);
        fertileStart.setDate(fertileStart.getDate() - 5);

        const fertileEnd = new Date(ovulationDay);
        fertileEnd.setDate(fertileEnd.getDate() + 1);

        const nextPeriod = new Date(lmp);
        nextPeriod.setDate(nextPeriod.getDate() + cycle);

        setResult({
          ovulationDate: ovulationDay.toLocaleDateString(),
          fertileWindowStart: fertileStart.toLocaleDateString(),
          fertileWindowEnd: fertileEnd.toLocaleDateString(),
          nextPeriodDate: nextPeriod.toLocaleDateString(),
        });
        break;
      }

      case "target-heart-rate-calculator": {
        const maxHR = 220 - a;
        const restingHR = 70; // Default resting heart rate

        // Using Karvonen formula
        const hrReserve = maxHR - restingHR;

        setResult({
          maxHeartRate: maxHR + " bpm",
          "fatBurn50-60%": `${Math.round(restingHR + hrReserve * 0.5)} - ${Math.round(restingHR + hrReserve * 0.6)} bpm`,
          "cardio60-70%": `${Math.round(restingHR + hrReserve * 0.6)} - ${Math.round(restingHR + hrReserve * 0.7)} bpm`,
          "aerobic70-80%": `${Math.round(restingHR + hrReserve * 0.7)} - ${Math.round(restingHR + hrReserve * 0.8)} bpm`,
          "anaerobic80-90%": `${Math.round(restingHR + hrReserve * 0.8)} - ${Math.round(restingHR + hrReserve * 0.9)} bpm`,
        });
        break;
      }
    }
  };

  const renderForm = () => {
    const showBasicInputs = ["bmi-calculator", "bmr-calculator", "calorie-calculator", "tdee-calculator", "ideal-weight-calculator", "protein-calculator", "fat-intake-calculator", "target-heart-rate-calculator"].includes(toolId);

    if (toolId === "one-rep-max-calculator") {
      return (
        <div className="space-y-4">
          <div>
            <Label>Unit System</Label>
            <Select value={unit} onValueChange={setUnit}>
              <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="metric">Metric (kg)</SelectItem>
                <SelectItem value="imperial">Imperial (lbs)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className={getError("Weight lifted") ? "text-destructive" : ""}>
                Weight Lifted ({unit === "imperial" ? "lbs" : "kg"})
              </Label>
              <Input 
                type="number" 
                placeholder="100" 
                value={liftWeight} 
                onChange={(e) => setLiftWeight(e.target.value)} 
                className={`mt-2 ${getError("Weight lifted") ? "border-destructive" : ""}`}
              />
              {getError("Weight lifted") && <p className="text-xs text-destructive mt-1">{getError("Weight lifted")}</p>}
            </div>
            <div>
              <Label className={getError("Repetitions") ? "text-destructive" : ""}>Repetitions</Label>
              <Input 
                type="number" 
                placeholder="5" 
                value={reps} 
                onChange={(e) => setReps(e.target.value)} 
                className={`mt-2 ${getError("Repetitions") ? "border-destructive" : ""}`}
              />
              {getError("Repetitions") && <p className="text-xs text-destructive mt-1">{getError("Repetitions")}</p>}
            </div>
          </div>
        </div>
      );
    }

    if (toolId === "pregnancy-calculator" || toolId === "ovulation-calculator") {
      return (
        <div className="space-y-4">
          <div>
            <Label className={getError("Last period date") ? "text-destructive" : ""}>First Day of Last Period</Label>
            <Input 
              type="date" 
              value={lastPeriod} 
              onChange={(e) => setLastPeriod(e.target.value)} 
              className={`mt-2 ${getError("Last period date") ? "border-destructive" : ""}`}
            />
            {getError("Last period date") && <p className="text-xs text-destructive mt-1">{getError("Last period date")}</p>}
          </div>
          {toolId === "ovulation-calculator" && (
            <div>
              <Label className={getError("Cycle length") ? "text-destructive" : ""}>Average Cycle Length (days)</Label>
              <Input 
                type="number" 
                placeholder="28" 
                value={cycleLength} 
                onChange={(e) => setCycleLength(e.target.value)} 
                className={`mt-2 ${getError("Cycle length") ? "border-destructive" : ""}`}
              />
              {getError("Cycle length") && <p className="text-xs text-destructive mt-1">{getError("Cycle length")}</p>}
              <p className="text-xs text-muted-foreground mt-1">Normal range: 21-45 days</p>
            </div>
          )}
        </div>
      );
    }

    if (toolId === "body-fat-calculator") {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Gender</Label>
              <Select value={gender} onValueChange={setGender}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className={getError("Height") ? "text-destructive" : ""}>Height (cm)</Label>
              <Input 
                type="number" 
                placeholder="175" 
                value={height} 
                onChange={(e) => setHeight(e.target.value)} 
                className={`mt-2 ${getError("Height") ? "border-destructive" : ""}`}
              />
              {getError("Height") && <p className="text-xs text-destructive mt-1">{getError("Height")}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className={getError("Weight") ? "text-destructive" : ""}>Weight (kg)</Label>
              <Input 
                type="number" 
                placeholder="70" 
                value={weight} 
                onChange={(e) => setWeight(e.target.value)} 
                className={`mt-2 ${getError("Weight") ? "border-destructive" : ""}`}
              />
              {getError("Weight") && <p className="text-xs text-destructive mt-1">{getError("Weight")}</p>}
            </div>
            <div>
              <Label className={getError("Neck circumference") || getError("Neck") ? "text-destructive" : ""}>Neck (cm)</Label>
              <Input 
                type="number" 
                placeholder="38" 
                value={neck} 
                onChange={(e) => setNeck(e.target.value)} 
                className={`mt-2 ${getError("Neck circumference") || getError("Neck") ? "border-destructive" : ""}`}
              />
              {(getError("Neck circumference") || getError("Neck")) && (
                <p className="text-xs text-destructive mt-1">{getError("Neck circumference") || getError("Neck")}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className={getError("Waist circumference") || getError("Waist") ? "text-destructive" : ""}>Waist (cm)</Label>
              <Input 
                type="number" 
                placeholder="85" 
                value={waist} 
                onChange={(e) => setWaist(e.target.value)} 
                className={`mt-2 ${getError("Waist circumference") || getError("Waist") ? "border-destructive" : ""}`}
              />
              {(getError("Waist circumference") || getError("Waist")) && (
                <p className="text-xs text-destructive mt-1">{getError("Waist circumference") || getError("Waist")}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">Measure at navel level</p>
            </div>
            {gender === "female" && (
              <div>
                <Label className={getError("Hip circumference") ? "text-destructive" : ""}>Hip (cm)</Label>
                <Input 
                  type="number" 
                  placeholder="95" 
                  value={hip} 
                  onChange={(e) => setHip(e.target.value)} 
                  className={`mt-2 ${getError("Hip circumference") ? "border-destructive" : ""}`}
                />
                {getError("Hip circumference") && <p className="text-xs text-destructive mt-1">{getError("Hip circumference")}</p>}
              </div>
            )}
          </div>
        </div>
      );
    }

    return showBasicInputs ? (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Unit System</Label>
            <Select value={unit} onValueChange={setUnit}>
              <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="metric">Metric</SelectItem>
                <SelectItem value="imperial">Imperial</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Gender</Label>
            <Select value={gender} onValueChange={setGender}>
              <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className={getError("Weight") ? "text-destructive" : ""}>
              Weight ({unit === "imperial" ? "lbs" : "kg"})
            </Label>
            <Input 
              type="number" 
              placeholder={unit === "imperial" ? "154" : "70"} 
              value={weight} 
              onChange={(e) => setWeight(e.target.value)} 
              className={`mt-2 ${getError("Weight") ? "border-destructive" : ""}`}
            />
            {getError("Weight") && <p className="text-xs text-destructive mt-1">{getError("Weight")}</p>}
          </div>
          <div>
            <Label className={getError("Height") ? "text-destructive" : ""}>
              Height ({unit === "imperial" ? "inches" : "cm"})
            </Label>
            <Input 
              type="number" 
              placeholder={unit === "imperial" ? "69" : "175"} 
              value={height} 
              onChange={(e) => setHeight(e.target.value)} 
              className={`mt-2 ${getError("Height") ? "border-destructive" : ""}`}
            />
            {getError("Height") && <p className="text-xs text-destructive mt-1">{getError("Height")}</p>}
          </div>
        </div>
        {toolId !== "bmi-calculator" && toolId !== "ideal-weight-calculator" && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className={getError("Age") ? "text-destructive" : ""}>Age</Label>
              <Input 
                type="number" 
                placeholder="30" 
                value={age} 
                onChange={(e) => setAge(e.target.value)} 
                className={`mt-2 ${getError("Age") ? "border-destructive" : ""}`}
              />
              {getError("Age") && <p className="text-xs text-destructive mt-1">{getError("Age")}</p>}
            </div>
            {(toolId === "calorie-calculator" || toolId === "tdee-calculator" || toolId === "protein-calculator" || toolId === "fat-intake-calculator") && (
              <div>
                <Label>Activity Level</Label>
                <Select value={activityLevel} onValueChange={setActivityLevel}>
                  <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sedentary">Sedentary</SelectItem>
                    <SelectItem value="light">Light Exercise</SelectItem>
                    <SelectItem value="moderate">Moderate Exercise</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="veryActive">Very Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        )}
        {(toolId === "calorie-calculator" || toolId === "protein-calculator") && (
          <div>
            <Label>Goal</Label>
            <Select value={goal} onValueChange={setGoal}>
              <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="lose">Lose Weight</SelectItem>
                <SelectItem value="maintain">Maintain Weight</SelectItem>
                <SelectItem value="gain">Gain Weight</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    ) : null;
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
            label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).replace(/([0-9]+)/g, ' $1')} 
            value={value as string | number} 
            highlight={key === "bmi" || key === "bmr" || key === "tdee" || key === "oneRepMax" || key === "bodyFat"} 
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

export default HealthCalculator;
