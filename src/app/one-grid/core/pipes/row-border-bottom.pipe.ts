import { Pipe, PipeTransform } from '@angular/core';
import { OneRowNode } from '../instants/one-row-node.class';

@Pipe({
  name: 'rowBorderBottom',
})
export class RowBorderBottomPipe implements PipeTransform {

  transform(node: OneRowNode, gridType: 'master' | 'detail', visibleRowNodes: OneRowNode[], detailRowAutoHeight: boolean): boolean {

    return (
      gridType === 'master' ||
      (gridType === 'detail' && visibleRowNodes.length === 1) ||
      (gridType === 'detail' && !detailRowAutoHeight && node.cellStates['rowNumber'].value !== visibleRowNodes?.length)
    );
  }
}
