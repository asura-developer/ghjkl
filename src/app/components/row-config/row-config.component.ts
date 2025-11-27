import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';

@Component({
  selector: 'app-row-config',
  templateUrl: './row-config.component.html',
  styleUrls: ['./row-config.component.scss']
})
export class RowConfigComponent implements ICellRendererAngularComp {

  public params!: ICellRendererParams;

  agInit(params: ICellRendererParams<any, any, any>): void {
    this.params = params;
  }
  refresh(params: ICellRendererParams<any, any, any>): boolean {

    this.params = params;
    return true;
  }

  public invokeRowConfigDdcDeviceInterfaceModule() {

    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowActionConfigInterfaceModule({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowConfigDdcDeviceModule() {
    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowActionConfigDeviceModule({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowConfigDdcMeter() {
    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowActionConfigDdcMeter({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowConfigDdcMeterModule() {

    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowActionConfigDdcMeterModule({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  public invokeRowConfigDdcMeterObject() {

    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowActionConfigDdcMeterObject({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
      });
    }
  }

  

}
