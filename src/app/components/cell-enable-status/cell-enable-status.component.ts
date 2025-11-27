import { Component } from '@angular/core';
import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';

@Component({
  selector: 'app-cell-enable-status',
  templateUrl: './cell-enable-status.component.html',
  styleUrls: ['./cell-enable-status.component.scss']
})
export class CellEnableStatusComponent implements ICellRendererAngularComp {
  
  enableStatus: string = '';
  params: ICellRendererParams<any, any, any>;

  agInit(params: ICellRendererParams): void {
    this.params = params;
    this.updateEnableStatus(params.value);
  }

  refresh(params: ICellRendererParams): boolean {
    this.params = params;
    this.updateEnableStatus(params.value); 
    return false;
  }

  private updateEnableStatus(value: any): void {
    
    this.enableStatus = value === 1 ? 'Enabled' : value === 0 ? 'Disabled':'';
  }
}
