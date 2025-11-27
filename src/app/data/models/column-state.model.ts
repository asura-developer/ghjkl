import { ColumnState } from "@ag-grid-community/core";

export interface UserColumnState {
    userAuthId: string;
    state: GridColumnState[];
}

export interface GridColumnState {
    gridApiName: string;
    columnState: ColumnState[];
}