import { FormGroupDirective } from "@angular/forms";

export interface Theme { mode: 'light' | 'dark' | 'system' };

/**
 * Type of validation input
 */
export type ValidationType = 'disabled' | 'number' | 'code' | 'title' | 'phone' | 'email' | 'description' | 'regex' | 'map' | 'custom' | 'none';

/**
 * Customize Row AG Grid Model
 */
export interface AgGridRowModel {

    referenceId?:       string;
    f?:                 FormGroupDirective;
    visible?:           number;
    selected?:          number;
    submitted:          boolean;
    allowedEdit:        boolean;
    notAllowEdit:       boolean;
}
