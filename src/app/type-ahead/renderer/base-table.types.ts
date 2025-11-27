import {Type} from '@angular/core';

/**
 * ============================================================================
 * TYPE DEFINITIONS - AG Grid Style (No Dependencies)
 * ============================================================================
 * These interfaces provide a type-safe API similar to AG Grid without
 * requiring the actual AG Grid library. This allows for flexible data tables
 * with custom cell rendering and business logic.
 */

/**
 * Value getter parameters passed to valueGetter functions
 *
 * @template TData - Type of the row data object
 *
 * @example
 * ```typescript
 * valueGetter: (params: ValueGetterParams<User>) => {
 *   return params.data.firstName + ' ' + params.data.lastName;
 * }
 * ```
 */
export interface ValueGetterParams<TData = any> {
  /** The complete row data object */
  data: TData;
  /** Node information containing row metadata */
  node: {
    /** Zero-based row index in the table */
    rowIndex: number;
  };
}

/**
 * Cell renderer parameters passed to component and function renderers
 * Contains all context needed to render a cell and communicate with parent
 *
 * @template TData - Type of the row data object
 * @template TValue - Type of the cell value
 *
 * @example
 * ```typescript
 * cellRenderer: (params: CellRendererParams<User>) => {
 *   return `<strong>${params.value}</strong>`;
 * }
 * ```
 */
export interface CellRendererParams<TData = any, TValue = any> {
  /** The computed value for this cell (from field or valueGetter) */
  value: TValue;

  /** The complete row data object */
  data: TData;

  /** Zero-based row index in the table */
  rowIndex: number;

  /** Zero-based column index in the table */
  colIndex: number;

  /** Node information containing row metadata */
  node: {
    rowIndex: number;
  };

  /** Context object for parent-child communication */
  context?: TableContext;

  /** Reference to the column definition */
  colDef: ColDef<TData>;

  /** Custom status flags for conditional rendering */
  status?: number;
  hasReferenceId?: boolean;
  suffix?: string;

  /** Allow any additional custom properties from cellRendererParams */
  [key: string]: any;
}

/**
 * Table context for bidirectional parent-child communication
 * Passed to all cell renderer components to enable callbacks to parent
 *
 * @example
 * ```typescript
 * // In parent component
 * context: TableContext = { componentParent: this };
 *
 * // In cell renderer
 * this.params.context.componentParent.someMethod();
 * ```
 */
export interface TableContext {
  /** Reference to the parent component (usually the page/container) */
  componentParent: any;
}

/**
 * Type definition for value getter functions
 * Used to compute cell values dynamically instead of direct field access
 *
 * @template TData - Type of the row data object
 * @returns The computed value for the cell
 */
export type ValueGetterFunc<TData = any> = (params: ValueGetterParams<TData>) => any;

/**
 * Type definition for function-based cell renderers
 * Simpler alternative to component renderers for basic formatting
 *
 * @template TData - Type of the row data object
 * @returns HTML string to render in the cell
 */
export type CellRendererFunc<TData = any> = (params: CellRendererParams<TData>) => string;

/**
 * Column definition interface - the heart of table configuration
 * Defines how each column should behave, render, and interact
 *
 * @template TData - Type of the row data object
 *
 * @example
 * ```typescript
 * const columnDef: ColDef<User> = {
 *   headerName: 'Full Name',
 *   field: 'name',
 *   width: 200,
 *   sortable: true,
 *   cellRenderer: CustomNameRenderer,
 *   cellRendererParams: { showAvatar: true }
 * };
 * ```
 */
export interface ColDef<TData = any> {
  // ============================================================================
  // BASIC CONFIGURATION
  // ============================================================================

  /** Display name shown in the column header */
  headerName: string;

  /** Field name in the data object (optional if using valueGetter) */
  field?: string;

  // ============================================================================
  // RENDERING CONFIGURATION
  // ============================================================================

  /**
   * Custom cell renderer - can be:
   * - Angular Component class (for complex rendering)
   * - Function (for simple HTML string rendering)
   */
  cellRenderer?: Type<any> | CellRendererFunc<TData>;

  /**
   * Static parameters passed to the cell renderer
   * Merged with dynamic params (value, data, rowIndex, etc.)
   */
  cellRendererParams?: Record<string, any>;

  /**
   * Function to compute cell value dynamically
   * Alternative to direct field access
   *
   * @example
   * valueGetter: (params) => params.node.rowIndex + 1  // Row number
   */
  valueGetter?: ValueGetterFunc<TData>;

  // ============================================================================
  // SIZING CONFIGURATION
  // ============================================================================

  /** Fixed width in pixels */
  width?: number;

  /** Minimum width in pixels (for resizable columns) */
  minWidth?: number;

  /** Maximum width in pixels (for resizable columns) */
  maxWidth?: number;

  // ============================================================================
  // BEHAVIOR CONFIGURATION
  // ============================================================================

  /** Enable column sorting */
  sortable?: boolean;

  /** Show checkbox in first column for row selection */
  checkboxSelection?: boolean;

  /** Show checkbox in header for select-all functionality */
  headerCheckboxSelection?: boolean;

  /**
   * CSS class(es) to apply to all cells in this column
   * Can be string or array of strings
   */
  cellClass?: string | string[];

  /**
   * Lock column position (for frozen columns)
   * - 'left': Freeze to left side
   * - 'right': Freeze to right side
   */
  lockPosition?: 'left' | 'right';
}

/**
 * ============================================================================
 * COLUMN DEFINITION UTILITIES
 * ============================================================================
 * Helper functions to inspect and validate column configurations
 */
export namespace ColDef {
  /**
   * Check if column has a custom renderer (component or function)
   *
   * @param column - Column definition to check
   * @returns True if column has cellRenderer defined
   *
   * @example
   * if (ColDef.hasCustomRenderer(column)) {
   *   // Render with custom logic
   * } else {
   *   // Render plain text
   * }
   */
  export function hasCustomRenderer<TData = any>(column: ColDef<TData>): boolean {
    return !!column.cellRenderer;
  }

  /**
   * Check if column has a value getter function
   *
   * @param column - Column definition to check
   * @returns True if column has valueGetter defined
   *
   * @example
   * const value = ColDef.hasValueGetter(column)
   *   ? column.valueGetter!(params)
   *   : row[column.field!];
   */
  export function hasValueGetter<TData = any>(column: ColDef<TData>): boolean {
    return !!column.valueGetter;
  }

  /**
   * Determine if cellRenderer is an Angular component (vs function)
   *
   * Components have a prototype object, arrow functions don't
   * This distinction is critical for choosing the correct rendering strategy
   *
   * @param column - Column definition to check
   * @returns True if cellRenderer is a component class
   *
   * @example
   * if (ColDef.isComponentRenderer(column)) {
   *   // Use createComponent()
   * } else {
   *   // Call function and set innerHTML
   * }
   */
  export function isComponentRenderer<TData = any>(column: ColDef<TData>): boolean {
    if (!column.cellRenderer) return false;

    // Check if it's a class constructor (has prototype) vs a plain function
    // Component classes have a prototype object, arrow/regular functions don't
    return typeof column.cellRenderer === 'function' &&
      column.cellRenderer.prototype !== undefined;
  }
}
