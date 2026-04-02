import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, CheckCircle, Home, Car, DollarSign, PiggyBank, TrendingUp, CreditCard, Receipt } from "lucide-react";
import ResultCard from "./ResultCard";
import ValidationAlert from "./ValidationAlert";
import { useCalculatorValidation, validators } from "./useCalculatorValidation";

export type FinancialToolType = 
  | "mortgage-calculator"
  | "loan-calculator"
  | "auto-loan-calculator"
  | "interest-calculator"
  | "payment-calculator"
  | "retirement-calculator"
  | "amortization-calculator"
  | "savings-calculator"
  | "income-tax-calculator"
  | "credit-card-payoff-calculator"
  | "debt-payoff-calculator"
  | "compound-interest-calculator";

interface FinancialCalculatorProps {
  toolId: FinancialToolType;
  toolName: string;
}

const toolIcons: Record<FinancialToolType, React.ElementType> = {
  "mortgage-calculator": Home,
  "loan-calculator": DollarSign,
  "auto-loan-calculator": Car,
  "interest-calculator": TrendingUp,
  "payment-calculator": DollarSign,
  "retirement-calculator": PiggyBank,
  "amortization-calculator": Receipt,
  "savings-calculator": PiggyBank,
  "income-tax-calculator": Receipt,
  "credit-card-payoff-calculator": CreditCard,
  "debt-payoff-calculator": TrendingUp,
  "compound-interest-calculator": TrendingUp,
};

