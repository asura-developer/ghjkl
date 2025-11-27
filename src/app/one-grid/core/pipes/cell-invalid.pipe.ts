import { Pipe, PipeTransform } from '@angular/core';
import { getCellError } from '../../helpers/one-validation.helper';
import { OneColumnDef } from '../models/one-column-def-types.model';
import { OneRowNode } from '../instants/one-row-node.class';

@Pipe({
  name: 'cellInvalid'
})
export class CellInvalidPipe<T> implements PipeTransform {

  transform(value: any, column: OneColumnDef<T>, node: OneRowNode<T>, allowedEdit: boolean, submitted: boolean): boolean {

    return getCellError(column, node, value, node.data) !== null && !(node.editing[column.field]) && !(column?.cellRendererParams?.validateSelectedRowOnly && !(node?.selected)) && allowedEdit && submitted;
  }
}
