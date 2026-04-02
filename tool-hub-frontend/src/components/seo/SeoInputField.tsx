import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { LucideIcon, Info, CheckCircle, AlertCircle } from "lucide-react";

interface SeoInputFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  hint?: string;
  icon?: LucideIcon;
  type?: "text" | "url" | "number" | "textarea";
  isValid?: boolean | null;
  errorMessage?: string;
  maxLength?: number;
  min?: number;
  max?: number;
  rows?: number;
  required?: boolean;
}

const SeoInputField: React.FC<SeoInputFieldProps> = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  hint,
  icon: Icon,
  type = "text",
  isValid,
  errorMessage,
  maxLength,
  min,
  max,
  rows = 4,
  required
}) => {
  const showValidation = isValid !== null && isValid !== undefined;
  
  const inputClassName = `
    ${showValidation && isValid ? "border-green-500/50 focus:border-green-500 focus:ring-green-500/20" : ""}
    ${showValidation && !isValid ? "border-destructive/50 focus:border-destructive focus:ring-destructive/20" : ""}
    ${Icon ? "pl-10" : ""}
  `;

  const InputComponent = type === "textarea" ? Textarea : Input;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-sm font-medium text-foreground flex items-center gap-1">
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>
        {maxLength && (
          <span className={`text-xs ${value.length > maxLength * 0.9 ? "text-destructive" : "text-muted-foreground"}`}>
            {value.length}/{maxLength}
          </span>
        )}
      </div>
      
      <div className="relative">
        {Icon && type !== "textarea" && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2">
            <Icon className="w-4 h-4 text-muted-foreground" />
          </div>
        )}
        
        <InputComponent
          id={id}
          type={type === "textarea" ? undefined : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          min={min}
          max={max}
          rows={type === "textarea" ? rows : undefined}
          className={inputClassName}
        />
        
        {showValidation && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isValid ? (
              <CheckCircle className="w-4 h-4 text-green-500" />
            ) : (
              <AlertCircle className="w-4 h-4 text-destructive" />
            )}
          </div>
        )}
      </div>
      
      {/* Hint or Error */}
      {(hint || errorMessage) && (
        <p className={`flex items-start gap-1.5 text-xs ${
          showValidation && !isValid ? "text-destructive" : "text-muted-foreground"
        }`}>
          <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
          <span>{showValidation && !isValid ? errorMessage : hint}</span>
        </p>
      )}
    </div>
  );
};

export default SeoInputField;
