import { Pipe, PipeTransform } from '@angular/core';
import { OneRowNode } from '../instants/one-row-node.class';
import { OneCheckboxState, RowSelectionMode } from '../models/one-event-types.model';

@Pipe({
  name: 'headerCheckboxIndeterminate'
})
export class HeaderCheckboxIndeterminatePipe implements PipeTransform {

  transform(rowNodes: OneRowNode[], selectionMode: RowSelectionMode, state: OneCheckboxState): unknown {

    return rowNodes?.length > 0 && selectionMode === 'multiple' && state === 'indeterminate';
  }
}
