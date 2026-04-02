import React from "react";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ValidationError } from "./useCalculatorValidation";

interface ValidationAlertProps {
  errors: ValidationError[];
  className?: string;
}

const ValidationAlert: React.FC<ValidationAlertProps> = ({ errors, className = "" }) => {
  if (errors.length === 0) return null;

  return (
    <Alert variant="destructive" className={`mb-4 ${className}`}>
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>
        {errors.length === 1 ? (
          errors[0].message
        ) : (
          <ul className="list-disc list-inside space-y-1">
            {errors.map((error, index) => (
              <li key={index}>{error.message}</li>
            ))}
          </ul>
        )}
      </AlertDescription>
    </Alert>
  );
};

export default ValidationAlert;
