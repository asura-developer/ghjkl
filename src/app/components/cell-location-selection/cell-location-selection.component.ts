import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { Component } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommuneModalComponent } from 'src/app/pages/app/location/commune-modal/commune-modal.component';
import { CountryModalComponent } from 'src/app/pages/app/location/country-modal/country-modal.component';
import { DistrictModalComponent } from 'src/app/pages/app/location/district-modal/district-modal.component';
import { ProvinceModalComponent } from 'src/app/pages/app/location/province-modal/province-modal.component';

@Component({
  selector: 'app-cell-location-selection',
  templateUrl: './cell-location-selection.component.html',
  styleUrl: './cell-location-selection.component.scss'
})
export class CellLocationSelectionComponent implements ICellRendererAngularComp {

  selectedValue?: any;
  params: any;
  options: any[] = [];
  placeholder: string = '';
  locationStatus: number;

  constructor(
    private modalService: NgbModal
  ) { }

  agInit(params: ICellRendererParams): void {
    this.params = params;
    this.options = this.params?.options ?? [];
    this.placeholder = this.params?.placeholder ?? '';
    this.selectedValue = this.params?.value ?? null;
    this.locationStatus = this.params?.locationStatus ?? 0;
  }

  refresh(params: ICellRendererParams): boolean {
    return false;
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

    const locationStatus = this.params?.locationStatus ?? 0;
    const countryId = this.params?.data?.country?.countryId ?? null;
    const provinceId = this.params?.data?.province?.provinceId ?? null;
    const districtId = this.params?.data?.district?.districtId ?? null;

    if ((locationStatus === 2 && !countryId) ||
        (locationStatus === 3 && !provinceId) ||
        (locationStatus === 4 && !districtId)) {
      return;
    }

    let modalComponent;
    switch (locationStatus) {
      case 1: modalComponent = CountryModalComponent; break;
      case 2: modalComponent = ProvinceModalComponent; break;
      case 3: modalComponent = DistrictModalComponent; break;
      case 4: modalComponent = CommuneModalComponent; break;
      default: return;
    }

    const modalRef = this.modalService.open(modalComponent, { size: 'lg', backdrop: 'static' });

    if (locationStatus === 2) {
      modalRef.componentInstance.countryIds = countryId ? [countryId] : [];
    } else if (locationStatus === 3) {
      modalRef.componentInstance.provinceIds = provinceId ? [provinceId] : [];
    } else if (locationStatus === 4) {
      modalRef.componentInstance.districtIds = districtId ? [districtId] : [];
    }

    modalRef.result.then((result) => {
      if (result) {
        this.handleModalResult(result, locationStatus);
      }
    }, () => {});
  }

  private handleModalResult(result: any, locationStatus: number): void {

    let selection;
    switch (locationStatus) {
      case 1: selection = result?.country; break;
      case 2: selection = result?.province;  break;
      case 3: selection = result?.district; break;
      case 4: selection = result?.commune; break;
      default: return;
    }

    if (selection) {
      this.selectedValue = selection;
      this.invokeSelectionChanged(selection);
    }
  }
}
