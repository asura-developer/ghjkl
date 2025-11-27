import {Component, ElementRef, ViewChild} from '@angular/core';
import {FormGroupDirective} from "@angular/forms";
import {
  MAX_BILL_NUMBER_LENGTH,
  MAX_DESCRIPTION_LENGTH
} from "../../../../data/models/constants/app-default-value.const";
import {SharedPreference} from "../../../../core/storages/shared-preference";
import {LocationService} from "../../location/location.service";
import {TabMenuService} from "../../../../data/services/tab-menu.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {DatePipe} from "@angular/common";
import {PermissionService} from "../../../../data/services/permission.service";
import {ShipmentCheckpointService} from "../../shipment-checkpoint/shipment-checkpoint.service";
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from "rxjs";
import {ResponseError} from "../../../../core/helpers/response-error";
import {CompanyAgentSelection} from "../../../../data/models/agent.model";
import {AgentService} from "../../agent/agent.service";
import {AgentModalComponent} from "../../agent/agent-modal/agent-modal.component";
import {LocationTypeaheadSelection} from "../../../../data/models/location.model";
import {LocationSelectModalComponent} from "../../location/location-select-modal/location-select-modal.component";
import {ShipmentMethodSelection} from "../../../../data/models/shipment-method.model";
import {ShipmentMethodService} from "../../shipment-method/shipment-method.service";
import {
  ShipmentMethodModalComponent
} from "../../shipment-method/shipment-method-modal/shipment-method-modal.component";
import {OneColumnDef, OneGridApi, OneGridReadyEvent} from "../../../../one-grid";
import {APP_DATETIME_FORMAT} from "../../../../data/models/constants/title-status-option.const";
import {getAgentBillsByRouteId} from "../mock-data/shipment-route-item-charge.mock-data";
import {FileService} from "../../../shared/file/file.service";
import lodash from "lodash";
import {v4 as uuidv4} from 'uuid';

@Component({
  selector: 'app-shipment-route',
  templateUrl: './shipment-route.component.html',
  styleUrl: './shipment-route.component.scss'
})
export class ShipmentRouteComponent {

  @ViewChild('selectFileRef') selectFileRef!: ElementRef;
  @ViewChild('f') f!: FormGroupDirective;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  operationStatus?: number;
  functionStatus ?: number;
  private gridApi: OneGridApi<any>;
  private agentBillGridApi: OneGridApi<any>;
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

  shipmentRouteId?: string;
  shipmentId ?: string;
  includeShipmentMethodIds?: string[] = [];

  rowAgentItemCharge: any[] = [];
  rowAgentBillData: any[] = [];

  mblNumber?: string;
  hblNumber?: string;

  agent: CompanyAgentSelection = {};
  agentId?: string;
  agentTypeaheadSearching = false;

  shipperLocationTypeaheadSearching: boolean = false;
  shipperLocationData: LocationTypeaheadSelection = {};
  shipperCountryId: string;

  consigneeLocationTypeaheadSearching: boolean = false;
  consigneeLocationData: LocationTypeaheadSelection = {};
  consigneeCountryId: string;

  shippingMethod?: ShipmentMethodSelection = {};
  shippingMethodId?: string;
  shippingMethodTypeaheadSearching?: boolean = false;

  carrierName?: string;
  vesselName?: string;
  voyageNumber?: string;

  eta?: string;
  etd?: string;

  public defaultDef: OneColumnDef<any> = {
    sortable: false,
    editable: true,
    updatable: false,
    minWidth: 60,
    maxWidth: 220,
    alignContent: 'left',
    checkboxSelection: false,
    headerCheckboxSelection: false,
    suppressHeaderMenuButton: true,
  };

