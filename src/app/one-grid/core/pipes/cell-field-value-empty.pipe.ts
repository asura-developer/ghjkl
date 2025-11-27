import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'cellFieldValueEmpty'
})
export class CellFieldValueEmptyPipe<T = any> implements PipeTransform {

  transform(data: T, field: string): boolean {

    if (!data) {

      return true;
    }
    
    const value = field.split('.').reduce((obj: any, key: string) => obj?.[key], data);
    
    return value === null || value === undefined || value === '';
  }
}
