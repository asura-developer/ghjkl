import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'cellNumberValue'
})
export class CellNumberValuePipe implements PipeTransform {

  transform(value: any): number | undefined {

    if (value === null || value === undefined) return undefined;
    
    return Number(value);
  }
}
