import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';

@Component({
  selector: 'app-row-checkio-operation',
  templateUrl: './row-checkio-operation.component.html',
  styleUrls: ['./row-checkio-operation.component.scss']
})
export class RowCheckIOOperationComponent implements ICellRendererAngularComp {

  public params!: ICellRendererParams & { disabled_action_status: number, goto_list_status: number, deleted_status: number, show_ddc_device_test: number };

  agInit(params: ICellRendererParams & { disabled_action_status: number, goto_list_status: number, deleted_status: number, show_ddc_device_test: number }) {

    this.params = params;
  }

  refresh(params: ICellRendererParams & { disabled_action_status: number, goto_list_status: number, deleted_status: number, show_ddc_device_test: number }) {

    this.params = params;
    return true;
  }

  public invokeRowCheckIn() {

    if(this.params.context && this.params.data){

      this.params.context.componentParent.rowCheckIn({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowRenewTransaction() {

    if(this.params.context && this.params.data){

      this.params.context.componentParent.rowRenewTransaction({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowCheckOut(){

    if(this.params.context && this.params.data){

      this.params.context.componentParent.rowCheckOut({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionDeleted(){

    if(this.params.context && this.params.data){

      this.params.context.componentParent.rowActionDeleted({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowActionTestDevice() {

    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowActionTestDevice({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }


}
