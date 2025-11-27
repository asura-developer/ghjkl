import { OneGridApi } from "../instants/one-grid-api.class";
import { OneRowNode } from "../instants/one-row-node.class";

export interface RowSelectedEvent {
  rowId: string;
  selected: boolean;
}

export interface CellClickedEvent {
  rowId: string;
  columnId: string;
  value: any;
}

export interface ColumnMovedEvent {
  columnId: string;
  toIndex: number;
}

export interface RowDataChangedEvent<T> {
  rowNodes: OneRowNode<T>[];
}

export interface SelectionChangedEvent<T> {
  selectedRowIds?: string[];
  rowIndex?: number;
  data?: T;
  allNodesSelected?: boolean;
  allNodesNotSelected?: boolean;
  selected?: boolean;
  node: OneRowNode<T>;
}

export interface ExpansionChangedEvent<T = any> {
  rowIndex?: number;
  data: T;
  node: OneRowNode<T>;
  api?: OneGridApi<T>;
}

export interface SortChangedEvent<T> {
  rowNodes: OneRowNode<T>[];
}

export interface EventPayloadMap<T = any> {
  rowSelected: RowSelectedEvent;
  cellClicked: CellClickedEvent;
  columnMoved: ColumnMovedEvent;
  rowDataChanged: RowDataChangedEvent<T>;
  selectionChanged: SelectionChangedEvent<T>;
  sortChanged: SortChangedEvent<T>;
}

export type OneCheckboxState = 'checked' | 'unchecked' | 'indeterminate';

export type RowSelectionMode = 'single' | 'multiple' | null;

export type EventType = keyof EventPayloadMap;