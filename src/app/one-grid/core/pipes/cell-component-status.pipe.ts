import { Pipe, PipeTransform } from '@angular/core';
import { OneCellRendererParams } from '../models/one-column-def-types.model';

@Pipe({
  name: 'cellComponentStatus'
})
export class CellComponentStatusPipe implements PipeTransform {

  transform(params: OneCellRendererParams): boolean {

    // return params?.enableComponentStatus === 1 || params?.activeComponentStatus === 1;
    return null;
  }
}
