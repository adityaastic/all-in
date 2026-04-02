import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, CheckCircle, AlertCircle, Calculator, User, CreditCard, Clock, Percent, BarChart3, Info } from "lucide-react";
import { toast } from "sonner";

const API_BASE_URL = "https://thedapachecker.com";

type UtilityToolType = 
  | "age-calculator"
  | "percentage-calculator"
  | "average-calculator"
  | "hours-calculator"
  | "credit-card-validator"
  | "fake-name-generator";

interface UtilityToolInterfaceProps {
  toolId: UtilityToolType;
  toolName: string;
}

const toolEndpoints: Record<UtilityToolType, string> = {
  "age-calculator": "/api/v1/utility/age-calculator",
  "percentage-calculator": "/api/v1/utility/percentage-calculator",
  "average-calculator": "/api/v1/utility/average-calculator",
  "hours-calculator": "/api/v1/utility/hours-calculator",
  "credit-card-validator": "/api/v1/utility/credit-card-validator",
  "fake-name-generator": "/api/v1/utility/fake-name-generator",
};

const toolIcons: Record<UtilityToolType, React.ElementType> = {
  "age-calculator": Calculator,
  "percentage-calculator": Percent,
  "average-calculator": BarChart3,
  "hours-calculator": Clock,
  "credit-card-validator": CreditCard,
  "fake-name-generator": User,
};

// Validation helpers
const isValidDate = (dateStr: string): boolean => {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const today = new Date();
  return date <= today && date.getFullYear() > 1900;
};

const isValidNumber = (str: string): boolean => {
  return str !== "" && !isNaN(parseFloat(str));
};

const isValidNumbersList = (str: string): boolean => {
  if (!str.trim()) return false;
  const nums = str.split(",").map(n => n.trim());
  return nums.length > 0 && nums.every(n => !isNaN(parseFloat(n)) && n !== "");
};

const isValidTime = (time: string): boolean => {
  return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time);
};

const isValidCardNumber = (card: string): boolean => {
  const cleaned = card.replace(/\s/g, "");
  return /^\d{13,19}$/.test(cleaned);
};

const formatCardNumber = (value: string): string => {
  const cleaned = value.replace(/\D/g, "");
  const groups = cleaned.match(/.{1,4}/g);
  return groups ? groups.join(" ") : cleaned;
};

interface ValidationState {
  isValid: boolean;
  message: string;
}

