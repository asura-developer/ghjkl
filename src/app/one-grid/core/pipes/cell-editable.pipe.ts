import { Pipe, PipeTransform } from '@angular/core';
import { OneCellStates, OneColumnDef } from '../models/one-column-def-types.model';
import { OneRowNode } from '../instants/one-row-node.class';

@Pipe({
  name: 'cellEditable'
})
export class CellEditablePipe implements PipeTransform {

  transform(cellStates: OneCellStates, column: OneColumnDef, node: OneRowNode, editable: (column: OneColumnDef, node: OneRowNode) => boolean, updatable: (column: OneColumnDef, node: OneRowNode) => boolean, allowedEdit: boolean): boolean {

    if (cellStates) {

      return editable(column, node) && updatable(column, node) && allowedEdit && !(column?.cellRendererParams?.validateSelectedRowOnly && !node?.selected) && (node?.leaf && !(node?.group && node?.leafGroup) && !column?.autoGroupField || (!node?.leaf && (node?.group || node?.leafGroup) && column?.autoGroupField && column?.editableLevels?.includes(node.level)));
    }

    return false;
  }
}
