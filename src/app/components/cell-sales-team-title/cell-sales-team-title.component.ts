import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';

@Component({
  selector: 'app-cell-sales-team-title',
  templateUrl: './cell-sales-team-title.component.html',
  styleUrl: './cell-sales-team-title.component.scss'
})
export class CellSalesTeamTitleComponent implements ICellRendererAngularComp {

  value?: any;
  params: any;

  agInit(params: ICellRendererParams): void {

    this.params = params;

    if(this.params && this.params.value) {

      this.value = this.params?.value ?? null;
    }
  }

  refresh(params: ICellRendererParams): boolean {

    return false;
  }
}