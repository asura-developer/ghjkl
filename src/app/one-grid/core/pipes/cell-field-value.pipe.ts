import { Pipe, PipeTransform } from '@angular/core';
import { getFieldValue } from '../../helpers/one-cell.helper';

@Pipe({
  name: 'cellFieldValue'
})
export class CellFieldValuePipe<T = any> implements PipeTransform {

  transform(data: T, field: string): string {

    const value = getFieldValue(data, field);

    if (value === null || value === undefined) {

      return null;
    }
    
    if (typeof value === 'string' && value.trim() === '') {

      return null;
    }

    return value;
  }
}
