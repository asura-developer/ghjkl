import { Injectable } from '@angular/core';
import { OneCellState, OneCellStates, OneColumnDef } from '../models/one-column-def-types.model';
import { CellFieldValueEmptyPipe } from '../pipes/cell-field-value-empty.pipe';
import { OneRowNode } from '../instants/one-row-node.class';
import { resolveOneCellRendererParams, resolveOneValueGetterParams } from '../../helpers/one-column-def.helper';
import { CellValueGetterPipe } from '../pipes/cell-value-getter.pipe';
import { CellFieldValuePipe } from '../pipes/cell-field-value.pipe';

@Injectable()
export class OneGridCellService {

  private _cellFieldValueEmpty = new CellFieldValueEmptyPipe();
  private _cellValueGetter = new CellValueGetterPipe();
  private _cellFieldValue = new CellFieldValuePipe();
  private _columnDefs: OneColumnDef[] = [];
  private _context: any;

  public init(columnDefs: OneColumnDef[], allowedEdit: boolean, context: any) {

    this._columnDefs = columnDefs;
    this._context = context;
  }

  /**
   * Generate New Node States
   */
  public generateCellStates(node: OneRowNode, allowedEdit: boolean): OneCellStates | null {

    if (!node) return null;

    const newStates: OneCellStates = {};

    for (const column of this._columnDefs) {

      const field = column.field;

      newStates[field] = this.generateCellState(node, column) ?? node.cellStates[field] ?? { type: 'none', value: '' };
    }

    newStates['rowNumber'] = node.cellStates['rowNumber'];

    return newStates;
  }

  /**
   * Generate New Node State Based on Column Field
   */
  public generateCellState(node: OneRowNode, column: OneColumnDef): OneCellState {

    const isField = column.field !== undefined || column.field !== '';
    const isEmpty = this._cellFieldValueEmpty.transform(node.data, column.field);
    const isGroup = node.group || node.leafGroup;
    const forceAsValue = column?.cellRendererParams?.forceMarkedAsCellValue;
    const isAutoGroup = column?.autoGroupField;

    // // Cell Placeholder
    // if (isField && isEmpty && !isGroup && !forceAsValue && !isAutoGroup) {

    //   return { type: 'placeholder', value: column?.cellRendererParams?.placeholder ?? this._cellValueGetter.transform(node.data, node, column, this._context) ?? '' };
    // }

    // // Cell Text Value
    // if (isField && !isEmpty && (!isGroup && !isAutoGroup)) {

    //   const value = column?.valueGetter ? this._cellValueGetter.transform(node.data, node, column, this._context) : this._cellFieldValue.transform(node.data, column.field);

    //   return { type: 'text', value: value ?? '' };
    // }

    // // Group Cell Placeholder
    // if (isField && isEmpty && isGroup && isAutoGroup) {

    //   return { type: 'placeholder', value: column?.cellRendererParams?.placeholder ?? this._cellValueGetter.transform(node.data, node, column, this._context) ?? '' };
    // }

    // // Group Cell Text Value
    // if (isField && !isEmpty && isGroup && isAutoGroup) {

    //   const value = column?.valueGetter ? this._cellValueGetter.transform(node.data, node, column, this._context) : this._cellFieldValue.transform(node.data, column.field);

    //   return { type: 'text', value: value ?? '' };
    // }

    // 1. Group Cell Placeholder
    if (isField && isEmpty && isGroup && isAutoGroup) {

      return { type: 'placeholder', value: column?.cellRendererParams?.placeholder ?? this._cellValueGetter.transform(node.data, node, column, this._context) ?? '' };
    }

    // 2. Group Cell Text Value
    if (isField && !isEmpty && isGroup && isAutoGroup) {

      const value = column?.valueGetter ? this._cellValueGetter.transform(node.data, node, column, this._context) : this._cellFieldValue.transform(node.data, column.field);

      return { type: 'text', value: value ?? '' };
    }

    // 3. Cell Placeholder
    if (isField && isEmpty && !isGroup && !forceAsValue && !isAutoGroup) {

      return { type: 'placeholder', value: column?.cellRendererParams?.placeholder ?? this._cellValueGetter.transform(node.data, node, column, this._context) ?? '' };
    }

    // 4. Cell Text Value
    if (isField && !isEmpty && !(isGroup || isAutoGroup)) {

      const value = column?.valueGetter ? this._cellValueGetter.transform(node.data, node, column, this._context) : this._cellFieldValue.transform(node.data, column.field);

      return { type: 'text', value: value ?? '' };
    }

    // 5. Default
    return { type: 'none', value: '' };
  }

  /**
   * One Column Def Params Resolver
   */
  public editableFn = (column: OneColumnDef, node: OneRowNode) => resolveOneCellRendererParams(column.editable, { node, data: node.data, columnDef: column, rowIndex: node.rowIndex, context: this._context });

  public updatableFn = (column: OneColumnDef, node: OneRowNode) => resolveOneCellRendererParams(column.updatable, { node, data: node.data, columnDef: column, rowIndex: node.rowIndex, context: this._context });

  public disableFn = (column: OneColumnDef, node: OneRowNode) => resolveOneCellRendererParams(column.disable, { node, data: node.data, columnDef: column, rowIndex: node.rowIndex, context: this._context });

  public dragableFn = (column: OneColumnDef, node: OneRowNode) => resolveOneCellRendererParams(column.dragable, { node, data: node.data, columnDef: column, rowIndex: node.rowIndex, context: this._context });

  public valueGetterFn = (column: OneColumnDef, node: OneRowNode) => resolveOneValueGetterParams(column.valueGetter, { data: node.data, rowIndex: node.rowIndex, node: node, context: this._context });
}
