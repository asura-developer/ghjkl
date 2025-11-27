import { Pipe, PipeTransform } from '@angular/core';
import { OneRowNode } from '../instants/one-row-node.class';

@Pipe({
  name: 'cellLevelPadding'
})
export class CellLevelPaddingPipe implements PipeTransform {

  transform(level: number, factor: number): number {

    level += 1;
    
    return level * factor;
  }
}
