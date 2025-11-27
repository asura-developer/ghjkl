import { ICellRendererParams } from '@ag-grid-community/core';
import { ChangeDetectorRef, Component } from '@angular/core';

@Component({
  selector: 'app-cell-select-enable-status',
  templateUrl: './cell-select-enable-status.component.html',
  styleUrl: './cell-select-enable-status.component.scss'
})
export class CellSelectEnableStatusComponent {

    value?: any;
    params: any;
    options: { text: string; value: any }[] = [];

    constructor(private cdr: ChangeDetectorRef) {}
  
    agInit(params: ICellRendererParams): void {
      this.params = params;
      this.options = this.params?.options ?? [];
      this.value = this.params?.value ?? null;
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
          value: this.value
        });
      }

      this.cdr.detectChanges();
    }
}
