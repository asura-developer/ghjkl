import { Pipe, PipeTransform } from '@angular/core';
import { OneColumnDef } from '../models/one-column-def-types.model';
import { CellFieldValuePipe } from './cell-field-value.pipe';

@Pipe({
  name: 'cellStateGroupRenderer'
})
export class CellStateGroupRendererPipe<T> implements PipeTransform {

  private _cellFieldValue = new CellFieldValuePipe();

  transform(value: string, data: T, column: OneColumnDef): string {

    return value ? this._cellFieldValue.transform(data, column.field) : column?.cellRendererParams?.placeholder ?? '';
  }
}
