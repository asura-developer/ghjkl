import { OneGridApi } from "../instants/one-grid-api.class";
import { OneRowNode } from "../instants/one-row-node.class";
import { OneColumnDef } from "./one-column-def-types.model";

export interface OneGridReadyEvent<T = any> {
    api: OneGridApi<T>;
}

export interface OneGridRowActionEvent<T = any> {
    rowIndex: number;
    data: T;
    api?: OneGridApi<T>;
    column?: OneColumnDef;
    node: OneRowNode<T>;
    masterNode?: OneRowNode<T>;
    gridType?: 'master' | 'detail';
}

export interface OneGridGetRowIdParams<T = any> {
    data: T;
    rowIndex: number;
}

export interface OneSortModel<T = any> {
  colId:  keyof T;
  sort: 'asc' | 'desc';
}

export interface GridRowData {
  rowId: string;
  [key: string]: any; // flexible extra fields
}

export interface GridRowDataOperation<T extends GridRowData = GridRowData> {
  /**
   * Move a row from one index to another
   * @param sourceIndex - the current index of the row
   * @param targetIndex - the new index to move to
   */
  moveRow(sourceIndex: number, targetIndex: number): void;

  /**
   * Remove a row by its unique ID
   * @param rowId - the ID of the row to remove
   */
  removeRow(rowId: string): void;

  /**
   * Insert a new row at the given index
   * @param row - the row data
   * @param index - where to insert
   */
  insertRow(row: T, index: number): void;
}
