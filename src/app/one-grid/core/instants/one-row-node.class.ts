import { OneCellStates } from "../models/one-column-def-types.model";

export class OneRowNode<T = any, D = any> {

  public rowId: string = null;
  public rowIndex: number = null;
  public data: T = null;
  public detailRowData: D[] = null;
  public leaf: boolean = false;
  public leafGroup: boolean = false;
  public visible: boolean = false;
  public selected: boolean = false;
  public expanded: boolean = false;
  public expandable: boolean = false;
  public level: number | null = null;
  public parent: OneRowNode<T> | null = null;
  public children: OneRowNode<T>[] | null = null;
  public group: boolean = false;
  public submitted: boolean = false;
  public editing: { [field: string]: boolean } = {};
  public cellStates: OneCellStates = { ['rowNumber']: { type: 'none', value: null }};

  constructor(rowId: string, data: T, rowIndex: number) {

    this.rowId = rowId;
    this.data = data;
    this.rowIndex = rowIndex;
  }

  setDataValue(field: string, value: any) {

    this.data[field] = value;
  }

  setDetailRowData(detailRowData: D[]) {

    this.detailRowData = detailRowData;
  }

  setSelected(selected: boolean) {

    this.selected = selected;
  }

  setExpanded(expanded: boolean) {

    this.expanded = expanded;
  }

  setRowIndex(index: number) {

    this.rowIndex = index;
  }

  setCellStates(cellStates: OneCellStates) { 

    this.cellStates = cellStates;
  }

  isSelected(): boolean {

    return this.selected;
  }

  isExpanded(): boolean {

    return this.expanded;
  }
}
