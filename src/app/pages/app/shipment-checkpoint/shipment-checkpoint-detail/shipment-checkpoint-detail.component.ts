import {ChangeDetectorRef, Component, ViewChild} from '@angular/core';
import {FormGroupDirective} from "@angular/forms";
import {
  MAX_BILL_NUMBER_LENGTH,
  MAX_DESCRIPTION_LENGTH
} from "../../../../data/models/constants/app-default-value.const";
import {SharedPreference} from "../../../../core/storages/shared-preference";
import {CheckPointSelection} from "../../../../data/models/check-point.model";
import {CompanySiteSelection} from "../../../../data/models/site.model";
import {UserAuthSelection} from "../../../../data/models/user-auth.model";
import {CustomerService} from "../../customer/customer.service";
import {LocationService} from "../../location/location.service";
import {TabMenuService} from "../../../../data/services/tab-menu.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {DatePipe} from "@angular/common";
import {PermissionService} from "../../../../data/services/permission.service";
import {CheckPointService} from "../../../miscellaneous/check-point/check-point.service";
import {SiteService} from "../../../admin/site/site.service";
import {UserAuthService} from "../../../admin/user-auth/user-auth.service";
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from "rxjs";
import {
  CheckPointModalComponent
} from "../../../miscellaneous/check-point/check-point-modal/check-point-modal.component";
import {SiteModalComponent} from "../../../admin/site/site-modal/site-modal.component";
import {UserAuthModalComponent} from "../../../admin/user-auth/user-auth-modal/user-auth-modal.component";
import {ResponseError} from "../../../../core/helpers/response-error";
import {ShipmentCheckpointService} from "../shipment-checkpoint.service";
import {ShipmentService} from "../../shipment/shipment.service";

@Component({
  selector: 'app-shipment-checkpoint-detail',
  templateUrl: './shipment-checkpoint-detail.component.html',
  styleUrl: './shipment-checkpoint-detail.component.scss'
})
export class ShipmentCheckpointDetailComponent {
  @ViewChild('f') f!: FormGroupDirective;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  operationStatus?: number ;
  functionStatus ?: number ;
  mainData?: any;


  maxPhoneLength = MAX_BILL_NUMBER_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;
  auth = SharedPreference.getUser();
  systemFunctions = SharedPreference.getSystemFunctions();


  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  copyStatus?: number;

  shipmentCheckPointId?: string;
  shipmentId ?: string;

  checkPointId?: string;
  checkPoint ?: CheckPointSelection = {};
  checkPointTypeaheadSearching = false;

  siteId?: string;
  site?: CompanySiteSelection = {};
  siteTypeaheadSearching = false;

  userAuthId?: string;
  userAuth ?: UserAuthSelection = {};
  userAuthTypeaheadSearching = false;

  contactPerson ?: string;
  contactPhone ?: string;

  remark ?: string;

  siteChecked = true;

  operationType: string = 'currentDateTime';

  checkPointDate!: string;


  ngOnInit(): void {



    if (this.mainData && this.mainData.data ) {
      this.operationStatus = 1;

      this.allowedEdit = true;

      this.notAllowEdit = true;

      this.userAuth = this.mainData.auth;

      this.contactPerson = this.mainData.auth.username;
      this.contactPhone = this.mainData.auth.contactPhone;

      if(this.mainData.data.shipmentData && this.mainData.data.shipmentData.shipmentId) {
        this.shipmentId = this.mainData.data.shipmentData.shipmentId;
      }


    }
  }

  public context: any;

  constructor(
    private shipmentService: ShipmentService,
    private customerService: CustomerService,
    private locationService: LocationService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService,
    private cdr: ChangeDetectorRef,
    private checkPointService: CheckPointService,
    private siteService: SiteService,
    private userAuthService: UserAuthService,
    private shipmentCheckpointService: ShipmentCheckpointService
  ) {

    this.mainData = this;
    this.context = {componentParent: this};
  }

  hasSystemAuthority(code: string): boolean {
    return this.mainData?.systemFunctions?.some(({ systemAuthorityCode }) => systemAuthorityCode === code);
  }


