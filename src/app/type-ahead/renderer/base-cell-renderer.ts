import {Directive, Input} from '@angular/core';
import {CellRendererParams} from "./base-table.types";

/**
 * Cell renderer interface - mimics AG Grid but no actual dependency
 */
export interface OneCellRendererAngularComp {
  agInit(params: CellRendererParams): void;
  refresh(params: CellRendererParams): boolean;
}

/**
 * Base class for custom cell renderers (OPTIONAL - not used by RowActionComponent)
 * Provides helper methods similar to AG Grid
 */
@Directive()
export abstract class BaseCellRenderer implements OneCellRendererAngularComp {
  @Input() params!: CellRendererParams;

  /**
   * Initialize the cell renderer with params (AG Grid pattern)
   */
  agInit(params: CellRendererParams): void {
    this.params = params;
  }

  /**
   * Refresh the cell renderer with new params
   * Return true to prevent cell recreation
   */
  refresh(params: CellRendererParams): boolean {
    this.params = params;
    return true;
  }

  /**
   * Helper to access row data safely
   */
  protected getRowData<T = any>(): T {
    return this.params?.data as T;
  }

  /**
   * Helper to access cell value safely
   */
  protected getCellValue<T = any>(): T {
    return this.params?.value as T;
  }

  /**
   * Helper to get custom param safely
   */
  protected getParam<T = any>(key: string, defaultValue?: T): T {
    if (!this.params) return defaultValue as T;
    return (this.params as any)[key] ?? defaultValue;
  }

  /**
   * Helper to invoke parent method (context pattern)
   */
  protected invokeParentMethod(methodName: string, data?: any): void {
    if (this.params?.context?.componentParent) {
      const method = this.params.context.componentParent[methodName];
      if (typeof method === 'function') {
        method.call(this.params.context.componentParent, {
          rowIndex: this.params.node.rowIndex,
          data: data ?? this.params.data,
        });
      }
    }
  }
}
