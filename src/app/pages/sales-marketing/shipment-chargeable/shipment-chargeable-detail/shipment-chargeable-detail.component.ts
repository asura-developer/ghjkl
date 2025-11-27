import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { MAX_CODE_LENGTH, MAX_TITLE_LENGTH, MAX_URL_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { ShipmentChargeable } from 'src/app/data/models/shipment-chargeable.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { ShipmentChargeableService } from '../shipment-chargeable.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { DatePipe } from '@angular/common';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { ToastrService } from 'ngx-toastr';
import { ChargeableStatusOptions } from 'src/app/data/models/constants/title-status-option.const';

@Component({
  selector: 'app-shipment-chargeable-detail',
  templateUrl: './shipment-chargeable-detail.component.html',
  styleUrl: './shipment-chargeable-detail.component.scss'
})
export class ShipmentChargeableDetailComponent {


  @ViewChild('f') f!: FormGroupDirective;

  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  shipmentChargeableData?: ShipmentChargeable;

  maxCodeLength = MAX_CODE_LENGTH
  maxTitleLength = MAX_TITLE_LENGTH
  maxUrlLength = MAX_URL_LENGTH

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  chargeableStatusOptions: { text: string, value: number }[] = ChargeableStatusOptions;
  
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  shipmentChargeableId?:    string;
  shipmentChargeableCode?:  string;
  shipmentChargeableTitle?: string;
  chargeableStatus:         number = null;

  sDimensionWeight:         number;
  sWeightCbmM3:             number;
  kgsCeilingValue:          number;
  kgsMinChargeValue:        number;
  kgsMinChargeablePcs:      number;
  cbmsCeilingValue:         number;
  cbmsMinChargeValue:       number;
  cbmsMinChargeablePcs:     number;

  cDimensionWeight:         number;
  cWeightCbmM3:             number;
  kgcCeilingValue:          number;
  kgcMinChargeValue:        number;
  kgcMinChargeablePcs:      number;
  cbmcCeilingValue:         number;
  cbmcMinChargeValue:       number;
  cbmcMinChargeablePcs:     number;
  
  enableStatus?:           boolean;
  activeAt?:                   any;
  expireAt?:                   any;

  createdBy?:    UserAuthSelection;
  createdAt?:    Date;
  updatedBy?:    UserAuthSelection;
  updatedAt?:    Date;

  public context: any;

  constructor(
    private shipmentChargeableService: ShipmentChargeableService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
  ){
    this.mainData = this;
    this.context = { componentParent: this };
  }


  ngOnInit(): void {

    if (this.mainData && this.mainData.data) { // OPERATION

      if (this.mainData.data.shipmentChargeableId ?? null) { // LOAD DETAIL

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.shipmentChargeableId ?? null);
      }
    } else { // NEW

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  navItemIndexChanged(event: any) {}

  chargeableStatusChange(value: number) {
    this.chargeableStatus = value;
  }

  //#region ACTION
  addTitleLanguageShipmentChargeableTitleAction() {

    if (!this.shipmentChargeableId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.shipmentChargeableId;
    modalRef.componentInstance.moduleEndpoint = 'shipment-chargeable/shipment-chargeable-title';
  }

  newAction(event: any) {

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipmentChargeable());
  }

  saveAction(event: any): void {
    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.shipmentChargeableData);
    }
  }
  //#endregion ACTION

  params(){

    return {
      shipmentChargeableId: this.shipmentChargeableId ?? null,
      shipmentChargeableCode: this.shipmentChargeableCode,
      shipmentChargeableTitle: this.shipmentChargeableTitle,
      chargeableStatus: this.chargeableStatus ?? null,

      sDimensionWeight: this.sDimensionWeight ? parseFloat(this.sDimensionWeight.toString()) : null,
      sWeightCbmM3: this.sWeightCbmM3 ? parseFloat(this.sWeightCbmM3.toString()) : null,
      kgsCeilingValue: this.kgsCeilingValue ? parseFloat(this.kgsCeilingValue.toString()) : null,
      kgsMinChargeValue: this.kgsMinChargeValue ? parseFloat(this.kgsMinChargeValue.toString()) : null,
      kgsMinChargeablePcs: this.kgsMinChargeablePcs ? parseFloat(this.kgsMinChargeablePcs.toString()) : null,
      cbmsCeilingValue: this.cbmsCeilingValue ? parseFloat(this.cbmsCeilingValue.toString()) : null,
      cbmsMinChargeValue: this.cbmsMinChargeValue ? parseFloat(this.cbmsMinChargeValue.toString()) : null,
      cbmsMinChargeablePcs: this.cbmsMinChargeablePcs ? parseFloat(this.cbmsMinChargeablePcs.toString()) : null,

      cDimensionWeight: this.cDimensionWeight ? parseFloat(this.cDimensionWeight.toString()) : null,
      cWeightCbmM3: this.cWeightCbmM3 ? parseFloat(this.cWeightCbmM3.toString()) : null,
      kgcCeilingValue: this.kgcCeilingValue ? parseFloat(this.kgcCeilingValue.toString()) : null,
      kgcMinChargeValue: this.kgcMinChargeValue ? parseFloat(this.kgcMinChargeValue.toString()) : null,
      kgcMinChargeablePcs: this.kgcMinChargeablePcs ? parseFloat(this.kgcMinChargeablePcs.toString()) : null,
      cbmcCeilingValue: this.cbmcCeilingValue ? parseFloat(this.cbmcCeilingValue.toString()) : null,
      cbmcMinChargeValue: this.cbmcMinChargeValue ? parseFloat(this.cbmcMinChargeValue.toString()) : null,
      cbmcMinChargeablePcs: this.cbmcMinChargeablePcs ? parseFloat(this.cbmcMinChargeablePcs.toString()) : null,

      enableStatus: this.enableStatus ? 1 : 0,
      activeAt: this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      expireAt: this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss') ?? null
    }
  }

  onSubmit(): void {

    this.submitted = true;

    if (!this.f.form.valid) {

      this.toastr.error('Field(s) required!', 'Validation!');
      return;
    }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.shipmentChargeableService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.shipmentChargeableId ?? null, this.operationStatus);

          } else {

            this.spinner.hide();
            this.toastr.error(res.error.message, 'Operation');
          }

          this.spinner.hide();
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.saveSubmitted = false;
          this.spinner.hide();
        }
      });
    }
  }

  loadDetail(shipmentChargeableId: string, status: number = 0) {

    if (shipmentChargeableId) {

      this.spinner.show();

      this.shipmentChargeableService.loadDetail({ shipmentChargeableId: shipmentChargeableId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.shipmentChargeableData = res.payload;
            this.passData(this.shipmentChargeableData);

            if (status == 1 && this.shipmentChargeableCode) {
              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-SHIPMENT-CHARGEABLE', this.tabMenuService.shipmentChargeable(this.shipmentChargeableId, this.shipmentChargeableTitle ?? this.shipmentChargeableCode, this.shipmentChargeableData));
            }
          }

          this.spinner.hide();

        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.saveSubmitted = false;
          this.spinner.hide();
        }
      });
    }
  }

  passData(res: ShipmentChargeable){

    this.shipmentChargeableId = res.shipmentChargeableId;
    this.shipmentChargeableCode = res.shipmentChargeableCode;
    this.shipmentChargeableTitle = res.shipmentChargeableTitle;
    this.chargeableStatus = res.chargeableStatus;

    this.sDimensionWeight = res.sDimensionWeight;
    this.sWeightCbmM3 = res.sWeightCbmM3;
    this.kgsMinChargeValue = res.kgsMinChargeValue;
    this.kgsMinChargeablePcs = res.kgsMinChargeablePcs;
    this.kgsCeilingValue = res.kgsCeilingValue;
    this.cbmsMinChargeValue = res.cbmsMinChargeValue;
    this.cbmsMinChargeablePcs = res.cbmsMinChargeablePcs;
    this.cbmsCeilingValue = res.cbmsCeilingValue;

    this.cDimensionWeight = res.cDimensionWeight;
    this.cWeightCbmM3 = res.cWeightCbmM3;
    this.kgcMinChargeValue = res.kgcMinChargeValue;
    this.kgcMinChargeablePcs = res.kgcMinChargeablePcs;
    this.kgcCeilingValue = res.kgcCeilingValue;
    this.cbmcMinChargeValue = res.cbmcMinChargeValue;
    this.cbmcMinChargeablePcs = res.cbmcMinChargeablePcs;
    this.cbmcCeilingValue = res.cbmcCeilingValue;

    this.enableStatus = res.enableStatus == 1? true : false;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;

    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.saved = false;
  }
}
