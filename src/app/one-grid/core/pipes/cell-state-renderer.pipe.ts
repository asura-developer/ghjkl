import { Pipe, PipeTransform } from '@angular/core';
import { OneCellStates } from '../models/one-column-def-types.model';

@Pipe({
  name: 'cellStateRenderer'
})
export class CellStateRendererPipe implements PipeTransform {

  transform(cellStates: OneCellStates | null | undefined, field: string): string {

    const value = cellStates?.[field]?.value;

    if (value === null || value === undefined) {

      return null;
    }
    
    if (typeof value === 'string' && value.trim() === '') {

      return null;
    }

    return value;
  }
}
