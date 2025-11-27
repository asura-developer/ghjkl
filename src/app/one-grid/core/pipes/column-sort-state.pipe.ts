import { Pipe, PipeTransform } from '@angular/core';
import { OneSortModel } from '../models/one-grid-types.model';

@Pipe({
  name: 'columnSortState'
})
export class ColumnSortStatePipe implements PipeTransform {

  transform(field: string, sortModel: OneSortModel[]): 'asc' | 'desc' | null {

    if (!sortModel || !field) return null;

    return sortModel.find(s => s.colId === field)?.sort ?? null;
  }
}
