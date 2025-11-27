import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'gridPaddingNumber'
})
export class GridPaddingNumberPipe implements PipeTransform {

  transform(value: boolean, paddingIfTrue = 40, paddingIfFalse = 0): number {
    
    return value ? paddingIfTrue : paddingIfFalse;
  }
}
