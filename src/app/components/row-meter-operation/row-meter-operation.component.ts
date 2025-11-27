import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';

@Component({
  selector: 'app-row-meter-operation',
  templateUrl: './row-meter-operation.component.html',
  styleUrls: ['./row-meter-operation.component.scss']
})
export class RowMeterOperationComponent implements ICellRendererAngularComp{

  public params!: ICellRendererParams & { disabled_action_status: number, goto_list_status: number, deleted_status: number, show_ddc_device_test: number };

  agInit(params: ICellRendererParams & { disabled_action_status: number, goto_list_status: number, deleted_status: number, show_ddc_device_test: number }) {

    this.params = params;
    
  }

  refresh(params: ICellRendererParams & { disabled_action_status: number, goto_list_status: number, deleted_status: number, show_ddc_device_test: number }) {

    this.params = params;
    
    
    return true;
  }

  public invokeRowMeterPowerClicked() {

    if(this.params.context && this.params.data){

      this.params.context.componentParent.rowMeterPowerClicked({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }
}