  public columnAgentItemChargeDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) {
        return params.rowIndex + 1;
      },
    },
    {
      field: 'item_charge_title',
      headerName: 'Statement Title',
      minWidth: 350,
      maxWidth: 350,
    },
    {
      field: 'quantity',
      headerName: 'Qty',
      minWidth: 80,
      maxWidth: 80,
    },
    {
      field: 'amount',
      headerName: 'Amount',
      minWidth: 140,
      maxWidth: 140,
      valueGetter: (params) => {
        return Number(params.data.amount).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }) + ' ' + (params.data.currency?.currencyCode ?? '')
      },
    },
    {
      field: 'total_amount',
      headerName: 'Total Amount',
      minWidth: 140,
      maxWidth: 140,
      valueGetter: (params) => {
        return Number(params.data.total_amount).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }) + ' ' + (params.data.currency?.currencyCode ?? '')
      },
    },
    {
      field: 'createdBy.username',
      headerName: 'Created By',
      maxWidth: 140,
      minWidth: 140,
    },
    {
      field: 'createdAt',
      headerName: 'Created Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      editable: false,
      alignContent: 'center',
      valueGetter: (params) => {
        return params?.data?.createdAt ? this.datePipe.transform(params.data.createdAt, APP_DATETIME_FORMAT) : APP_DATETIME_FORMAT
      }
    }

  ]

  public columnAgentBillDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) {
        return params.rowIndex + 1;
      },
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 120,
      minWidth: 120,
      cellRendererParams: {deleteButtonStatus: 1, viewButtonStatus: 1},
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: "fileTitle",
      headerName: 'Title',
      maxWidth: 220,
      minWidth: 220
    },
    {
      field: "fileDescription",
      headerName: 'Description',
      maxWidth: 600,
      minWidth: 600
    },
    {
      field: "fileManager.fileTitle",
      headerName: 'File',
      valueGetter: (params) => {
        return params.data.fileManager?.fileTitle + "." + params.data.fileManager?.fileExtension;
      },
      maxWidth: 220,
      minWidth: 220,
    }
  ];

  ngOnInit(): void {


    if (this.mainData && this.mainData.data) {

      console.log("shipmentRouteData:",this.mainData.data.shipmentData)

      this.operationStatus = 2;
      this.shipmentId = this.mainData.data.shipmentData.shipmentId ?? null;
      this.shipmentRouteId = this.mainData.data.shipmentData.shipmentRouteId ?? null;

      this.passData(this.mainData.data.shipmentData);

      this.loadRouteItemChargeData(this.mainData.data.shipmentData.shipmentRouteId)

    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;

      this.notAllowEdit = true;
    }

  }

  public context: any;

  constructor(
    private locationService: LocationService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService,
    private shipmentCheckpointService: ShipmentCheckpointService,
    private agentService: AgentService,
    private shipmentMethodService: ShipmentMethodService,
    private fileService: FileService
  ) {

    this.mainData = this;
    this.context = {componentParent: this};
  }

  hasSystemAuthority(code: string): boolean {
    return this.mainData?.systemFunctions?.some(({systemAuthorityCode}) => systemAuthorityCode === code);
  }


  // checkPointTypeahead
  typeaheadSetAgent: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.agentTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.agentTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.agentService.loadModalDataTypeahead({
        search: term.trim()
      }, 1, 5) : [];
    }),
    tap(() => this.agentTypeaheadSearching = false),
  )

  focusoutAgent() {
    this.refillAgent();
  }

  refillAgent() {

    let agent = this.agent ?? {};
    this.agent = {};
    setTimeout(() => {
      this.agent = agent;
    });
  }

  buttonSelectAgentClicked() {
    const modalRef = this.modalService.open(AgentModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.multipleSelected = false;
    modalRef.componentInstance.excludeCompanyAgentIds = this.agentId ? [this.agentId] : [];

    modalRef.result.then((result) => {

      const selectedAgent: CompanyAgentSelection = result?.companyAgents;

      if (selectedAgent && selectedAgent.agentId) {
        this.setAgent(selectedAgent);
        this.agentId = selectedAgent.agentId;
      }

    }, () => {
    });

  }

  resetAgentSelection() {

    this.agentId = null;
    this.agent = {};
    this.selectItemAgentChanged(null);
  }

  setAgent(agent: CompanyAgentSelection) {

    agent && this.agent.agentId != agent.agentId
      ? this.agent = agent ?? {}
      : this.refillAgent();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemAgentChanged(result: any) {

    const selectedAgent: CompanyAgentSelection = result?.item;
    this.setAgent(selectedAgent ?? {});
    this.agentId = selectedAgent && selectedAgent.agentId ? selectedAgent.agentId : undefined;
  }

  // shipping method
  typeaheadSetShippingMethod: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.shippingMethodTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.shippingMethodTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.shipmentMethodService.loadModalDataTypeahead({
        search: term.trim()
      }, 1, 5) : [];
    }),
    tap(() => this.shippingMethodTypeaheadSearching = false),
  )

  focusoutShippingMethod() {
    this.refillShippingMethod();
  }

  refillShippingMethod() {

    let shippingMethod = this.shippingMethod ?? {};
    this.shippingMethod = {};
    setTimeout(() => {
      this.shippingMethod = shippingMethod;
    });
  }

  buttonSelectShippingMethodClicked() {
    const modalRef = this.modalService.open(ShipmentMethodModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.includeShipmentMethodIds = this.includeShipmentMethodIds;

    modalRef.result.then((result) => {

      const selectedShippingMethod: ShipmentMethodSelection = result?.shipmentMethods;

      if (selectedShippingMethod && selectedShippingMethod.shippingMethodId) {
        this.setShippingMethod(selectedShippingMethod);
        this.shippingMethodId = selectedShippingMethod.shippingMethodId;
      }

    }, () => {
    });

  }

  resetShippingMethodSelection() {

    this.shippingMethodId = null;
    this.shippingMethod = {};
    this.selectItemShippingMethodChanged(null);
  }

  setShippingMethod(shippingMethod: ShipmentMethodSelection) {

    shippingMethod && this.shippingMethod.shippingMethodId != shippingMethod.shippingMethodId
      ? this.shippingMethod = shippingMethod ?? {}
      : this.refillShippingMethod();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemShippingMethodChanged(result: any) {

    const selectedShippingMethod: ShipmentMethodSelection = result?.item;
    this.setShippingMethod(selectedShippingMethod ?? {});
    this.shippingMethodId = selectedShippingMethod && selectedShippingMethod.shippingMethodId ? selectedShippingMethod.shippingMethodId : undefined;
  }

  // location data location selection
  buttonSelectShipperLocationClicked() {
    const modalRef = this.modalService.open(LocationSelectModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl',
    });

    modalRef.result.then((result) => {
      if (result?.location) {

        modalRef.componentInstance.multipleSelected = false;

        const selectedShipperLocation: LocationTypeaheadSelection = result?.location;

        if (selectedShipperLocation && selectedShipperLocation.country.countryId) {
          this.setShipperLocation(selectedShipperLocation);
        }

      }
    }, () => {
    });
  }

  typeaheadSetShipperLocation: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.shipperLocationTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.shipperLocationTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.locationService.loadLocationTypeahead({
        search: term.trim(),
        activeStatus: 1,
        enableStatus: 1,
        sorting: [
          {field: 'countryTitle', order: 'asc'},
          {field: 'provinceTitle', order: 'asc'},
          {field: 'districtTitle', order: 'asc'},
          {field: 'communeTitle', order: 'asc'},
          {field: 'villageTitle', order: 'asc'},
        ]
      }, 1, 10) : [];
    }),
    tap(() => this.shipperLocationTypeaheadSearching = false),
  )

  focusoutShipperLocation() {
    this.refillShipperLocation();
  }

  refillShipperLocation() {

    let shipperLocationData = this.shipperLocationData ?? {};
    this.shipperLocationData = {};
    setTimeout(() => {
      this.shipperLocationData = shipperLocationData;
    });
  }

  resetShipperLocationSelection() {

    this.shipperCountryId = null;
    this.shipperLocationData = {};
    this.selectItemShipperLocationChanged(null);
  }

  setShipperLocation(shipperLocationData: LocationTypeaheadSelection) {

    shipperLocationData && this.shipperLocationData?.country?.countryId != shipperLocationData?.country?.countryId
      ? this.shipperLocationData = shipperLocationData ?? {}
      : this.refillShipperLocation();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemShipperLocationChanged(result: any) {

    const selectedShipperLocationData: LocationTypeaheadSelection = result?.item;
    this.setShipperLocation(selectedShipperLocationData ?? {});
    this.shipperCountryId = selectedShipperLocationData && selectedShipperLocationData?.country?.countryId ? selectedShipperLocationData?.country?.countryId : undefined;
  }

  getShipperLocation(): string | null {
    if (this.shipperLocationData?.locationTitle) {
      return this.shipperLocationData.locationTitle.toUpperCase();
    }

    const locationParts = [
      this.shipperLocationData?.village?.villageTitle,
      this.shipperLocationData?.commune?.communeTitle,
      this.shipperLocationData?.district?.districtTitle,
      this.shipperLocationData?.province?.provinceTitle,
      this.shipperLocationData?.country?.countryTitle
    ].filter(part => !!part);

    return locationParts.length ? locationParts.join(', ').toUpperCase() : null;
  }

  // consignee location typeahead
  typeaheadSetConsigneeLocation: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.consigneeLocationTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.consigneeLocationTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.locationService.loadLocationTypeahead({
        search: term.trim(),
        activeStatus: 1,
        enableStatus: 1,
        sorting: [
          {field: 'countryTitle', order: 'asc'},
          {field: 'provinceTitle', order: 'asc'},
          {field: 'districtTitle', order: 'asc'},
          {field: 'communeTitle', order: 'asc'},
          {field: 'villageTitle', order: 'asc'},
        ]
      }, 1, 10) : [];
    }),
    tap(() => this.consigneeLocationTypeaheadSearching = false),
  )

  focusoutConsigneeLocation() {
    this.refillConsigneeLocation();
  }

  refillConsigneeLocation() {

    let consigneeLocationData = this.consigneeLocationData ?? {};
    this.consigneeLocationData = {};
    setTimeout(() => {
      this.consigneeLocationData = consigneeLocationData;
    });
  }


  resetConsigneeLocationSelection() {

    this.consigneeCountryId = null;
    this.consigneeLocationData = {};
    this.selectItemConsigneeLocationChanged(null);
  }

  setConsigneeLocation(consigneeLocationData: LocationTypeaheadSelection) {

    consigneeLocationData && this.consigneeLocationData?.country?.countryId != consigneeLocationData?.country?.countryId
      ? this.consigneeLocationData = consigneeLocationData ?? {}
      : this.refillConsigneeLocation();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemConsigneeLocationChanged(result: any) {


    const selectedConsigneeLocationData: LocationTypeaheadSelection = result?.item;
    this.setConsigneeLocation(selectedConsigneeLocationData ?? {});
    this.consigneeCountryId = selectedConsigneeLocationData && selectedConsigneeLocationData?.country?.countryId ? selectedConsigneeLocationData?.country?.countryId : undefined;
  }

  buttonSelectConsigneeLocationClicked() {
    const modalRef = this.modalService.open(LocationSelectModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl',
    });

    modalRef.result.then((result) => {
      if (result?.location) {


        modalRef.componentInstance.multipleSelected = false;

        const selectedConsigneeLocation: LocationTypeaheadSelection = result?.location;

        if (selectedConsigneeLocation && selectedConsigneeLocation.country.countryId) {
          this.setConsigneeLocation(selectedConsigneeLocation);
        }

      }
    }, () => {
    });
  }

  getConsigneeLocation(): string | null {
    if (this.consigneeLocationData?.locationTitle) {
      return this.consigneeLocationData.locationTitle.toUpperCase();
    }

    const locationParts = [
      this.consigneeLocationData?.village?.villageTitle,
      this.consigneeLocationData?.commune?.communeTitle,
      this.consigneeLocationData?.district?.districtTitle,
      this.consigneeLocationData?.province?.provinceTitle,
      this.consigneeLocationData?.country?.countryTitle
    ].filter(part => !!part);

    return locationParts.length ? locationParts.join(', ').toUpperCase() : null;
  }

  navItemIndexChanged(event: any) {
  }

  rowActionDelete(event) {

  }

  onGridReady(params: OneGridReadyEvent<any>): void {
    this.gridApi = params.api;

  }

  onGridAgentBillReady(params: OneGridReadyEvent<any>): void {
    this.agentBillGridApi = params.api;

  }

  uploadMultipleFile(files: File[], parentId?: string): void {

    if (files && files.length > 0) {

      let formData = new FormData();

      for (let file of files) {

        formData.append('files', file, file.name);
      }

      this.spinner.show();

      this.fileService.uploadMultiple(formData).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {


            if (res.payload.data?.length > 0) {


              for (let file of res.payload.data) {

                this.rowAgentBillData.push(file);
              }

              // this.onGridAgentBillReady();

            }
            this.spinner.hide();
          }
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.spinner.hide();
        }
      });
    }
  }

  onFileChanged(event: any) {

    const element = event.currentTarget as HTMLInputElement;

    const files: FileList = element.files;

    if (files && files.length > 0) {

      this.uploadMultipleFile(Array.from(files));
    }
  }

  selectFileAction(): void {

    this.selectFileRef.nativeElement.click();
  }

  loadRouteItemChargeData(shipmentRouteId: string) {

    const data = getAgentBillsByRouteId(shipmentRouteId);

    // console.log(data)

    this.rowAgentItemCharge = data[0].items

    // this.rowAgentItemCharge(data)

  }

  addItemCharge() {
    let itemCharge = {
      referenceId: uuidv4(),
      statementTitle: '',
      amount: 0,
      qty: 1,
    };


    // Add the new route to rowRouteData
    this.rowAgentItemCharge = this.rowAgentItemCharge && this.rowAgentItemCharge.length > 0 ? lodash.concat(this.rowAgentItemCharge, [itemCharge]) : [itemCharge];

    this.gridApi.setRowData(this.rowAgentItemCharge);

  }

  passData(res: any) {

    this.mblNumber = res.mblNumber;
    this.hblNumber = res.hblNumber;
    this.carrierName = res.carrierName;
    this.vesselName = res.vesselName;
    this.voyageNumber = res.voyageNumber;
    this.eta = this.datePipe.transform(res.eta, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.etd = this.datePipe.transform(res.etd, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.agent = {
      agentName: res.agent,
      agentId: res.agentId
        ?? null
    };
    console.log('passData', res);
  }


  params() {
    return {
      shipmentId: this.shipmentId,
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

    if (!this.permission.canPerformAction(["UNLSHP"])) return;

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

  printAction(event: any) {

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

  protected readonly maxBillNumberLength = MAX_BILL_NUMBER_LENGTH;
}
