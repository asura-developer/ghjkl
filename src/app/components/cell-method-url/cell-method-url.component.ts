import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';

@Component({
  selector: 'app-cell-method-url',
  templateUrl: './cell-method-url.component.html',
  styleUrls: ['./cell-method-url.component.scss']
})
export class CellMethodUrlComponent implements ICellRendererAngularComp {
  
  method: string = 'get';
  url: string = '';

  public params!: ICellRendererParams & { disabled_action_status: number };

  agInit(params: ICellRendererParams & { disabled_action_status: number }) {
    this.params = params;

    this.method = params.data?.ddc_interface_module_method && ['get', 'post', 'put', 'delete'].includes(params.data?.ddc_interface_module_method.toLowerCase()) ? params.data?.ddc_interface_module_method.toLowerCase() : 'get';
    this.url = params.data?.ddc_interface_module_endpoint ?? null;
  }
  refresh(params: ICellRendererParams) {
    return false;
  }


  invokeSelectMethodChanged(event: any) {
    if (this.params.context && this.params.data) {

      this.params.context.componentParent.selectMethodChanged({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
        value: this.method
      });
    }
  }

  invokeUrlChanged(event: any) {
    if (this.params.context && this.params.data) {

      this.params.context.componentParent.cellUrlChanged({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
        value: this.url
      });
    }
  }
}
