import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CurrencyModalComponent } from 'src/app/pages/admin/currency/currency-modal/currency-modal.component';

@Component({
  selector: 'app-cell-dual-input-value',
  templateUrl: './cell-dual-input-value.component.html',
  styleUrl: './cell-dual-input-value.component.scss'
})
export class CellDualInputValueComponent implements ICellRendererAngularComp {

  value: any;
  params: any;

  constructor(
    private modalService: NgbModal
  ) { }

  agInit(params: ICellRendererParams): void {
    this.params = params;

    if (this.params && this.params.value) {

      this.value = this.params.value ?? { start: '',middle:'', end: '' };
    }
  }

  refresh(params: ICellRendererParams): boolean {
    return false;
  }

  invokeInputValueChanged(event: any, field: 'start' |'middle' | 'end'): void {

    if (this.params.context && this.params.data) {

      this.value[field] = event;

      this.params.context.componentParent.rowDualInputChanged({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        field: this.params.colDef.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.data.referenceId,
        value: this.value
      });
    }

  }

  invokeCurrencyInputChanged(event:any): void {

    const currency = event.currency;

    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowCurrencySelectionChanged({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        field: this.params.colDef.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.data.referenceId,
        value: currency
      });
    }
  }

  buttonSelectCurrencyClicked(): void {

    const modalRef = this.modalService.open(CurrencyModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
    modalRef.result.then((result) => {

      if (result?.currency) {
        this.invokeCurrencyInputChanged(result);
      }
    });
  }
}
