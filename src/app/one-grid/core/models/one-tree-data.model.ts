import {OneCellRendererParams} from "./one-column-def-types.model";

export type TreeNode<T> = { id: string; children?: TreeNode<T>[]; } & T;

export interface OneCellRendererComponent {
  oneInit(params: OneCellRendererParams): void;
  refresh(params: OneCellRendererParams): boolean;
}
