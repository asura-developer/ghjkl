import { Component } from '@angular/core';
import {CommoditySelection} from "../../../../data/models/commodity.model";
import {NgbActiveModal, NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from "rxjs";
import {CommodityModalComponent} from "../../../miscellaneous/commodity/commodity-modal/commodity-modal.component";
import {CommodityService} from "../../../miscellaneous/commodity/commodity.service";
import {MAX_BILL_NUMBER_LENGTH} from "../../../../data/models/constants/app-default-value.const";

@Component({
  selector: 'app-batch-add-container-modal',
  templateUrl: './batch-add-container-modal.component.html',
  styleUrl: './batch-add-container-modal.component.scss'
})
export class BatchAddContainerModalComponent {

  containerNumber: string = '';
  containerSeal: string = '';
  commodity: CommoditySelection = {};
  commodityId: string = '';
  commodityTypeAheadSearching: boolean = false;

  commodityRemark: string = '';

  constructor(
    public activeModal: NgbActiveModal,
    private CommodityService: CommodityService,
    private modalService: NgbModal,
  ) {
  }


  typeaheadSetCommodity: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.commodityTypeAheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.commodityTypeAheadSearching = false;

        return of([]);
      }
      return term.trim().length > 0 ? this.CommodityService.loadModalDataTypeahead({
        search: term.trim()
      }, 1, 5) : [];
    }),
    tap(() => this.commodityTypeAheadSearching = false),
  )

  focusoutCommodity() {
    this.refillCommodity();
  }

  refillCommodity() {

    let commodity = this.commodity ?? {};
    this.commodity = {};
    setTimeout(() => {
      this.commodity = commodity;
      this.commodityRemark = commodity ? commodity.commodityTitle : '';
    });
  }

  buttonSelectCommodityClicked() {
    const modalRef = this.modalService.open(CommodityModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.commodityId ? [this.commodityId] : [];

      const selectedCommodity: CommoditySelection = result?.commodities;

      if (selectedCommodity && selectedCommodity.commodityId) {
        this.setCommodity(selectedCommodity);
        this.commodityId = selectedCommodity.commodityId;
        this.commodityRemark = selectedCommodity ? selectedCommodity.commodityTitle : '';
      }


    }, () => {
    });
  }

  resetCommoditySelection() {

    this.commodityId = null;
    this.commodity = {};
    this.selectItemCommodityChanged(null);
  }

  setCommodity(commodity: CommoditySelection) {

    commodity && this.commodity.commodityId != commodity.commodityId
      ? this.commodity = commodity ?? {}
      : this.refillCommodity();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemCommodityChanged(result: any) {

    const selectedCommodity: CommoditySelection = result?.item;
    this.setCommodity(selectedCommodity ?? {});
    this.commodityId = selectedCommodity && selectedCommodity.commodityId ? selectedCommodity.commodityId : undefined;
  }

  close(): void {
    this.activeModal.dismiss();
  }

  save(): void {
    this.activeModal.close({
      containerNumber: this.containerNumber,
      containerSeal: this.containerSeal,
      commodity: this.commodity,
      commodityRemark: this.commodityRemark
    });
  }

  // method for compare the container number row and container seal row
  compareContainerNumberAndSeal(): boolean {
    const containerNumberLines = (this.containerNumber.match(/\n/g) || []).length;
    const containerSealLines = (this.containerSeal.match(/\n/g) || []).length;
    return (containerNumberLines === containerSealLines && this.containerNumber.length > 0 && this.containerSeal.length > 0);
  }

}
