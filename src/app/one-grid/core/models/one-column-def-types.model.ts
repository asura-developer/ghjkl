import { Type } from "@angular/core";
import { OneGridApi } from "../instants/one-grid-api.class";
import { OneRowNode } from "../instants/one-row-node.class";
import { OneValidatorFn } from "./one-validation.model";

export interface OneValueGetterParams<T = any> {
  data: T;
  rowIndex?: number;
  rowNode?: OneRowNode;
  node?: OneRowNode,
  api?: OneGridApi;
  context?: any;
}

export interface OneCellState {
  type: 'placeholder' | 'text' | 'none';
  value: any;
}

export interface OneCellStates { 
  [field: string]: OneCellState;
}

export type OneCellStatus = 0 | 1;

export type OneCellButtonIconType = 'add' | 'option' | 'language';

export interface OneCellRendererParams<T = any> {

  // Common Params
  value?: any;
  rowIndex?: number;
  data?: T;
  field?: string;
  columnDef?: OneColumnDef<T>;
  api?: OneGridApi<T>;
  node?: OneRowNode<T>;
  context?: any;

  // Input properties
  inputType?: 'text' | 'number' | 'email' | 'date' |'datetime' | 'datetime-local' | 'time' | 'tel' | 'url';
  placeholder?: string;

  // Cell action button properties
  gotoDetailButtonStatus?: OneCellStatus;
  addNewButtonStatus?: OneCellStatus;
  invoiceButtonStatus?: OneCellStatus;
  reimbursementButtonStatus?: OneCellStatus;
  viewButtonStatus?: OneCellStatus;
  locationButtonStatus?: OneCellStatus;
  documentButtonStatus?: OneCellStatus;
  copyButtonStatus?: OneCellStatus;
  deleteButtonStatus?: OneCellStatus;
  gotoListButtonStatus?: OneCellStatus;
  optionButtonStatus?: OneCellStatus;
  languageButtonStatus?: OneCellStatus;

  // Validation behavior properties
  validateSelectedRowOnly?: boolean;

  // Helper Properties
  forceMarkedAsCellValue?: boolean;
}

/**
 * Cell Classs Rules
 */
export interface CellClassRuleParams<T> {
  columnDef: OneColumnDef<T>;
  value: any;
  data: T;
}

export type CellClassRuleFn<T> = (params: CellClassRuleParams<T>) => boolean;

export type CellClassRules<T> = { [className: string]: CellClassRuleFn<T>; };

export interface OneColumnDef<T = any> {
    field?:                     keyof T & string;
    autoGroupField?:            boolean; // For Data Tree Mode Only
    editableLevels?:            number[];
    rowActionLevels?:           number[]; // Provide action button to parent node based on level
    headerName?:                string;
    checkboxSelection?:         boolean;
    headerCheckboxSelection?:   boolean;
    flex?:                      number;
    width?:                     number;
    minWidth?:                  number;
    maxWidth?:                  number;
    validationRules?:           OneValidatorFn[];
    cellStyle?:                 { [cssProperty: string]: string },
    cellClass?:                 string | string[] | ((params: OneCellRendererParams<T>) => string | string[]);
    cellClassRules?:            CellClassRules<T>;
    cellRendererParams?:        OneCellRendererParams<T>;
    alignContent?:              'left' | 'center' | 'right';
    pinned?:                    'left' | 'right';
    sortable?:                  boolean | ((params: OneCellRendererParams<T>) => boolean);
    resizable?:                 boolean | ((params: OneCellRendererParams<T>) => boolean);
    filterable?:                boolean | ((params: OneCellRendererParams<T>) => boolean);
    editable?:                  boolean | ((params: OneCellRendererParams<T>) => boolean);
    updatable?:                 boolean | ((params: OneCellRendererParams<T>) => boolean);
    disable?:                   boolean | ((params: OneCellRendererParams<T>) => boolean);
    dragable?:                  boolean | ((params: OneCellRendererParams<T>) => boolean);
    suppressHeaderMenuButton?:  boolean | ((params: OneCellRendererParams<T>) => boolean);
    cellRenderer?:              'oneGroupCellRenderer';
    cellRendererComponent?:     Type<any>;
    valueGetter?:               (params: OneValueGetterParams) => any;
    valueSetter?:               (value: any, rowIndex: number) => void;
    valueFormatter?:            (params: OneCellRendererParams<T>) => string;
}

export type OneCellValidationType = 'disabled'| 'integer' | 'number' | 'code' | 'title' | 'phone' | 'email' | 'description' | 'regex';