import { Pipe, PipeTransform } from '@angular/core';
import { resolveOneValueGetterParams } from '../../helpers/one-column-def.helper';
import { OneColumnDef } from '../models/one-column-def-types.model';
import { OneRowNode } from '../instants/one-row-node.class';
import _ from 'lodash';

@Pipe({
  name: 'cellValueGetter'
})
export class CellValueGetterPipe<T = any> implements PipeTransform {

  transform(data: T, node: OneRowNode, column: OneColumnDef, context: any): string {

    return resolveOneValueGetterParams(column.valueGetter, {
      data,
      rowIndex: node.rowIndex,
      node: node,
      context: context
    });
  }
}
