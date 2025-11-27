import { Pipe, PipeTransform } from '@angular/core';
import { getCellField } from '../../helpers/one-cell.helper';

@Pipe({
  name: 'cellSelected'
})
export class CellSelectedPipe implements PipeTransform {

  transform(rowIndex: number, field: string, selectedCells: Set<string>): boolean {

    if (!selectedCells) return false;

    return selectedCells.has(getCellField(rowIndex, field));
  }
}
