import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-cell-modal-section',
  templateUrl: './cell-modal-section.component.html',
  styleUrl: './cell-modal-section.component.scss'
})
export class CellModalSectionComponent {

  value?: any;
  params: any;

  constructor(private modalService: NgbModal) { }

  agInit(params: ICellRendererParams): void {

    this.params = params;
    if (this.params && (this.params.value || this.params.value === 0)) {
      
      this.value = this.params?.value ?? null;
    }
  }

  refresh(params: ICellRendererParams) {

    return false;
  }

  public invokeTextChanged(event: any) {

    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowModalChanged({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        field: this.params.colDef.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.data.referenceId,
        value: this.value
      });
    }
  }
}
