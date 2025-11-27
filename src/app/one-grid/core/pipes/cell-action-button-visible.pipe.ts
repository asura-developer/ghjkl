import { Pipe, PipeTransform } from '@angular/core';
import { OneColumnDef } from '../models/one-column-def-types.model';
import { OneRowNode } from '../instants/one-row-node.class';

@Pipe({
  name: 'cellActionButtonVisible'
})
export class CellActionButtonVisiblePipe implements PipeTransform {

  transform(column: OneColumnDef, node: OneRowNode): boolean {

    return (node?.leaf && !(node?.group && node?.leafGroup) && !column?.autoGroupField) || (!node?.leaf && (node?.group || node?.leafGroup) && column?.autoGroupField && column?.editableLevels?.includes(node.level));
  }
}
