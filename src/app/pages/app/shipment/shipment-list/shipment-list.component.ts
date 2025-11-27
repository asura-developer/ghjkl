import {ChangeDetectorRef, Component, ElementRef, HostListener, TemplateRef, ViewChild} from '@angular/core';
import {
  ActiveStatusOption,
  APP_DATETIME_FORMAT,
  EnableStatusOption,
} from "../../../../data/models/constants/title-status-option.const";
import {CustomerSelection} from "../../../../data/models/customer.model";
import {CompanyAgentSelection} from "../../../../data/models/agent.model";
import {CustomerService} from "../../customer/customer.service";
import {TabMenuService} from "../../../../data/services/tab-menu.service";
import {NgxSpinnerService} from "ngx-spinner";
import {NgbModal, NgbOffcanvas} from "@ng-bootstrap/ng-bootstrap";
import {PermissionService} from "../../../../data/services/permission.service";
import {ToastrService} from "ngx-toastr";
import {DatePipe} from "@angular/common";
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from "rxjs";
import {CustomerModalComponent} from "../../customer/customer-modal/customer-modal.component";
import lodash from "lodash";
import {ResponseError} from "../../../../core/helpers/response-error";
import {ShipmentService} from "../shipment.service";
import {PrintOptionModalComponent} from "../print-option-modal/print-option-modal.component";
import {
  OneColumnDef,
  OneGridApi,
  OneGridGetRowIdParams,
  OneGridReadyEvent,
  OnePageSizeOption,
  OnePaginationParams
} from "../../../../one-grid";
import {ShippingService} from "../../shipping-service/shipping.service";
import {
  ShippingServiceModalComponent
} from "../../shipping-service/shipping-service-modal/shipping-service-modal.component";
import {ShippingServiceSelection} from "../../../../data/models/shipping-service.modal";
import {getShipmentList} from "../mock-data/shipment-list";


interface CustomerAddress {
  id: number;
  addressTitle: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  primaryStatus: number;
  allowedEdit: boolean;
  allowedDelete: boolean;
  city: string;
  country: string;
  isActive: number;
  activeAt?: string | null;
  expireAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  selected?: number;
  submitted?: boolean;
  f?: any;
}

@Component({
  selector: 'app-shipment-list',
  templateUrl: './shipment-list.component.html',
  styleUrl: './shipment-list.component.scss'
})
export class ShipmentListComponent {

  @ViewChild('printSection') printSection!: ElementRef;
  private gridApi!: OneGridApi<any>;
  height: string = (window.innerHeight - 406  ) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  search?: string;
  mblNumber?: string;
  mblNumbers: string[] = [];
  hblNumber?: string;
  hblNumbers: string[] = [];
  jobNumber?: string;
  jobNumbers: string[] = [];
  blCode?: string;
  blCodes: string[] = [];
  invoicePackingNumber?: string;
  invoicePackingNumbers: string[] = [];

  commodityCode?: string;
  commodityTitle?: string;

  customer: CustomerSelection;
  customerId?: string;
  customerTypeaheadSearching = false;

  agent: CompanyAgentSelection;
  agentId?: string;


  shippingService: ShippingServiceSelection;
  shippingServiceId?: string;
  shippingServiceTypeaheadSearching = false;

  createdFromAt: any;
  createdToAt: any;

  activeStatus?: number = null;
  enableStatus?: number = null;
  notAllowEdit: boolean = false;
  isCollapsed = true;
  isMobileScreen: boolean = false;

  pageSize: number = OnePageSizeOption[0];
  paginate: OnePaginationParams = {
    total: 0,
    currentPage: 1,
    lastPage: 1,
    perPage: 1,
    firstRowIndex: 1,
    lastRowIndex: 1,
  };

  defaultColumnDef: OneColumnDef<any> = {
    sortable: false,
    editable: true,
    updatable:false,
    minWidth: 60,
    maxWidth: 220,
    alignContent: 'left',
    checkboxSelection: false,
    headerCheckboxSelection: false,
    suppressHeaderMenuButton: true,
  };



  printAreaStatus: 0 | 1 | 2 | 3 | 4;


  columnDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      editable: false,
      valueGetter(params) { return params.rowIndex + 1; },
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 62,
      minWidth: 62,
      cellRendererParams: { gotoDetailButtonStatus: 1 },
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'shipmentTrackingNumber',
      headerName: 'Tracking Number',
      maxWidth: 150,
      minWidth: 150,
    },
    {
      field: 'mblNumber',
      headerName: 'MBL Number',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'hblNumber',
      headerName: 'HBL Number',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'jobNumber',
      headerName: 'Job Number',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'blCode',
      headerName: 'B/L Code',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'invoicePackingNumber',
      headerName: 'Invoice Packing Number',
      maxWidth: 180,
      minWidth: 180,
    },
    {
      field: 'customer.customerName',
      headerName: 'Customer',
      maxWidth: 140,
      minWidth: 140,
    },
    {
      field: 'shippingService.shippingServiceTitle',
      headerName: 'Shipping Service',
      maxWidth: 140,
      minWidth: 140,
    },
    {
      field: "shippingTerm",
      headerName: 'Shipping Term',
      valueGetter: (params) => {
        const shippingTermTitle = params.data?.shippingTerm?.shippingTermTitle || '';
        const shippingTermStatusTitle = params.data?.shippingTermStatus?.shippingTermStatusTitle || '';
        return shippingTermTitle && shippingTermStatusTitle
          ? `${shippingTermTitle} (${shippingTermStatusTitle})`
          : shippingTermTitle || shippingTermStatusTitle;
      },
      maxWidth: 200,
      minWidth: 200,
    },
    {
      field: 'checkPoint.checkPointTitle',
      headerName: 'Check Point',
      maxWidth: 140,
      minWidth: 140,
      sortable: true,
    },
    {
      field: "shipperLocation",
      headerName: 'Shipper Location',
      valueGetter: (params: any) => {
        const { shipperCountry, shipperProvince, shipperDistrict, shipperCommune, shipperVillage } = params.data || {};
        const locationParts = [
          shipperVillage?.villageTitle,
          shipperCommune?.communeTitle,
          shipperDistrict?.districtTitle,
          shipperProvince?.provinceTitle,
          shipperCountry?.countryTitle,
        ]
          .filter(Boolean)
          .map((part: string) => part.toUpperCase());
        return locationParts.join(', ');
      },
      maxWidth: 400,
      minWidth: 400,
    },
    {
      field: "consigneeLocation",
      headerName: 'Consignee Location',
      valueGetter: (params: any) => {
        const { consigneeCountry, consigneeProvince, consigneeDistrict, consigneeCommune, consigneeVillage } = params.data || {};
        const locationParts = [
          consigneeVillage?.villageTitle,
          consigneeCommune?.communeTitle,
          consigneeDistrict?.districtTitle,
          consigneeProvince?.provinceTitle,
          consigneeCountry?.countryTitle,
        ]
          .filter(Boolean)
          .map((part: string) => part.toUpperCase());
        return locationParts.join(', ');
      },
      maxWidth: 400,
      minWidth: 400,
    },
    {
      field: "createdBy.username",
      headerName: 'Created By',
      maxWidth: 140,
      minWidth: 140,
      sortable: true,
    },
    {
      field: 'createdAt',
      headerName: 'Active Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      editable: false,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.createdAt ? this.datePipe.transform(params.data.createdAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'updatedAt',
      headerName: 'Expire Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      editable: false,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.updatedAt ? this.datePipe.transform(params.data.updatedAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'activeStatus',
      headerName: 'Active',
      maxWidth: 80,
      minWidth: 80,
      // cellRendererParams: { enableComponentStatus: 1 },
    },
    {
      field: 'enableStatus',
      headerName: 'Enable',
      maxWidth: 80,
      minWidth: 80,
      // cellRendererParams: { enableComponentStatus: 1 },
    },
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;

  constructor(
    private shipmentService: ShipmentService,
    private customerService: CustomerService,
    private logisticService: ShippingService,
    private tabMenuService: TabMenuService,
    private spinner: NgxSpinnerService,
    private modalService: NgbModal,
    private offcanvasService: NgbOffcanvas,
    private permission: PermissionService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private cdr: ChangeDetectorRef
  ) {
    this.context = {componentParent: this};
  }

  ngOnInit(): void {
    this.gridFixedSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.gridFixedSize()
  }

  gridFixedSize() {

    let grid_height = window.innerHeight - 406 ;
    this.isMobileScreen = window.innerWidth <= 576 ? true : false;

    if (grid_height <= 350) {
      grid_height = 350;
    }

    if (!this.isMobileScreen) {

      this.isCollapsed = true;
      this.offcanvasService.dismiss();
    }

    this.height = grid_height + 'px';
    this.filterHeight = grid_height + 'px';
  }

  onGridReady(params: OneGridReadyEvent<any>) {
    this.gridApi = params.api;
  }

  openFilterContent(content: TemplateRef<any>) {

    if (this.isMobileScreen && content) {

      this.isCollapsed = true;

      this.offcanvasService.open(content, {position: 'end'});

    } else {

      this.isCollapsed = !this.isCollapsed;
    }
  }

  // customer typeahead
  resetCustomerSelection() {

    this.customer = {};
    this.customerId = null;
    this.selectItemCustomerChanged(null);
  }

  typeaheadSetCustomer: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.customerTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.customerTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.customerService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.customerTypeaheadSearching = false),
  );

  selectItemCustomerChanged(result: any) {

    const selectedCustomer: CustomerSelection = result?.item;

    this.setCustomer(selectedCustomer ?? {});
    this.customerId = selectedCustomer && selectedCustomer.customerId ? selectedCustomer.customerId : undefined;
  }

  focusoutCustomer() {
    this.refillCustomer();
  }

  refillCustomer() {

    let companySystemModule = this.customer ?? {};
    this.customer = {};

    setTimeout(() => {
      this.customer = companySystemModule;
    });
  }

  buttonSelectCustomerClicked() {

    const modalRef = this.modalService.open(CustomerModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.excludeIds = this.customerId ? [this.customerId] : null;
    modalRef.result.then((result) => {

      let customer: CustomerSelection = result?.customer ?? null;

      if (customer && customer?.customerId) {

        this.setCustomer(customer);
        this.customerId = customer?.customerId;
      }
    }, () => {
    });
  }

  setCustomer(customer: CustomerSelection) {

    customer && this.customer?.customerId != customer?.customerId ? this.customer = customer ?? {} : this.refillCustomer();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }


  // shipmentService typeahead
  resetShippingServiceelection() {

    this.shippingService = {};
    this.shippingServiceId = null;
    this.selectItemShipmentServiceChanged(null);
  }

  typeaheadSetShippingService: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.shippingServiceTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.shippingServiceTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.logisticService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.shippingServiceTypeaheadSearching = false),
  );

  selectItemShipmentServiceChanged(result: any) {

    const selectedShipmentService: ShippingServiceSelection = result?.item;

    this.setShippingService(selectedShipmentService ?? {});
    this.shippingServiceId = selectedShipmentService && selectedShipmentService.shippingServiceId ? selectedShipmentService.shippingServiceId : undefined;
  }

  focusoutShipmentService() {
    this.refillShipmentService();
  }

  refillShipmentService() {

    let companySystemModule = this.shippingService ?? {};
    this.shippingService = {};

    setTimeout(() => {
      this.shippingService = companySystemModule;
    });
  }

  buttonSelectShipmentServiceClicked() {

    const modalRef = this.modalService.open(ShippingServiceModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.excludeIds = this.shippingServiceId ? [this.shippingServiceId] : null;
    modalRef.result.then((result) => {

      let shippingService: ShippingServiceSelection = result?.shippingService ?? null;

      if (shippingService && shippingService?.shippingServiceId) {

        this.setShippingService(shippingService);
        this.shippingServiceId = shippingService?.shippingServiceId;
      }
    }, () => {
    });
  }

  setShippingService(shipmentService: ShippingServiceSelection) {

    shipmentService && this.shippingService?.shippingServiceId != shipmentService?.shippingServiceId ? this.shippingService = shipmentService ?? {} : this.refillShipmentService();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }


  // # region mblNumber
  addMblNumberTag(event: KeyboardEvent) {

    const data = this.mblNumber?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.mblNumbers.includes(data);

      if (!isDataExist) this.mblNumbers.push(data.replace(',', ''));

      setTimeout(() => this.mblNumber = "", 0);
    }
  }
  removeMblNumberTag(mblNumber: string) {

    lodash.remove(this.mblNumbers, code => code === mblNumber);
  }

  pasteMblNumberTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newMblNumbers = lodash.difference(splitedData, this.mblNumbers);

      if (newMblNumbers && newMblNumbers.length > 0) this.mblNumbers.push(...newMblNumbers);

      setTimeout(() => this.mblNumber = "", 0);
    }
  }

  // # region blCode
  addBlCodeTag(event: KeyboardEvent) {

    const data = this.blCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.blCodes.includes(data);

      if (!isDataExist) this.blCodes.push(data.replace(',', ''));

      setTimeout(() => this.blCode = "", 0);
    }
  }
  removeBlCodeTag(blCode: string) {

    lodash.remove(this.blCodes, code => code === blCode);
  }
  pasteBlCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newBlCodes = lodash.difference(splitedData, this.blCodes);

      if (newBlCodes && newBlCodes.length > 0) this.blCodes.push(...newBlCodes);

      setTimeout(() => this.blCode = "", 0);
    }
  }

  // # endregion invoicePackingNumber
  addInvoicePackingNumberTag(event: KeyboardEvent) {

    const data = this.invoicePackingNumber?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.invoicePackingNumbers.includes(data);

      if (!isDataExist) this.invoicePackingNumbers.push(data.replace(',', ''));

      setTimeout(() => this.invoicePackingNumber = "", 0);
    }
  }
  removeInvoicePackingNumberTag(invoicePackingNumber: string) {

    lodash.remove(this.invoicePackingNumbers, code => code === invoicePackingNumber);
  }
  pasteInvoicePackingNumberTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newInvoicePackingNumbers = lodash.difference(splitedData, this.invoicePackingNumbers);

      if (newInvoicePackingNumbers && newInvoicePackingNumbers.length > 0) this.invoicePackingNumbers.push(...newInvoicePackingNumbers);

      setTimeout(() => this.invoicePackingNumber = "", 0);
    }
  }


  // # endregion mblNumber
  onMblNumberSelectionChanged(event: any) {
    this.rowDataSelected = this.gridApi.getRowDataSelected();
  }

  // # region hblNumber
  addHblNumberTag(event: KeyboardEvent) {

    const data = this.hblNumber?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.hblNumbers.includes(data);

      if (!isDataExist) this.hblNumbers.push(data.replace(',', ''));

      setTimeout(() => this.hblNumber = "", 0);
    }
  }

  removeHblNumberTag(hblNumber: string) {

    lodash.remove(this.hblNumbers, code => code === hblNumber);
  }

  pasteHblNumberTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newHblNumbers = lodash.difference(splitedData, this.hblNumbers);

      if (newHblNumbers && newHblNumbers.length > 0) this.hblNumbers.push(...newHblNumbers);

      setTimeout(() => this.hblNumber = "", 0);
    }
  }

  // # region jobNumber
  addJobNumberTag(event: KeyboardEvent) {

    const data = this.jobNumber?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.jobNumbers.includes(data);

      if (!isDataExist) this.jobNumbers.push(data.replace(',', ''));

      setTimeout(() => this.jobNumber = "", 0);
    }
  }

  removeJobNumberTag(jobNumber: string) {

    lodash.remove(this.jobNumbers, code => code === jobNumber);
  }

  pasteJobNumberTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newJobNumbers = lodash.difference(splitedData, this.jobNumbers);

      if (newJobNumbers && newJobNumbers.length > 0) this.jobNumbers.push(...newJobNumbers);

      setTimeout(() => this.jobNumber = "", 0);
    }
  }


  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
    this.mblNumbers = [];
    this.mblNumber = null;
    this.hblNumbers = [];
    this.hblNumber = null;
    this.jobNumbers = [];
    this.jobNumber = null;
    this.customer = {};
    this.customerId = null;
    this.agent = {};
    this.agentId = null;
    this.shippingService = {};
    this.shippingServiceId = null;
    this.createdFromAt = null;
    this.createdToAt = null;
    this.activeStatus = null;
    this.enableStatus = null;
    this.invoicePackingNumbers = [];
    this.invoicePackingNumber = null;
    this.blCodes = [];
    this.blCode = null;
  }

  printAction(event: any) {

    const modalRef = this.modalService.open(PrintOptionModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'sm'
    });

    modalRef.componentInstance.title = 'Operation';
    modalRef.componentInstance.message = `Do you want to close operation?`;
    modalRef.result.then((result) => {

      this.printAreaStatus = result ?? 0;

      if (result !== 0) {

        this.spinner.show();

        setTimeout(() => {

          this.spinner.hide();

          setTimeout(() => window.print(), 1000);

        }, 1000);
      }
    });
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTCMD"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {


    if (!this.permission.canPerformAction(["NEWSHP"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipment());
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLSHP"])) return;

    if (row.data && row.data.shipmentId && row.data.shipmentTrackingNumber) {
      // change to shipment back
      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipment(row.data.shipmentId, row.data.shipmentTrackingNumber ?? row.data.shipmentTrackingNumber, row.data));
    }
  }

  params() {

    return {

      search: this.search ?? null,
      // commodityCodes: this.commodityCode ? [...this.commodityCodes, this.commodityCode] : this.commodityCodes ?? [],
      mblNumbers: this.mblNumber ? [...this.mblNumbers, this.mblNumber] : this.mblNumbers ?? [],
      hblNumbers: this.hblNumber ? [...this.hblNumbers, this.hblNumber] : this.hblNumbers ?? [],
      jobNumbers: this.jobNumber ? [...this.jobNumbers, this.jobNumber] : this.jobNumbers ?? [],
      blCodes: this.blCode ? [...this.blCodes, this.blCode] : this.blCodes ?? [],
      invoicePackingNumbers: this.invoicePackingNumber ? [...this.invoicePackingNumbers, this.invoicePackingNumber] : this.invoicePackingNumbers ?? [],
      customerIds: this.customerId ? [this.customerId] : [],
      // finalDestinationAgentIds: this.agentId ? [this.agentId] : [],
      shippingServiceIds: this.shippingServiceId ? [this.shippingServiceId] : [],
      activeStatus: this.activeStatus ? this.activeStatus : null,
      enableStatus: this.enableStatus ? this.enableStatus : null,

      createdFromAt: this.createdFromAt ? this.datePipe.transform(this.createdFromAt, 'yyyy-MM-dd HH:mm:ss') : null,
      createdToAt: this.createdToAt ? this.datePipe.transform(this.createdToAt, 'yyyy-MM-dd HH:mm:ss') : null,

      requestFields: [
        "customer",
        "agent",
        "shippingService",
        "shippingTerm",
        "checkPoint",
        "shipper",
        "shipperLocation",
        "consignee",
        "consigneeLocation",
        "activeStatus",
        "enableStatus",
        "createdBy",
        "createdAt",
        "createdInfo",
        "updatedBy",
        "updatedAt",
        "updatedInfo",
      ],
      sorting: [
        {
          field: 'createdAt',
          status: 'desc'
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.shipmentService.loadData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        // const data = res && res.data ? res.data : [];

        const response = getShipmentList(1, 25);

        const data = response?.payload?.data ?  response?.payload?.data : [] ;
        console.log("data",data)

        this.paginate.total = res.total;
        this.paginate.currentPage = res.currentPage;
        this.paginate.lastPage = res.lastPage;
        this.paginate.perPage = res.perPage;
        this.paginate.firstRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + ((data.length > 0) ? 1 : 0);
        this.paginate.lastRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + data.length;
        this.paginate = { ...this.paginate };
        this.rowData = data;

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

  pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

  goToFirst(event: any) { this.loadData(1, this.pageSize); }

  goToPrevious(event: any) { this.loadData(this.paginate.currentPage - 1, this.pageSize); }

  goToNext(event: any) { this.loadData(this.paginate.currentPage + 1, this.pageSize); }

  goToLast(event: any) { this.loadData(this.paginate.lastPage, this.pageSize); }

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.shipmentId; }
}