const FinancialCalculator: React.FC<FinancialCalculatorProps> = ({ toolId, toolName }) => {
  const [result, setResult] = useState<any>(null);
  const { errors, validate, getError, clearErrors } = useCalculatorValidation();
  
  // Common states
  const [principal, setPrincipal] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [term, setTerm] = useState("");
  const [termUnit, setTermUnit] = useState("years");
  const [downPayment, setDownPayment] = useState("");
  const [monthlyPayment, setMonthlyPayment] = useState("");
  const [currentAge, setCurrentAge] = useState("");
  const [retirementAge, setRetirementAge] = useState("");
  const [monthlyContribution, setMonthlyContribution] = useState("");
  const [currentSavings, setCurrentSavings] = useState("");
  const [income, setIncome] = useState("");
  const [filingStatus, setFilingStatus] = useState("single");
  const [balance, setBalance] = useState("");
  const [compoundFrequency, setCompoundFrequency] = useState("monthly");

  const Icon = toolIcons[toolId];

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
  };

  const validateInputs = (): boolean => {
    clearErrors();

    switch (toolId) {
      case "mortgage-calculator":
      case "loan-calculator":
      case "auto-loan-calculator":
        return validate([
          validators.positiveNumber(principal, "Price/Amount"),
          validators.nonNegativeNumber(downPayment, "Down Payment"),
          validators.range(interestRate, "Interest Rate", 0, 30),
          validators.positiveNumber(term, "Loan Term"),
        ]);

      case "interest-calculator":
        return validate([
          validators.positiveNumber(principal, "Principal Amount"),
          validators.range(interestRate, "Interest Rate", 0, 50),
          validators.positiveNumber(term, "Time Period"),
        ]);

      case "payment-calculator":
      case "amortization-calculator":
        return validate([
          validators.positiveNumber(principal, "Loan Amount"),
          validators.range(interestRate, "Interest Rate", 0, 30),
          validators.positiveNumber(term, "Loan Term"),
        ]);

      case "retirement-calculator":
        return validate([
          validators.age(currentAge, "Current Age"),
          validators.age(retirementAge, "Retirement Age"),
          parseFloat(retirementAge) <= parseFloat(currentAge) 
            ? { field: "retirementAge", message: "Retirement age must be greater than current age" } 
            : null,
          validators.nonNegativeNumber(currentSavings, "Current Savings"),
          validators.nonNegativeNumber(monthlyContribution, "Monthly Contribution"),
          validators.range(interestRate, "Expected Return", 0, 25),
        ]);

      case "savings-calculator":
        return validate([
          validators.nonNegativeNumber(currentSavings, "Initial Deposit"),
          validators.nonNegativeNumber(monthlyContribution, "Monthly Contribution"),
          validators.range(interestRate, "Interest Rate", 0, 25),
          validators.positiveNumber(term, "Time Period"),
        ]);

      case "income-tax-calculator":
        return validate([
          validators.positiveNumber(income, "Annual Income"),
          validators.maxValue(income, "Annual Income", 100000000),
        ]);

      case "credit-card-payoff-calculator":
      case "debt-payoff-calculator":
        return validate([
          validators.positiveNumber(balance, "Balance"),
          validators.range(interestRate, "Interest Rate", 0, 40),
          validators.positiveNumber(monthlyPayment, "Monthly Payment"),
        ]);

      case "compound-interest-calculator":
        return validate([
          validators.positiveNumber(principal, "Principal"),
          validators.range(interestRate, "Interest Rate", 0, 50),
          validators.positiveNumber(term, "Time Period"),
        ]);

      default:
        return true;
    }
  };

  const calculate = () => {
    if (!validateInputs()) return;

    const p = parseFloat(principal) || 0;
    const r = (parseFloat(interestRate) || 0) / 100;
    const n = parseFloat(term) || 0;
    const down = parseFloat(downPayment) || 0;
    const monthly = parseFloat(monthlyPayment) || 0;
    const contrib = parseFloat(monthlyContribution) || 0;
    const savings = parseFloat(currentSavings) || 0;
    const bal = parseFloat(balance) || 0;
    const inc = parseFloat(income) || 0;

    switch (toolId) {
      case "mortgage-calculator":
      case "loan-calculator":
      case "auto-loan-calculator": {
        const loanAmount = p - down;
        
        if (loanAmount <= 0) {
          setResult({ error: "Down payment cannot exceed the price" });
          return;
        }

        const monthlyRate = r / 12;
        const numPayments = termUnit === "years" ? n * 12 : n;
        
        if (monthlyRate === 0) {
          const payment = loanAmount / numPayments;
          setResult({
            monthlyPayment: formatCurrency(payment),
            totalPayment: formatCurrency(payment * numPayments),
            totalInterest: formatCurrency(0),
            loanAmount: formatCurrency(loanAmount),
          });
        } else {
          const payment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
          const totalPayment = payment * numPayments;
          const totalInterest = totalPayment - loanAmount;
          setResult({
            monthlyPayment: formatCurrency(payment),
            totalPayment: formatCurrency(totalPayment),
            totalInterest: formatCurrency(totalInterest),
            loanAmount: formatCurrency(loanAmount),
          });
        }
        break;
      }

      case "interest-calculator": {
        const simpleInterest = p * r * n;
        const compoundInterest = p * Math.pow(1 + r, n) - p;
        setResult({
          simpleInterest: formatCurrency(simpleInterest),
          simpleTotal: formatCurrency(p + simpleInterest),
          compoundInterest: formatCurrency(compoundInterest),
          compoundTotal: formatCurrency(p + compoundInterest),
        });
        break;
      }

      case "payment-calculator": {
        const monthlyRate = r / 12;
        const numPayments = termUnit === "years" ? n * 12 : n;
        if (monthlyRate === 0) {
          setResult({
            monthlyPayment: formatCurrency(p / numPayments),
            totalPayment: formatCurrency(p),
            totalInterest: formatCurrency(0),
          });
        } else {
          const payment = p * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
          setResult({
            monthlyPayment: formatCurrency(payment),
            totalPayment: formatCurrency(payment * numPayments),
            totalInterest: formatCurrency(payment * numPayments - p),
          });
        }
        break;
      }

      case "retirement-calculator": {
        const current = parseFloat(currentAge) || 0;
        const retire = parseFloat(retirementAge) || 65;
        const yearsToRetire = retire - current;
        const monthlyRate = r / 12;
        const months = yearsToRetire * 12;
        
        let futureValue = savings * Math.pow(1 + monthlyRate, months);
        if (monthlyRate > 0) {
          futureValue += contrib * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
        } else {
          futureValue += contrib * months;
        }
        
        setResult({
          futureValue: formatCurrency(futureValue),
          totalContributions: formatCurrency(savings + contrib * months),
          interestEarned: formatCurrency(futureValue - savings - contrib * months),
          yearsToRetirement: yearsToRetire,
        });
        break;
      }

      case "savings-calculator": {
        const monthlyRate = r / 12;
        const months = termUnit === "years" ? n * 12 : n;
        
        let futureValue = savings * Math.pow(1 + monthlyRate, months);
        if (monthlyRate > 0) {
          futureValue += contrib * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
        } else {
          futureValue += contrib * months;
        }
        
        setResult({
          futureValue: formatCurrency(futureValue),
          totalContributions: formatCurrency(savings + contrib * months),
          interestEarned: formatCurrency(futureValue - savings - contrib * months),
        });
        break;
      }

      case "income-tax-calculator": {
        const brackets = {
          single: [
            { limit: 11600, rate: 0.10 },
            { limit: 47150, rate: 0.12 },
            { limit: 100525, rate: 0.22 },
            { limit: 191950, rate: 0.24 },
            { limit: 243725, rate: 0.32 },
            { limit: 609350, rate: 0.35 },
            { limit: Infinity, rate: 0.37 },
          ],
          married: [
            { limit: 23200, rate: 0.10 },
            { limit: 94300, rate: 0.12 },
            { limit: 201050, rate: 0.22 },
            { limit: 383900, rate: 0.24 },
            { limit: 487450, rate: 0.32 },
            { limit: 731200, rate: 0.35 },
            { limit: Infinity, rate: 0.37 },
          ],
        };
        
        const selectedBrackets = filingStatus === "married" ? brackets.married : brackets.single;
        let tax = 0;
        let remaining = inc;
        let prevLimit = 0;
        
        for (const bracket of selectedBrackets) {
          if (remaining <= 0) break;
          const taxableInBracket = Math.min(remaining, bracket.limit - prevLimit);
          tax += taxableInBracket * bracket.rate;
          remaining -= taxableInBracket;
          prevLimit = bracket.limit;
        }
        
        const effectiveRate = inc > 0 ? (tax / inc) * 100 : 0;
        
        setResult({
          estimatedTax: formatCurrency(tax),
          effectiveRate: effectiveRate.toFixed(2) + "%",
          afterTaxIncome: formatCurrency(inc - tax),
          monthlyTax: formatCurrency(tax / 12),
        });
        break;
      }

      case "credit-card-payoff-calculator":
      case "debt-payoff-calculator": {
        const monthlyRate = r / 12;
        const minPayment = bal * monthlyRate;
        
        if (monthly <= minPayment) {
          setResult({ 
            error: `Payment too low. Minimum payment should be at least ${formatCurrency(minPayment + 1)} to pay off the debt.` 
          });
          return;
        }
        
        const numPayments = Math.log(monthly / (monthly - bal * monthlyRate)) / Math.log(1 + monthlyRate);
        const totalPayment = monthly * numPayments;
        const totalInterest = totalPayment - bal;
        
        setResult({
          monthsToPayoff: Math.ceil(numPayments),
          yearsToPayoff: (numPayments / 12).toFixed(1),
          totalPayment: formatCurrency(totalPayment),
          totalInterest: formatCurrency(totalInterest),
        });
        break;
      }

      case "compound-interest-calculator": {
        const frequencies: Record<string, number> = {
          annually: 1,
          semiannually: 2,
          quarterly: 4,
          monthly: 12,
          daily: 365,
        };
        const freq = frequencies[compoundFrequency] || 12;
        const amount = p * Math.pow(1 + r / freq, freq * n);
        const interest = amount - p;
        
        setResult({
          finalAmount: formatCurrency(amount),
          totalInterest: formatCurrency(interest),
          principal: formatCurrency(p),
          effectiveRate: ((Math.pow(1 + r / freq, freq) - 1) * 100).toFixed(2) + "%",
        });
        break;
      }

      case "amortization-calculator": {
        const loanAmount = p;
        const monthlyRate = r / 12;
        const numPayments = termUnit === "years" ? n * 12 : n;
        
        if (monthlyRate === 0) {
          setResult({ error: "Please enter an interest rate greater than 0%" });
          return;
        }
        
        const payment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
        
        const schedule = [];
        let remainingBalance = loanAmount;
        for (let i = 1; i <= Math.min(12, numPayments); i++) {
          const interestPayment = remainingBalance * monthlyRate;
          const principalPayment = payment - interestPayment;
          remainingBalance -= principalPayment;
          schedule.push({
            month: i,
            payment: formatCurrency(payment),
            principal: formatCurrency(principalPayment),
            interest: formatCurrency(interestPayment),
            balance: formatCurrency(Math.max(0, remainingBalance)),
          });
        }
        
        setResult({
          monthlyPayment: formatCurrency(payment),
          totalPayment: formatCurrency(payment * numPayments),
          totalInterest: formatCurrency(payment * numPayments - loanAmount),
          schedule: schedule.slice(0, 6),
        });
        break;
      }
    }
  };

  const renderForm = () => {
    switch (toolId) {
      case "mortgage-calculator":
      case "loan-calculator":
      case "auto-loan-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Price/Amount") ? "text-destructive" : ""}>
                  {toolId === "mortgage-calculator" ? "Home Price" : toolId === "auto-loan-calculator" ? "Vehicle Price" : "Loan Amount"} ($)
                </Label>
                <Input 
                  type="number" 
                  placeholder="250000" 
                  value={principal} 
                  onChange={(e) => setPrincipal(e.target.value)} 
                  className={`mt-2 ${getError("Price/Amount") ? "border-destructive" : ""}`}
                />
                {getError("Price/Amount") && <p className="text-xs text-destructive mt-1">{getError("Price/Amount")}</p>}
              </div>
              <div>
                <Label className={getError("Down Payment") ? "text-destructive" : ""}>Down Payment ($)</Label>
                <Input 
                  type="number" 
                  placeholder="50000" 
                  value={downPayment} 
                  onChange={(e) => setDownPayment(e.target.value)} 
                  className={`mt-2 ${getError("Down Payment") ? "border-destructive" : ""}`}
                />
                {getError("Down Payment") && <p className="text-xs text-destructive mt-1">{getError("Down Payment")}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Interest Rate") ? "text-destructive" : ""}>Interest Rate (%)</Label>
                <Input 
                  type="number" 
                  step="0.1" 
                  placeholder="6.5" 
                  value={interestRate} 
                  onChange={(e) => setInterestRate(e.target.value)} 
                  className={`mt-2 ${getError("Interest Rate") ? "border-destructive" : ""}`}
                />
                {getError("Interest Rate") && <p className="text-xs text-destructive mt-1">{getError("Interest Rate")}</p>}
              </div>
              <div>
                <Label className={getError("Loan Term") ? "text-destructive" : ""}>Loan Term</Label>
                <div className="flex gap-2 mt-2">
                  <Input 
                    type="number" 
                    placeholder="30" 
                    value={term} 
                    onChange={(e) => setTerm(e.target.value)} 
                    className={getError("Loan Term") ? "border-destructive" : ""}
                  />
                  <Select value={termUnit} onValueChange={setTermUnit}>
                    <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="years">Years</SelectItem>
                      <SelectItem value="months">Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {getError("Loan Term") && <p className="text-xs text-destructive mt-1">{getError("Loan Term")}</p>}
              </div>
            </div>
          </div>
        );

      case "interest-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Principal Amount") ? "text-destructive" : ""}>Principal Amount ($)</Label>
              <Input 
                type="number" 
                placeholder="10000" 
                value={principal} 
                onChange={(e) => setPrincipal(e.target.value)} 
                className={`mt-2 ${getError("Principal Amount") ? "border-destructive" : ""}`}
              />
              {getError("Principal Amount") && <p className="text-xs text-destructive mt-1">{getError("Principal Amount")}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Interest Rate") ? "text-destructive" : ""}>Interest Rate (%)</Label>
                <Input 
                  type="number" 
                  step="0.1" 
                  placeholder="5" 
                  value={interestRate} 
                  onChange={(e) => setInterestRate(e.target.value)} 
                  className={`mt-2 ${getError("Interest Rate") ? "border-destructive" : ""}`}
                />
                {getError("Interest Rate") && <p className="text-xs text-destructive mt-1">{getError("Interest Rate")}</p>}
              </div>
              <div>
                <Label className={getError("Time Period") ? "text-destructive" : ""}>Time (Years)</Label>
                <Input 
                  type="number" 
                  placeholder="5" 
                  value={term} 
                  onChange={(e) => setTerm(e.target.value)} 
                  className={`mt-2 ${getError("Time Period") ? "border-destructive" : ""}`}
                />
                {getError("Time Period") && <p className="text-xs text-destructive mt-1">{getError("Time Period")}</p>}
              </div>
            </div>
          </div>
        );

      case "payment-calculator":
      case "amortization-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Loan Amount") ? "text-destructive" : ""}>Loan Amount ($)</Label>
              <Input 
                type="number" 
                placeholder="25000" 
                value={principal} 
                onChange={(e) => setPrincipal(e.target.value)} 
                className={`mt-2 ${getError("Loan Amount") ? "border-destructive" : ""}`}
              />
              {getError("Loan Amount") && <p className="text-xs text-destructive mt-1">{getError("Loan Amount")}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Interest Rate") ? "text-destructive" : ""}>Interest Rate (%)</Label>
                <Input 
                  type="number" 
                  step="0.1" 
                  placeholder="5" 
                  value={interestRate} 
                  onChange={(e) => setInterestRate(e.target.value)} 
                  className={`mt-2 ${getError("Interest Rate") ? "border-destructive" : ""}`}
                />
                {getError("Interest Rate") && <p className="text-xs text-destructive mt-1">{getError("Interest Rate")}</p>}
              </div>
              <div>
                <Label className={getError("Loan Term") ? "text-destructive" : ""}>Loan Term</Label>
                <div className="flex gap-2 mt-2">
                  <Input 
                    type="number" 
                    placeholder="5" 
                    value={term} 
                    onChange={(e) => setTerm(e.target.value)} 
                    className={getError("Loan Term") ? "border-destructive" : ""}
                  />
                  <Select value={termUnit} onValueChange={setTermUnit}>
                    <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="years">Years</SelectItem>
                      <SelectItem value="months">Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {getError("Loan Term") && <p className="text-xs text-destructive mt-1">{getError("Loan Term")}</p>}
              </div>
            </div>
          </div>
        );

      case "retirement-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Current Age") ? "text-destructive" : ""}>Current Age</Label>
                <Input 
                  type="number" 
                  placeholder="30" 
                  value={currentAge} 
                  onChange={(e) => setCurrentAge(e.target.value)} 
                  className={`mt-2 ${getError("Current Age") ? "border-destructive" : ""}`}
                />
                {getError("Current Age") && <p className="text-xs text-destructive mt-1">{getError("Current Age")}</p>}
              </div>
              <div>
                <Label className={getError("Retirement Age") || getError("retirementAge") ? "text-destructive" : ""}>Retirement Age</Label>
                <Input 
                  type="number" 
                  placeholder="65" 
                  value={retirementAge} 
                  onChange={(e) => setRetirementAge(e.target.value)} 
                  className={`mt-2 ${getError("Retirement Age") || getError("retirementAge") ? "border-destructive" : ""}`}
                />
                {(getError("Retirement Age") || getError("retirementAge")) && (
                  <p className="text-xs text-destructive mt-1">{getError("Retirement Age") || getError("retirementAge")}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Current Savings") ? "text-destructive" : ""}>Current Savings ($)</Label>
                <Input 
                  type="number" 
                  placeholder="50000" 
                  value={currentSavings} 
                  onChange={(e) => setCurrentSavings(e.target.value)} 
                  className={`mt-2 ${getError("Current Savings") ? "border-destructive" : ""}`}
                />
                {getError("Current Savings") && <p className="text-xs text-destructive mt-1">{getError("Current Savings")}</p>}
              </div>
              <div>
                <Label className={getError("Monthly Contribution") ? "text-destructive" : ""}>Monthly Contribution ($)</Label>
                <Input 
                  type="number" 
                  placeholder="500" 
                  value={monthlyContribution} 
                  onChange={(e) => setMonthlyContribution(e.target.value)} 
                  className={`mt-2 ${getError("Monthly Contribution") ? "border-destructive" : ""}`}
                />
                {getError("Monthly Contribution") && <p className="text-xs text-destructive mt-1">{getError("Monthly Contribution")}</p>}
              </div>
            </div>
            <div>
              <Label className={getError("Expected Return") ? "text-destructive" : ""}>Expected Annual Return (%)</Label>
              <Input 
                type="number" 
                step="0.1" 
                placeholder="7" 
                value={interestRate} 
                onChange={(e) => setInterestRate(e.target.value)} 
                className={`mt-2 ${getError("Expected Return") ? "border-destructive" : ""}`}
              />
              {getError("Expected Return") && <p className="text-xs text-destructive mt-1">{getError("Expected Return")}</p>}
            </div>
          </div>
        );

      case "savings-calculator":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Initial Deposit") ? "text-destructive" : ""}>Initial Deposit ($)</Label>
                <Input 
                  type="number" 
                  placeholder="1000" 
                  value={currentSavings} 
                  onChange={(e) => setCurrentSavings(e.target.value)} 
                  className={`mt-2 ${getError("Initial Deposit") ? "border-destructive" : ""}`}
                />
                {getError("Initial Deposit") && <p className="text-xs text-destructive mt-1">{getError("Initial Deposit")}</p>}
              </div>
              <div>
                <Label className={getError("Monthly Contribution") ? "text-destructive" : ""}>Monthly Contribution ($)</Label>
                <Input 
                  type="number" 
                  placeholder="200" 
                  value={monthlyContribution} 
                  onChange={(e) => setMonthlyContribution(e.target.value)} 
                  className={`mt-2 ${getError("Monthly Contribution") ? "border-destructive" : ""}`}
                />
                {getError("Monthly Contribution") && <p className="text-xs text-destructive mt-1">{getError("Monthly Contribution")}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Interest Rate") ? "text-destructive" : ""}>Annual Interest Rate (%)</Label>
                <Input 
                  type="number" 
                  step="0.1" 
                  placeholder="4" 
                  value={interestRate} 
                  onChange={(e) => setInterestRate(e.target.value)} 
                  className={`mt-2 ${getError("Interest Rate") ? "border-destructive" : ""}`}
                />
                {getError("Interest Rate") && <p className="text-xs text-destructive mt-1">{getError("Interest Rate")}</p>}
              </div>
              <div>
                <Label className={getError("Time Period") ? "text-destructive" : ""}>Time Period</Label>
                <div className="flex gap-2 mt-2">
                  <Input 
                    type="number" 
                    placeholder="10" 
                    value={term} 
                    onChange={(e) => setTerm(e.target.value)} 
                    className={getError("Time Period") ? "border-destructive" : ""}
                  />
                  <Select value={termUnit} onValueChange={setTermUnit}>
                    <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="years">Years</SelectItem>
                      <SelectItem value="months">Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {getError("Time Period") && <p className="text-xs text-destructive mt-1">{getError("Time Period")}</p>}
              </div>
            </div>
          </div>
        );

      case "income-tax-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Annual Income") ? "text-destructive" : ""}>Annual Income ($)</Label>
              <Input 
                type="number" 
                placeholder="75000" 
                value={income} 
                onChange={(e) => setIncome(e.target.value)} 
                className={`mt-2 ${getError("Annual Income") ? "border-destructive" : ""}`}
              />
              {getError("Annual Income") && <p className="text-xs text-destructive mt-1">{getError("Annual Income")}</p>}
            </div>
            <div>
              <Label>Filing Status</Label>
              <Select value={filingStatus} onValueChange={setFilingStatus}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single</SelectItem>
                  <SelectItem value="married">Married Filing Jointly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case "credit-card-payoff-calculator":
      case "debt-payoff-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Balance") ? "text-destructive" : ""}>Current Balance ($)</Label>
              <Input 
                type="number" 
                placeholder="5000" 
                value={balance} 
                onChange={(e) => setBalance(e.target.value)} 
                className={`mt-2 ${getError("Balance") ? "border-destructive" : ""}`}
              />
              {getError("Balance") && <p className="text-xs text-destructive mt-1">{getError("Balance")}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Interest Rate") ? "text-destructive" : ""}>Interest Rate (APR %)</Label>
                <Input 
                  type="number" 
                  step="0.1" 
                  placeholder="18.9" 
                  value={interestRate} 
                  onChange={(e) => setInterestRate(e.target.value)} 
                  className={`mt-2 ${getError("Interest Rate") ? "border-destructive" : ""}`}
                />
                {getError("Interest Rate") && <p className="text-xs text-destructive mt-1">{getError("Interest Rate")}</p>}
              </div>
              <div>
                <Label className={getError("Monthly Payment") ? "text-destructive" : ""}>Monthly Payment ($)</Label>
                <Input 
                  type="number" 
                  placeholder="200" 
                  value={monthlyPayment} 
                  onChange={(e) => setMonthlyPayment(e.target.value)} 
                  className={`mt-2 ${getError("Monthly Payment") ? "border-destructive" : ""}`}
                />
                {getError("Monthly Payment") && <p className="text-xs text-destructive mt-1">{getError("Monthly Payment")}</p>}
              </div>
            </div>
          </div>
        );

      case "compound-interest-calculator":
        return (
          <div className="space-y-4">
            <div>
              <Label className={getError("Principal") ? "text-destructive" : ""}>Principal Amount ($)</Label>
              <Input 
                type="number" 
                placeholder="10000" 
                value={principal} 
                onChange={(e) => setPrincipal(e.target.value)} 
                className={`mt-2 ${getError("Principal") ? "border-destructive" : ""}`}
              />
              {getError("Principal") && <p className="text-xs text-destructive mt-1">{getError("Principal")}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className={getError("Interest Rate") ? "text-destructive" : ""}>Annual Interest Rate (%)</Label>
                <Input 
                  type="number" 
                  step="0.1" 
                  placeholder="5" 
                  value={interestRate} 
                  onChange={(e) => setInterestRate(e.target.value)} 
                  className={`mt-2 ${getError("Interest Rate") ? "border-destructive" : ""}`}
                />
                {getError("Interest Rate") && <p className="text-xs text-destructive mt-1">{getError("Interest Rate")}</p>}
              </div>
              <div>
                <Label className={getError("Time Period") ? "text-destructive" : ""}>Time (Years)</Label>
                <Input 
                  type="number" 
                  placeholder="10" 
                  value={term} 
                  onChange={(e) => setTerm(e.target.value)} 
                  className={`mt-2 ${getError("Time Period") ? "border-destructive" : ""}`}
                />
                {getError("Time Period") && <p className="text-xs text-destructive mt-1">{getError("Time Period")}</p>}
              </div>
            </div>
            <div>
              <Label>Compound Frequency</Label>
              <Select value={compoundFrequency} onValueChange={setCompoundFrequency}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="annually">Annually</SelectItem>
                  <SelectItem value="semiannually">Semi-annually</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                </SelectContent>
              </Select>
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

    if (result.schedule) {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <ResultCard label="Monthly Payment" value={result.monthlyPayment} highlight />
            <ResultCard label="Total Payment" value={result.totalPayment} />
            <ResultCard label="Total Interest" value={result.totalInterest} />
          </div>
          <div className="mt-4">
            <h4 className="text-sm font-medium mb-2">First 6 Months</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-2">Month</th>
                    <th className="text-left p-2">Payment</th>
                    <th className="text-left p-2">Principal</th>
                    <th className="text-left p-2">Interest</th>
                    <th className="text-left p-2">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {result.schedule.map((row: any) => (
                    <tr key={row.month} className="border-b border-border/50">
                      <td className="p-2">{row.month}</td>
                      <td className="p-2">{row.payment}</td>
                      <td className="p-2">{row.principal}</td>
                      <td className="p-2">{row.interest}</td>
                      <td className="p-2">{row.balance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
            highlight={key === "monthlyPayment" || key === "futureValue" || key === "estimatedTax" || key === "finalAmount"} 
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

export default FinancialCalculator;