  // checkPointTypeahead
  typeaheadSetCheckPoint: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.checkPointTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.checkPointTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.checkPointService.loadModalDataTypeahead({
        search: term.trim()
      }, 1, 5) : [];
    }),
    tap(() => this.checkPointTypeaheadSearching = false),
  )

  focusoutCheckPoint() {
    this.refillCheckPoint();
  }

  refillCheckPoint() {

    let checkPoint = this.checkPoint ?? {};
    this.checkPoint = {};
    setTimeout(() => {
      this.checkPoint = checkPoint;
    });
  }

  buttonSelectCheckPointClicked() {
    const modalRef = this.modalService.open(CheckPointModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.checkPointId ? [this.checkPointId] : [];

      const selectedCheckPoint: CheckPointSelection = result?.checkPoints;

      if (selectedCheckPoint && selectedCheckPoint.checkPointId) {
        this.setCheckPoint(selectedCheckPoint);
        this.checkPointId = selectedCheckPoint.checkPointId;
      }


    }, () => {
    });

  }

  resetCompanyCustomerSelection() {

    this.checkPointId = null;
    this.checkPoint = {};
    this.selectItemCheckPointChanged(null);
  }

  setCheckPoint(checkPoint: CheckPointSelection) {

    checkPoint && this.checkPoint.checkPointId != checkPoint.checkPointId
      ? this.checkPoint = checkPoint ?? {}
      : this.refillCheckPoint();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemCheckPointChanged(result: any) {

    const selectedCheckPoint: CheckPointSelection = result?.item;
    this.setCheckPoint(selectedCheckPoint ?? {});
    this.checkPointId = selectedCheckPoint && selectedCheckPoint.checkPointId ? selectedCheckPoint.checkPointId : undefined;
  }

  // siteTypeahead
  typeaheadSetSite: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.siteTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.siteTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.siteService.loadModalDataTypeahead({
        search: term.trim(),
        showContactStatus: 1,
      }, 1, 5) : [];
    }),
    tap(() => this.siteTypeaheadSearching = false),
  )

  focusoutSite() {
    this.refillSite();
  }

  refillSite() {

    let site = this.site ?? {};
    this.site = {};
    setTimeout(() => {
      this.site = site;
      this.contactPerson = site?.contactPerson;
      this.contactPhone = site?.contactPhone;
    });
  }

  buttonSelectSiteClicked() {
    const modalRef = this.modalService.open(SiteModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.siteId ? [this.siteId] : [];


      const selectedSite: CompanySiteSelection = result?.site;

      this.contactPerson = selectedSite?.contactPerson;
      this.contactPhone = selectedSite?.contactPhone;


      if (selectedSite && selectedSite.siteId) {
        this.setSite(selectedSite);
        this.siteId = selectedSite.siteId;
      }

    }, () => {
    });
  }

  resetSiteSelection() {

    this.siteId = null;
    this.site = {};
    this.selectItemSiteChanged(null);
  }

  setSite(site: CompanySiteSelection) {

    site && this.site.siteId != site.siteId
      ? this.site = site ?? {}
      : this.refillSite();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemSiteChanged(result: any) {

    const selectedSite: CompanySiteSelection = result?.item;
    this.setSite(selectedSite ?? {});
    this.siteId = selectedSite && selectedSite.siteId ? selectedSite.siteId : undefined;
  }


  autoCompleteContactPersonAndContactPhone() {
    if(this.site && this.site.contactPerson && this.site.contactPhone) {
      this.contactPerson = this.site.contactPerson;
      this.contactPhone = this.site.contactPhone;
    }

  }

  autoCompleteContactPersonAndContactPhoneByUserAuth() {

    if(this.userAuth && this.userAuth.username) {
      this.contactPerson = this.userAuth.username ?? null;
      this.contactPhone = this.userAuth.contactPhone ?? null;
    }

  }

  // userAuthTypeahead
  typeaheadSetUserAuth: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.userAuthTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.userAuthTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.userAuthService.loadModalDataTypeahead({
        search: term.trim(),
      }, 1, 5) : [];
    }),
    tap(() => this.userAuthTypeaheadSearching = false),
  )

  focusoutUserAuth() {
    this.refillUserAuth();
  }

  refillUserAuth() {

    let userAuth = this.userAuth ?? {};
    this.userAuth = {};
    setTimeout(() => {
      this.userAuth = userAuth;
      this.autoFillContactPersonAndContactPhone();
    });
  }

  buttonSelectUserAuthClicked() {
    const modalRef = this.modalService.open(UserAuthModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

        modalRef.componentInstance.multipleSelected = false;

        modalRef.componentInstance.excludeIds = this.userAuthId ? [this.userAuthId] : [];

        const selectedUserAuth: UserAuthSelection = result?.userAuth;
        if (selectedUserAuth && selectedUserAuth.userAuthId) {
          this.setUserAuth(selectedUserAuth);
          this.userAuthId = selectedUserAuth.userAuthId;
          this.autoFillContactPersonAndContactPhone();
        }
      }
      , () => {
      });
  }

  resetUserAuthSelection() {

    this.userAuthId = null;
    this.userAuth = {};
    this.selectItemUserAuthChanged(null);
    this.autoFillContactPersonAndContactPhone();
  }

  setUserAuth(userAuth: UserAuthSelection) {

    userAuth && this.userAuth.userAuthId != userAuth.userAuthId
      ? this.userAuth = userAuth ?? {}
      : this.refillUserAuth();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemUserAuthChanged(result: any) {

    const selectedUserAuth: UserAuthSelection = result?.item;
    this.setUserAuth(selectedUserAuth ?? {});
    this.userAuthId = selectedUserAuth && selectedUserAuth.userAuthId ? selectedUserAuth.userAuthId : undefined;
  }

  autoFillContactPersonAndContactPhone() {

    if(this.userAuth && this.userAuth.username && this.userAuth.contactPhone) {
      this.contactPerson = this.userAuth.fullName;
      this.contactPhone = this.userAuth.contactPhone;
    }else {
      this.contactPerson = null;
      this.contactPhone = null;
    }
  }



  onSiteCheckBoxChanged(checked: boolean): void {
    this.siteChecked = checked;
    this.cdr.detectChanges(); // Manually trigger change detection
  }

  onOperationTypeChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'currentDateTime') {
      this.checkPointDate = null;

    } else if (value === 'customize') {
      this.checkPointDate = this.datePipe.transform(new Date(), "yyyy-MM-dd HH:mm:ss") ?? null;
    }
  }

  navItemIndexChanged(event: any) {
  }


  params() {
    return {
      shipmentId: this.shipmentId,
      checkPointId: this.checkPointId,
      siteId: this.siteId,
      checkPointBy : this.userAuth?.userAuthId,
      contactPerson: this.contactPerson,
      contactPhone: this.contactPhone,
      checkPointAt: this.datePipe.transform(this?.checkPointDate, "yyyy-MM-dd HH:mm:ss") ?? null,
      remarkDescription: this.remark,
    };
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWCHP"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipment());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVCHP"])) return;

    this.onSubmit();
  }

  onSubmit(): void {
    this.submitted = true;

    if (!this.validateAllFormControls()) {
      this.toastr.error('Please correct value in the form.', 'Validation Error');
      return;
    }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.shipmentCheckpointService.storeData(this.params()).subscribe(
        {
          next: (res: any) => {
            this.saveSubmitted = false;

            if (res.success ?? false) {
              this.toastr.success(res.message, 'Operation');
              this.allowedEdit = false;
              this.notAllowEdit = false;
              this.saved = true;
              this.shipmentCheckPointId = res.payload?.shipmentCheckPointId;

              this.spinner.hide();

            } else {
              this.spinner.hide();
              this.toastr.error(res.error.message, 'Operation');
            }

          },
          error: (err: ResponseError) => {

            this.toastr.error(err.message, 'Operation');
            this.saveSubmitted = false;
            this.spinner.hide();
          }
        }
      )


    }
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLCHP"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;
      // this.updateCustomerAddressesGrid();
    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      // this.passData(this.shipmentData);
    }

    // this.updatedAllRender();

  }

  validateAllFormControls(): boolean {
    if (!this.f || !this.f.form) {
      console.error('value is not initialized in the field.');
      return false;
    }

    let isValid = true;

    // Validate form controls
    Object.keys(this.f.form.controls).forEach(controlName => {
      const control = this.f.form.get(controlName);
      if (control) {
        control.markAsTouched();
        control.updateValueAndValidity();
        if (control.invalid) {
          isValid = false;
        }
      }
    });


    return isValid;
  }
}
