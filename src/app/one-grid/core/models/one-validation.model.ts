
export interface OneValidationResult<T> {
  valid: boolean;
  invalid: boolean;
  errors: Record<string, string>[];
}

export type OneValidatorFn<T = any> = (value: any, row?: T) => string | null;

export type OneValidationRules<T = any> = { [K in keyof T]?: OneValidatorFn[];};
