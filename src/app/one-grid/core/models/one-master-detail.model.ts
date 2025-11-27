import { OneRowNode } from "../instants/one-row-node.class";
import { OneColumnDef } from "./one-column-def-types.model";

export interface OneDetailGridOptions {
    defaultColumnDef: OneColumnDef;
    columnDefs: OneColumnDef[];
}

export interface OneGetDetailRowDataParams<T = any, D = any> {
  data: T;
  node: OneRowNode<T>;
  successCallback: (detailRowData: D[]) => void;
}

export interface OneDetailCellRendererParams<T = any, D = any> {
    detailGridOptions: OneDetailGridOptions;
    getDetailRowData: (params: OneGetDetailRowDataParams<T, D>) => void;
}