import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';

@Component({
  selector: 'app-cell-clickable-location',
  templateUrl: './cell-clickable-location.component.html',
  styleUrl: './cell-clickable-location.component.scss'
})
export class CellClickableLocationComponent implements ICellRendererAngularComp {

    value?: any;
    params: any;

    agInit(params: ICellRendererParams): void {

      this.params = params;

      if(this.params && this.params.value){

        this.value = this.params?.value ?? null;
      }
    }

    refresh(params: ICellRendererParams) {

      return false;
    }

    public invokeLocationClick(event: any): void {
      // Check if next-level data is available
      if (this.params.data && this.params.data?.nextLocationStatus === 1) {
        if (this.params.context && this.params.data) {
          this.params.context.componentParent.rowLocationClick({
            rowIndex: this.params.node.rowIndex,
            data: this.params.data,
            field: this.params.field,
            control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
            value: this.value
          });
        }
      }
    }

    public invokeEllipsisClick(event: any): void {
      if (this.params.context && this.params.data) {

        this.params.context.componentParent.rowEllipsisClick({

          rowIndex: this.params.node.rowIndex,
          data: this.params.data,
          field: this.params.field,
          control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
          value: this.value

        });
      }
    }

}
