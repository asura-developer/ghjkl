import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';

@Component({
  selector: 'app-cell-status',
  templateUrl: './cell-status.component.html',
  styleUrls: ['./cell-status.component.scss']
})
export class CellStatusComponent implements ICellRendererAngularComp {

  status?: boolean = false;

  public params!: ICellRendererParams;

  agInit(params: ICellRendererParams): void {
    
    this.params = params;

    this.status = this.params.data.status;
  }

  refresh(params: ICellRendererParams) {
    return false;
  }

  invokeCellStatusSelected(event: any) {
    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowStatusSelectedChanged({
        rowIndex: this.params.node?.rowIndex,
        data: this.params.data,
        control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
        value: this.status
      });
    }
  }
}
