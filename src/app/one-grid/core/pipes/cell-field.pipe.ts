import { Pipe, PipeTransform } from '@angular/core';
import { getCellField } from '../../helpers/one-cell.helper';

@Pipe({
  name: 'cellField'
})
export class CellFieldPipe implements PipeTransform {

  transform(rowIndex: number, field: string): string {

    if (rowIndex === null || rowIndex === undefined || !field) return '';
    
    return getCellField(rowIndex, field);
  }
}