const UtilityToolInterface: React.FC<UtilityToolInterfaceProps> = ({ toolId, toolName }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Form states for different tools
  const [birthDate, setBirthDate] = useState("");
  const [value, setValue] = useState("");
  const [total, setTotal] = useState("");
  const [numbers, setNumbers] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [breakTime, setBreakTime] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [gender, setGender] = useState("male");

  const Icon = toolIcons[toolId];

  // Validation states
  const validation = useMemo((): Record<string, ValidationState> => {
    const validations: Record<string, ValidationState> = {};

    // Age calculator
    if (birthDate && !isValidDate(birthDate)) {
      validations.birthDate = { isValid: false, message: "Date must be in the past and after 1900" };
    } else if (birthDate) {
      validations.birthDate = { isValid: true, message: "" };
    }

    // Percentage calculator
    if (value && !isValidNumber(value)) {
      validations.value = { isValid: false, message: "Please enter a valid number" };
    } else if (value) {
      validations.value = { isValid: true, message: "" };
    }

    if (total && !isValidNumber(total)) {
      validations.total = { isValid: false, message: "Please enter a valid number" };
    } else if (total && parseFloat(total) === 0) {
      validations.total = { isValid: false, message: "Total cannot be zero" };
    } else if (total) {
      validations.total = { isValid: true, message: "" };
    }

    // Average calculator
    if (numbers && !isValidNumbersList(numbers)) {
      validations.numbers = { isValid: false, message: "Enter valid numbers separated by commas" };
    } else if (numbers) {
      const count = numbers.split(",").filter(n => n.trim()).length;
      validations.numbers = { isValid: true, message: `${count} number${count > 1 ? 's' : ''} detected` };
    }

    // Hours calculator
    if (startTime && !isValidTime(startTime)) {
      validations.startTime = { isValid: false, message: "Invalid time format" };
    } else if (startTime) {
      validations.startTime = { isValid: true, message: "" };
    }

    if (endTime && !isValidTime(endTime)) {
      validations.endTime = { isValid: false, message: "Invalid time format" };
    } else if (endTime) {
      validations.endTime = { isValid: true, message: "" };
    }

    if (breakTime && (isNaN(parseInt(breakTime)) || parseInt(breakTime) < 0)) {
      validations.breakTime = { isValid: false, message: "Must be 0 or more minutes" };
    } else if (breakTime) {
      validations.breakTime = { isValid: true, message: "" };
    }

    // Credit card
    if (cardNumber && !isValidCardNumber(cardNumber)) {
      validations.cardNumber = { isValid: false, message: "Card number must be 13-19 digits" };
    } else if (cardNumber) {
      validations.cardNumber = { isValid: true, message: "" };
    }

    return validations;
  }, [birthDate, value, total, numbers, startTime, endTime, breakTime, cardNumber]);

  const isFormValid = useMemo((): boolean => {
    switch (toolId) {
      case "age-calculator":
        return isValidDate(birthDate);
      case "percentage-calculator":
        return isValidNumber(value) && isValidNumber(total) && parseFloat(total) !== 0;
      case "average-calculator":
        return isValidNumbersList(numbers);
      case "hours-calculator":
        return isValidTime(startTime) && isValidTime(endTime);
      case "credit-card-validator":
        return isValidCardNumber(cardNumber);
      case "fake-name-generator":
        return true;
      default:
        return false;
    }
  }, [toolId, birthDate, value, total, numbers, startTime, endTime, cardNumber]);

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async () => {
    if (!isFormValid) {
      toast.error("Please fix the validation errors before submitting");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    let body: any = {};

    switch (toolId) {
      case "age-calculator":
        body = { birthDate };
        break;
      case "percentage-calculator":
        body = { value: parseFloat(value), total: parseFloat(total) };
        break;
      case "average-calculator":
        body = { numbers: numbers.split(",").map(n => parseFloat(n.trim())).filter(n => !isNaN(n)) };
        break;
      case "hours-calculator":
        body = { startTime, endTime, breakTime: breakTime ? parseInt(breakTime) : 0 };
        break;
      case "credit-card-validator":
        body = { cardNumber: cardNumber.replace(/\s/g, "") };
        break;
      case "fake-name-generator":
        body = { gender, includeSsn: true, includeDob: true };
        break;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${toolEndpoints[toolId]}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setResult(data.data);
        toast.success("Calculation completed!");
      } else {
        throw new Error(data.message || "An error occurred");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const renderHint = (text: string) => (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5">
      <Info className="w-3 h-3" />
      {text}
    </p>
  );

  const renderValidation = (field: string) => {
    const state = validation[field];
    if (!touched[field] || !state) return null;
    
    return (
      <p className={`text-xs mt-1 ${state.isValid ? "text-green-500" : "text-destructive"}`}>
        {state.isValid ? (state.message || "✓ Valid") : state.message}
      </p>
    );
  };

  const getInputClassName = (field: string) => {
    const state = validation[field];
    if (!touched[field] || !state) return "mt-2";
    return `mt-2 ${state.isValid ? "border-green-500/50 focus:border-green-500" : "border-destructive/50 focus:border-destructive"}`;
  };

  const renderForm = () => {
    switch (toolId) {
      case "age-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="birthDate" className="text-foreground">Birth Date</Label>
              <Input
                id="birthDate"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                onBlur={() => handleBlur("birthDate")}
                max={new Date().toISOString().split("T")[0]}
                className={getInputClassName("birthDate")}
              />
              {renderHint("Select your date of birth to calculate your exact age")}
              {renderValidation("birthDate")}
            </div>
          </div>
        );

      case "percentage-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="value" className="text-foreground">Value</Label>
                <Input
                  id="value"
                  type="number"
                  placeholder="e.g., 25"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onBlur={() => handleBlur("value")}
                  className={getInputClassName("value")}
                />
                {renderValidation("value")}
              </div>
              <div>
                <Label htmlFor="total" className="text-foreground">Total</Label>
                <Input
                  id="total"
                  type="number"
                  placeholder="e.g., 100"
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                  onBlur={() => handleBlur("total")}
                  className={getInputClassName("total")}
                />
                {renderValidation("total")}
              </div>
            </div>
            {renderHint("Calculate what percentage 'Value' is of 'Total'")}
          </div>
        );

      case "average-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="numbers" className="text-foreground">Numbers (comma-separated)</Label>
              <Input
                id="numbers"
                type="text"
                placeholder="e.g., 10, 20, 30, 40, 50"
                value={numbers}
                onChange={(e) => setNumbers(e.target.value)}
                onBlur={() => handleBlur("numbers")}
                className={getInputClassName("numbers")}
              />
              {renderHint("Enter numbers separated by commas to calculate average, median, sum, and more")}
              {renderValidation("numbers")}
            </div>
          </div>
        );

      case "hours-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="startTime" className="text-foreground">Start Time</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  onBlur={() => handleBlur("startTime")}
                  className={getInputClassName("startTime")}
                />
                {renderValidation("startTime")}
              </div>
              <div>
                <Label htmlFor="endTime" className="text-foreground">End Time</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  onBlur={() => handleBlur("endTime")}
                  className={getInputClassName("endTime")}
                />
                {renderValidation("endTime")}
              </div>
              <div>
                <Label htmlFor="breakTime" className="text-foreground">Break (min)</Label>
                <Input
                  id="breakTime"
                  type="number"
                  placeholder="0"
                  min="0"
                  value={breakTime}
                  onChange={(e) => setBreakTime(e.target.value)}
                  onBlur={() => handleBlur("breakTime")}
                  className={getInputClassName("breakTime")}
                />
                {renderValidation("breakTime")}
              </div>
            </div>
            {renderHint("Supports overnight shifts (e.g., 22:00 to 06:00)")}
          </div>
        );

      case "credit-card-validator":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="cardNumber" className="text-foreground">Card Number</Label>
              <Input
                id="cardNumber"
                type="text"
                placeholder="4532 0151 1283 0366"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                onBlur={() => handleBlur("cardNumber")}
                maxLength={23}
                className={getInputClassName("cardNumber")}
              />
              {renderHint("Enter 13-19 digit card number • Validates using Luhn algorithm")}
              {renderValidation("cardNumber")}
            </div>
          </div>
        );

      case "fake-name-generator":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="gender" className="text-foreground">Gender</Label>
              <select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="mt-2 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
              {renderHint("Generates a complete fake identity including name, email, address, SSN, and more")}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderResult = () => {
    if (!result) return null;

    switch (toolId) {
      case "age-calculator":
        return (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ResultCard label="Years" value={result.age?.years} />
            <ResultCard label="Months" value={result.age?.months} />
            <ResultCard label="Days" value={result.age?.days} />
            <ResultCard label="Total Days" value={result.total?.days} />
            <ResultCard label="Total Weeks" value={result.total?.weeks} />
            <ResultCard label="Total Months" value={result.total?.months} />
            <ResultCard label="Days Until Birthday" value={result.nextBirthday?.daysUntil} />
            <ResultCard label="Months Until Birthday" value={result.nextBirthday?.monthsUntil} />
          </div>
        );

      case "percentage-calculator":
        return (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ResultCard label="Percentage" value={result.formatted} />
            <ResultCard label="Fraction" value={result.fraction} />
            <ResultCard label="Result" value={result.ofTotal} highlight />
          </div>
        );

      case "average-calculator":
        return (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ResultCard label="Average" value={result.average} highlight />
            <ResultCard label="Median" value={result.median} />
            <ResultCard label="Sum" value={result.sum} />
            <ResultCard label="Count" value={result.count} />
            <ResultCard label="Min" value={result.min} />
            <ResultCard label="Max" value={result.max} />
            <ResultCard label="Range" value={result.range} />
          </div>
        );

      case "hours-calculator":
        return (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ResultCard label="Total Hours" value={result.totalHours} highlight />
            <ResultCard label="Formatted" value={result.formatted} />
            <ResultCard label="Total Minutes" value={result.totalMinutes} />
            <ResultCard label="Overnight" value={result.overnight ? "Yes" : "No"} />
          </div>
        );

      case "credit-card-validator":
        return (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <ResultCard 
              label="Valid" 
              value={result.isValid ? "✓ Valid" : "✗ Invalid"} 
              highlight 
              status={result.isValid ? "success" : "error"}
            />
            <ResultCard label="Card Type" value={result.detectedType?.toUpperCase()} />
            <ResultCard label="Formatted" value={result.formatted} />
            <ResultCard label="Luhn Check" value={result.isValidLuhn ? "Pass" : "Fail"} />
          </div>
        );

      case "fake-name-generator":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <ResultCard label="Full Name" value={result.personal?.fullName} highlight />
              <ResultCard label="Email" value={result.contact?.email} />
              <ResultCard label="Phone" value={result.contact?.phone} />
              <ResultCard label="Username" value={result.username} />
              <ResultCard label="Password" value={result.password} />
              <ResultCard label="Birth Date" value={result.birthDate} />
              <ResultCard label="SSN" value={result.ssn} />
            </div>
            <div className="p-4 rounded-xl bg-secondary/50 border border-border">
              <p className="text-sm text-muted-foreground mb-1">Address</p>
              <p className="text-foreground font-medium">{result.contact?.address?.fullAddress}</p>
            </div>
          </div>
        );

      default:
        return (
          <pre className="p-4 rounded-xl bg-secondary/50 border border-border overflow-auto text-sm">
            {JSON.stringify(result, null, 2)}
          </pre>
        );
    }
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-8 md:p-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Icon className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">{toolName}</h2>
        </div>

        {/* Form */}
        <div className="mb-6">
          {renderForm()}
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={isLoading || !isFormValid}
          variant="hero"
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Calculator className="w-4 h-4 mr-2" />
              Calculate
            </>
          )}
        </Button>

        {/* Error */}
        {error && (
          <div className="mt-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-destructive" />
            <p className="text-destructive">{error}</p>
          </div>
        )}

        {/* Results */}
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

interface ResultCardProps {
  label: string;
  value: any;
  highlight?: boolean;
  status?: "success" | "error";
}

const ResultCard: React.FC<ResultCardProps> = ({ label, value, highlight, status }) => (
  <div className={`p-4 rounded-xl border ${
    highlight 
      ? "bg-primary/10 border-primary/20" 
      : status === "success"
        ? "bg-green-500/10 border-green-500/20"
        : status === "error"
          ? "bg-destructive/10 border-destructive/20"
          : "bg-secondary/50 border-border"
  }`}>
    <p className="text-xs text-muted-foreground mb-1">{label}</p>
    <p className={`font-semibold ${
      highlight ? "text-primary" : 
      status === "success" ? "text-green-500" : 
      status === "error" ? "text-destructive" : 
      "text-foreground"
    }`}>
      {value ?? "-"}
    </p>
  </div>
);

export default UtilityToolInterface;
