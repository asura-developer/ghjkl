import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'gridBodyMaxHeight'
})
export class GridBodyMaxHeightPipe implements PipeTransform {

  transform(gridType: string, maxHeight: number): number | null {
    
    return gridType === 'detail' && maxHeight > 0 ? maxHeight - 30 : null;
  }
}
