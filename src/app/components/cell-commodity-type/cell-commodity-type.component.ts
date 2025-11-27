import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommodityTypeSelection } from 'src/app/data/models/commodity-type.model';
import { CommodityTypeModalComponent } from 'src/app/pages/miscellaneous/commodityType/commodity-type-modal/commodity-type-modal.component';

@Component({
  selector: 'app-cell-commodity-type',
  templateUrl: './cell-commodity-type.component.html',
  styleUrl: './cell-commodity-type.component.scss'
})
export class CellCommodityTypeComponent {
  commodityType: CommodityTypeSelection;
  params: any;

  constructor(private modalService: NgbModal) {}

  agInit(params: ICellRendererParams): void {
    this.params = params;
    this.commodityType = params?.value || null;
  }

  refresh(params: ICellRendererParams): boolean {
    this.params = params;
    this.commodityType = params?.value || null;
    return true;
  }

  invokeCommodityTypeInputChanged(event: any): void {

    this.commodityType = event?.commodityType ?? event;

    if (this.params?.context?.componentParent && this.params?.data) {
      this.params.context.componentParent.rowCommodityTypeSelectionChanged({
        rowIndex: this.params.node?.rowIndex,
        data: this.params.data,
        field: this.params.colDef.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.data.referenceId,
        value: this.commodityType,
      });
    }
  }

  buttonSelectCommodityTypeClicked(): void {
    const modalRef = this.modalService.open(CommodityTypeModalComponent, { windowClass: 'modal-holder', centered: true, backdrop: 'static', size: 'xl'});

    modalRef.result.then((result) => {
        if (result?.commodityType) {
          this.invokeCommodityTypeInputChanged(result);
        }
      })
      .catch(() => {
        // Handle modal dismissal if needed
      });
  }

  filterNumericInput(event: any): void {
    const inputElement = event.target as HTMLInputElement;
    let sanitizedValue = inputElement.value.replace(/[^0-9.]/g, '');

    // Remove multiple dots
    if ((sanitizedValue.match(/\./g) || []).length > 1) {
      sanitizedValue = sanitizedValue.replace(/\.+$/, '');
    }

    inputElement.value = sanitizedValue;
    this.invokeCommodityTypeInputChanged(sanitizedValue);
  
  }
}
