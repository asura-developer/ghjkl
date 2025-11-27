import { Pipe, PipeTransform } from '@angular/core';
import { OneRowNode } from '../instants/one-row-node.class';
import { RowSelectionMode } from '../models/one-event-types.model';

@Pipe({
  name: 'headerCheckboxDisabled'
})
export class HeaderCheckboxDisabledPipe implements PipeTransform {

  transform(rowNodes: OneRowNode[], selectionMode: RowSelectionMode, allowedEdit): boolean {

    return rowNodes?.length === 0 || selectionMode !== 'multiple' || !allowedEdit;
  }
}
