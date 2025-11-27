
import { OneRowNode } from "../core/instants/one-row-node.class";
import { OneColumnDef } from "../core/models/one-column-def-types.model";
import { OneValidationRules, OneValidatorFn } from "../core/models/one-validation.model";

/**
 * One Grid Validators
 */
export const Validators = {
    required: (message = 'This field is required'): OneValidatorFn => {

        return (value) => {

            if (value === null || value === undefined || value === '') {

                return message;
            }

            return null;
        };
    },
    minLength: (min: number, message?: string): OneValidatorFn => {

        return (value) => {

            if (value != null && value.length < min) {

                return message || `Minimum length is ${min} digits`;
            }

            return null;
        };
    },
    maxLength: (max: number, message?: string): OneValidatorFn => {

        return (value) => {

            if (value != null && value.length > max) {

                return message || `Maximum length is ${max} digits`;
            }

            return null;
        };
    },
    pattern: (regex: RegExp, message = 'Format is not valid'): OneValidatorFn => {

        return (value) => {

            if (value != null && !regex.test(value)) {

                return message;
            }

            return null;
        };
    },
    custom: (fn: (value: any, row?: any) => string | null): OneValidatorFn => fn,
};

/**
 * One Grid Validation Rules
 */
export const ValidationRules: OneValidationRules = {
    title: [
        Validators.required('Title is required'),
        Validators.minLength(1, 'Title must be at least 1 digit'),
        Validators.maxLength(250, 'Code must be less than 36 digits'),
    ],
    code: [
        Validators.required("Code is required"),
        Validators.minLength(1, 'Code must be at least 1 digit'),
        Validators.maxLength(36, 'Code must be less than 36 digits'),
    ],
    email: [
        Validators.required(),
        Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email format is invalid'),
    ],
    phone: [
        Validators.required('Phone number is required'),
        Validators.pattern(/^0(10|11|12|13|14|15|16|17|18|19|20|23|24|25|26|27|28|29)\d{7}$/, 'Phone must be a valid pattern')
    ],
    datetime: [
        Validators.required('Datetime is required'),
    ]
};

/**
 * Helper fuction to return invalid cell on UI
 */
export function getCellError<T>(column: OneColumnDef<T>, node: OneRowNode, value: any, row: T): string | null {

  if (!column?.validationRules || column?.validationRules?.length === 0) return null;

  if (column?.autoGroupField) {

    if (column.editableLevels.includes(node.level)) {

        for (const ruleFn of column?.validationRules) {

            const error = ruleFn(value, row);

            if (error) return error;
        }
    }

    return null;
    
  } else {

    if (!node.group) {

        for (const ruleFn of column?.validationRules) {

            const error = ruleFn(value, row);

            if (error) return error;
        }
    }

    return null;
  }
}
