import { ChangeDetectorRef, inject, Pipe, PipeTransform } from '@angular/core';
import { OneRowNode } from '../instants/one-row-node.class';

@Pipe({
  name: 'gridEmptyMessage'
})
export class GridEmptyMessagePipe implements PipeTransform {

  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  transform(rowNodes: OneRowNode[]): boolean {

    this.cdr.detectChanges();

    return rowNodes && rowNodes.length === 0;
  }
}
