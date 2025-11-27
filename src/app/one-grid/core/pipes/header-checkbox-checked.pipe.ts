import { ChangeDetectorRef, inject, Pipe, PipeTransform } from '@angular/core';
import { OneRowNode } from '../instants/one-row-node.class';
import { OneCheckboxState, RowSelectionMode } from '../models/one-event-types.model';

@Pipe({
  name: 'headerCheckboxChecked'
})
export class HeaderCheckboxCheckedPipe implements PipeTransform {

  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  transform(rowNodes: OneRowNode[], selectionMode: RowSelectionMode, state: OneCheckboxState): boolean {

    this.cdr.detectChanges();

    return rowNodes?.length > 0 && selectionMode === 'multiple' && state === 'checked';
  }
}
