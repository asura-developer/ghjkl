import { Component } from '@angular/core';
import { ICellRendererParams } from '@ag-grid-community/core';

@Component({
  selector: 'app-cell-active-status',
  templateUrl: './cell-active-status.component.html',
  styleUrls: ['./cell-active-status.component.scss']
})
export class CellActiveStatusComponent {

  activeStatus: string = '';
  params: ICellRendererParams<any, any, any>;

  agInit(params: ICellRendererParams<any, any, any>): void {
    this.params = params;
    this.updateActiveStatus(params.value);
  }

  refresh(params: ICellRendererParams<any, any, any>): boolean {
    this.params = params;
    this.updateActiveStatus(params.value);
    return false;
  }

  private updateActiveStatus(value: any): void {
    
    this.activeStatus = value === 1 ? 'Active' : value === 0 ? 'Inactive':'';
  }
}
