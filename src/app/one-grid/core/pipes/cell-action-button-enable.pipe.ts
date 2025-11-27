import { Pipe, PipeTransform } from '@angular/core';
import { OneCellRendererParams } from '../models/one-column-def-types.model';

@Pipe({
  name: 'cellActionButtonEnable'
})
export class CellActionButtonEnablePipe<T> implements PipeTransform {

  transform(params: OneCellRendererParams<T> | null): boolean {

    if (!params) {
      
      return false;
    }

    const statusValues = Object.values(params);

    return statusValues.some(status => status === 1);
  }
}
