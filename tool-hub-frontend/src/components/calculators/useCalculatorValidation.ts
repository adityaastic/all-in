import { useState, useCallback } from "react";

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// Common validation functions
export const validators = {
  required: (value: string, fieldName: string): ValidationError | null => {
    if (!value || value.trim() === "") {
      return { field: fieldName, message: `${fieldName} is required` };
    }
    return null;
  },

  positiveNumber: (value: string, fieldName: string): ValidationError | null => {
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) {
      return { field: fieldName, message: `${fieldName} must be a positive number` };
    }
    return null;
  },

  nonNegativeNumber: (value: string, fieldName: string): ValidationError | null => {
    const num = parseFloat(value);
    if (isNaN(num) || num < 0) {
      return { field: fieldName, message: `${fieldName} cannot be negative` };
    }
    return null;
  },

  validNumber: (value: string, fieldName: string): ValidationError | null => {
    if (value && isNaN(parseFloat(value))) {
      return { field: fieldName, message: `${fieldName} must be a valid number` };
    }
    return null;
  },

  range: (value: string, fieldName: string, min: number, max: number): ValidationError | null => {
    const num = parseFloat(value);
    if (isNaN(num) || num < min || num > max) {
      return { field: fieldName, message: `${fieldName} must be between ${min} and ${max}` };
    }
    return null;
  },

  percentage: (value: string, fieldName: string): ValidationError | null => {
    const num = parseFloat(value);
    if (isNaN(num) || num < 0 || num > 100) {
      return { field: fieldName, message: `${fieldName} must be between 0 and 100%` };
    }
    return null;
  },

  interestRate: (value: string, fieldName: string): ValidationError | null => {
    const num = parseFloat(value);
    if (isNaN(num) || num < 0 || num > 50) {
      return { field: fieldName, message: `${fieldName} must be between 0% and 50%` };
    }
    return null;
  },

  age: (value: string, fieldName: string): ValidationError | null => {
    const num = parseFloat(value);
    if (isNaN(num) || num < 1 || num > 120 || !Number.isInteger(num)) {
      return { field: fieldName, message: `${fieldName} must be a valid age (1-120)` };
    }
    return null;
  },

  date: (value: string, fieldName: string): ValidationError | null => {
    if (!value) {
      return { field: fieldName, message: `${fieldName} is required` };
    }
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return { field: fieldName, message: `${fieldName} must be a valid date` };
    }
    return null;
  },

  futureDate: (value: string, fieldName: string): ValidationError | null => {
    if (!value) return null;
    const date = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) {
      return { field: fieldName, message: `${fieldName} cannot be in the past` };
    }
    return null;
  },

  pastDate: (value: string, fieldName: string): ValidationError | null => {
    if (!value) return null;
    const date = new Date(value);
    const today = new Date();
    if (date > today) {
      return { field: fieldName, message: `${fieldName} cannot be in the future` };
    }
    return null;
  },

  numberList: (value: string, fieldName: string): ValidationError | null => {
    if (!value || value.trim() === "") {
      return { field: fieldName, message: `Please enter at least one number` };
    }
    const nums = value.split(",").map(n => n.trim());
    for (const n of nums) {
      if (n && isNaN(parseFloat(n))) {
        return { field: fieldName, message: `"${n}" is not a valid number` };
      }
    }
    const validNums = nums.filter(n => !isNaN(parseFloat(n)));
    if (validNums.length === 0) {
      return { field: fieldName, message: `Please enter at least one valid number` };
    }
    return null;
  },

  minValue: (value: string, fieldName: string, min: number): ValidationError | null => {
    const num = parseFloat(value);
    if (!isNaN(num) && num < min) {
      return { field: fieldName, message: `${fieldName} must be at least ${min}` };
    }
    return null;
  },

  maxValue: (value: string, fieldName: string, max: number): ValidationError | null => {
    const num = parseFloat(value);
    if (!isNaN(num) && num > max) {
      return { field: fieldName, message: `${fieldName} must be at most ${max}` };
    }
    return null;
  },

  integer: (value: string, fieldName: string): ValidationError | null => {
    const num = parseFloat(value);
    if (value && (!Number.isInteger(num) || isNaN(num))) {
      return { field: fieldName, message: `${fieldName} must be a whole number` };
    }
    return null;
  },
};

// Custom hook for managing validation state
export function useCalculatorValidation() {
  const [errors, setErrors] = useState<ValidationError[]>([]);

  const validate = useCallback((validations: (ValidationError | null)[]): boolean => {
    const newErrors = validations.filter((e): e is ValidationError => e !== null);
    setErrors(newErrors);
    return newErrors.length === 0;
  }, []);

  const getError = useCallback((field: string): string | undefined => {
    return errors.find(e => e.field === field)?.message;
  }, [errors]);

  const hasError = useCallback((field: string): boolean => {
    return errors.some(e => e.field === field);
  }, [errors]);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const getFirstError = useCallback((): string | undefined => {
    return errors[0]?.message;
  }, [errors]);

  return {
    errors,
    validate,
    getError,
    hasError,
    clearErrors,
    getFirstError,
    hasErrors: errors.length > 0,
  };
}

export default useCalculatorValidation;
