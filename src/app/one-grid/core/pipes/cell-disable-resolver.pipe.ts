import { Pipe, PipeTransform } from '@angular/core';
import { OneRowNode } from '../instants/one-row-node.class';
import { resolveOneCellRendererParams } from '../../helpers/one-column-def.helper';
import { OneColumnDef } from '../models/one-column-def-types.model';

@Pipe({
  name: 'cellDisableResolver'
})
export class CellDisableResolverPipe implements PipeTransform {

  transform(node: OneRowNode, column: OneColumnDef, context: any, allowedEdit: boolean): boolean {

    if (!column || !node) return false;

    return resolveOneCellRendererParams(column.disable, {
      node,
      data: node.data,
      columnDef: column,
      rowIndex: node.rowIndex,
      context
    }) || !allowedEdit;
  }

}
