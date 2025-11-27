import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';

@Component({
  selector: 'app-cell-option-selector',
  templateUrl: './cell-option-selector.component.html',
  styleUrls: ['./cell-option-selector.component.scss']
})
export class CellOptionSelectorComponent implements ICellRendererAngularComp {

  selectedOption?: any;
  params: any;
  options: { text: string; value: any }[] = [];

  agInit(params: ICellRendererParams): void {
    this.params = params;
    this.options = this.params?.options ?? [];
    this.selectedOption = this.params?.value ?? null;
  }

  refresh(params: ICellRendererParams): boolean {
    return false;
  }

  invokeSelectionChanged(event: any): void {
    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowOptionSelectionChanged({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        field: this.params.colDef.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.data.referenceId,
        value: this.selectedOption
      });
    }
  }
}
