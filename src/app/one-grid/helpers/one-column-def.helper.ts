import { OneCellRendererParams, OneColumnDef, OneValueGetterParams } from "../core/models/one-column-def-types.model";

/**
 * Get Specific of Pinned Columns to Render Dynamic Layouts
 */
// export function getPinnedColumns<T>(columnDefs: OneColumnDef<T>[], position: 'left' | 'right' | 'center'): OneColumnDef<T>[] {

//   return columnDefs.filter(colDef => {

//     if (position === 'left') return colDef.pinned === 'left';

//     if (position === 'right') return colDef.pinned === 'right';

//     return !colDef.pinned;
//   });
// }

/**
 * Apply Default Column Definitions
 */
export function applyDefaultColumnDef<T>(columnDefs: OneColumnDef<T>[], defaultColumnDef: OneColumnDef<T>): OneColumnDef<T>[] {

  return columnDefs.map(colDef => ({
    ...defaultColumnDef,
    ...colDef
  }));
}

/**
 * One Column Params Resolver (Cell Renderer)
 */
export function resolveOneCellRendererParams<T>(prop: boolean | ((params: any) => boolean), params: OneCellRendererParams<T>): boolean {

  return typeof prop === 'function' ? prop(params) : !!prop;
}

/**
 * One Column Params Resolver (Generics)
 */
export function resolveOneColumDefParams<R>(prop: R | ((params: any) => R), params: any): R {

  return typeof prop === 'function' ? (prop as (p: any) => R)(params) : prop;
}

/**
 * One Column Params Resolver (Value Getter)
 */
export function resolveOneValueGetterParams<T, R>(prop: R | ((params: OneValueGetterParams<T>) => R), params: OneValueGetterParams<T>): R {

  return typeof prop === 'function' ? (prop as (p: OneValueGetterParams<T>) => R) (params): prop;
}