import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LocationSelectModalComponent } from 'src/app/pages/app/location/location-select-modal/location-select-modal.component';

@Component({
  selector: 'app-cell-location-select-modal',
  templateUrl: './cell-location-select-modal.component.html',
  styleUrl: './cell-location-select-modal.component.scss'
})
export class CellLocationSelectModalComponent implements ICellRendererAngularComp {

  selectedValue?: any;
  params: any;
  locationInfo: string = '';
  options: any[] = [];

  constructor(private modalService: NgbModal) { }

  agInit(params: ICellRendererParams): void {

    this.params = params;
    this.options = this.params?.options ?? [];
    this.selectedValue = this.params?.value ?? null;
    const data = this.params?.data;
    this.locationInfo = this.getLocationTitle(data);
  }

  refresh(params: ICellRendererParams): boolean {
    return false;
  }

  private getLocationTitle(data: any): string {

    const locationParts = [
      data?.village?.villageTitle,
      data?.commune?.communeTitle,
      data?.district?.districtTitle,
      data?.province?.provinceTitle,
      data?.country?.countryTitle
    ].filter(part => part);

    return locationParts.join(', ');
  }

  public invokeSelectionChanged(event: any): void {

    if (this.params.context && this.params.data) {

      this.params.context.componentParent.rowLocationSelectionChanged({

        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        field: this.params.field,
        control: 'cell' + this.params.colDef.field + '' + this.params.rowIndex,
        value: this.selectedValue

      });
    }
  }

  public resetSelection(): void {

    this.selectedValue = null;
    this.invokeSelectionChanged(null);
  }

  public buttonSelectItemClicked(): void {

    const modalRef = this.modalService.open(LocationSelectModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      if (result) {

        this.selectedValue = result;
        this.invokeSelectionChanged(result);
      }
    });
  }
}
