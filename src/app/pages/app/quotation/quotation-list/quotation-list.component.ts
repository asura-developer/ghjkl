import {Component, ElementRef, HostListener, TemplateRef, ViewChild} from '@angular/core';
import {
  ActiveStatusOption,
  APP_DATETIME_FORMAT,
  EnableStatusOption,
  ParentCustomerStatusOption
} from "../../../../data/models/constants/title-status-option.const";
import {CustomerSelection} from "../../../../data/models/customer.model";
import {ShipmentService} from "../../shipment/shipment.service";
import {CustomerService} from "../../customer/customer.service";
import {AgentService} from "../../agent/agent.service";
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
import {QuotationService} from "../quotation.service";
import {CustomerSignPreviewModalComponent} from "../customer-sign-preview-modal/customer-sign-preview-modal.component";
import {
  QuotationConfirmDeleteModalComponent
} from "../quotation-confirm-delete-modal/quotation-confirm-delete-modal.component";
import {SalesmanTeamSelection} from "../../../../data/models/salesman-team.model";
import {
  SalesmanTeamModalComponent
} from "../../../sales-marketing/salesman-team/salesman-team-modal/salesman-team-modal.component";
import {SalesmanTeamService} from "../../../sales-marketing/salesman-team/salesman-team.service";
import {UserAuthModalComponent} from "../../../admin/user-auth/user-auth-modal/user-auth-modal.component";
import {UserAuthSelection} from "../../../../data/models/user-auth.model";
import {UserAuthService} from "../../../admin/user-auth/user-auth.service";
import {SharedPreference} from "../../../../core/storages/shared-preference";
import {hasRequiredAuthority} from "../../../../core/helpers/authority.helper";
import {SalesmanSelection} from "../../../../data/models/salesman.modal";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";
import {ShippingService} from "../../shipping-service/shipping.service";
import {ShippingServiceSelection} from "../../../../data/models/shipping-service.modal";
import {
  ShippingServiceModalComponent
} from "../../shipping-service/shipping-service-modal/shipping-service-modal.component";

@Component({
  selector: 'app-quotation-list',
  templateUrl: './quotation-list.component.html',
  styleUrl: './quotation-list.component.scss'
})
export class QuotationListComponent {
  @ViewChild('printSection') printSection!: ElementRef;
  private gridApi!: OneGridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  search?: string;
  masterQuoteNumber?: string;
  quotationNumbers: string[] = [];
  copyNewStatus: number = 0;
  quotationBillData: any;


  mainData?: any;

  salesmanTeamId: string;
  salesReferenceId: string;
  salesmanTeam: SalesmanTeamSelection = {};
  salesmanTeamTypeaheadSearching = false;
  defaultSalesmanTeam: SalesmanTeamSelection = {};

  userAuthId?: string;
  userAuth ?: UserAuthSelection = {};
  userAuthTypeaheadSearching = false;

  salesmanId: string;
  salesman: SalesmanSelection = {};
  salesmanTypeaheadSearching = false;

  selectedQuotation: string[] = [];

  commodityCode?: string;
  commodityTitle?: string;

  customer: CustomerSelection;
  customerId?: string;
  customerTypeaheadSearching = false;


  shipmentServices: ShippingServiceSelection;
  shipmentServiceId?: string;
  shipmentServiceTypeaheadSearching = false;

  saveSubmitted = false;

  allowedAddSalesRef: boolean = false;

  createdFromAt: string;
  createdToAt: string;
  activeFromAt: string;
  activeToAt: string;
  expiredFromAt: string;
  expiredToAt: string;

  activeStatus?: number = null;
  enableStatus?: number = null;

  notAllowEdit: boolean = false;
  isCollapsed = true;
  isMobileScreen: boolean = false;
  printAreaStatus: boolean = false;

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
    editable: false,
    minWidth: 60,
    maxWidth: 220,
    alignContent: 'left',
    checkboxSelection: false,
    headerCheckboxSelection: false,
    suppressHeaderMenuButton: true,
  };

  public columnQuotationDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 100,
      minWidth: 100,
      // cellRendererParams: { gotoDetailButtonStatus: 1 , awarded_status:1,deleteButtonStatus:1 },
      cellRendererParams: { gotoDetailButtonStatus: 1 ,deleteButtonStatus:1 },
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'masterQuoteNumber',
      headerName: 'Quotation Number',
      maxWidth: 130,
      minWidth: 130,
    },
    {
      field: 'customer.accountNumber',
      headerName: 'Customer Account Number',
      maxWidth: 190,
      minWidth: 190,
    },
    {
      field: 'customer.customerName',
      headerName: 'Customer Name',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'shippingService.shippingServiceTitle',
      headerName: 'Shipping Service',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: "originCountry",
      headerName: 'Origin Location',
      valueGetter: (params) => {
        const { originCountry, originProvince, originDistrict, originCommune, originVillage } = params.data || {};
        const locationParts = [
          originVillage?.villageTitle,
          originCommune?.communeTitle,
          originDistrict?.districtTitle,
          originProvince?.provinceTitle,
          originCountry?.countryTitle,
        ]
          .filter(Boolean)
          .map((part: string) => part.toUpperCase());
        return locationParts.join(', ');
      },
      maxWidth: 400,
      minWidth: 400
    },
    {
      field: "destinationCountry",
      headerName: 'Destination Location',
      valueGetter: (params) => {
        const { destinationCountry, destinationProvince, destinationDistrict, destinationCommune, destinationVillage } = params.data || {};
        const locationParts = [
          destinationVillage?.villageTitle,
          destinationCommune?.communeTitle,
          destinationDistrict?.districtTitle,
          destinationProvince?.provinceTitle,
          destinationCountry?.countryTitle,
        ]
          .filter(Boolean)
          .map((part: string) => part.toUpperCase());
        return locationParts.join(', ');
      },
      maxWidth: 400,
      minWidth: 400
    },
    {
      field: 'activeStatus',
      headerName: 'Active',
      maxWidth: 80,
      minWidth: 80,
    },
    {
      field: 'activeAt',
      headerName: 'Active Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.activeAt ? this.datePipe.transform(params.data.activeAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'expireAt',
      headerName: 'Expire Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.expireAt ? this.datePipe.transform(params.data.expireAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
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
      headerName: 'Created Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.createdAt ? this.datePipe.transform(params.data.createdAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    }

  ]

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;

  constructor(
    private shipmentService: ShipmentService,
    private customerService: CustomerService,
    private logisticService: ShippingService,
    private agentService: AgentService,
    private tabMenuService: TabMenuService,
    private spinner: NgxSpinnerService,
    private modalService: NgbModal,
    private offcanvasService: NgbOffcanvas,
    private permission: PermissionService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private quotationService: QuotationService,
    private salesmanTeamService: SalesmanTeamService,
    private userAuthService: UserAuthService,
  ) {
    this.context = {componentParent: this};
  }

  ngOnInit(): void {

    this.userAuth = SharedPreference.getAuth().account

    this.allowedAddSalesRef = hasRequiredAuthority(["ACSCSM"]);

    this.loadSalesmanTeamSelection();

    this.gridFixedSize();
  }



  rowActionPreview(row: any) {

    const modalRef = this.modalService.open(CustomerSignPreviewModalComponent, {
      size: 'lg',
      backdrop: 'static'
    });

    modalRef.componentInstance.fileUrl = row?.data?.customerSignedFileManager?.fileUrl;
  }

  rowActionDeleted(row: any) {

    if (!this.permission.canPerformAction(["DELQTT"])) return;
    const modalRef = this.modalService.open(QuotationConfirmDeleteModalComponent, {
      size: 'lg',
      backdrop: 'static'
    });

    modalRef.componentInstance.masterQuotationId = row?.data?.masterQuotationId;

    modalRef?.result?.then((result) => {
      if(result?.res?.success) {
        this.loadData(1, this.pageSize);
      }
    });

  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.gridFixedSize()
  }

  gridFixedSize() {

    let grid_height = window.innerHeight - 406 - 48;
    this.isMobileScreen = window.innerWidth <= 576 ? true : false;

    if (grid_height <= 350) {
      grid_height = 350;
    }

    if (!this.isMobileScreen) {

      this.isCollapsed = true;
      this.offcanvasService.dismiss();
    }

    this.height = grid_height + 'px';
    this.filterHeight = grid_height + 48 + 'px';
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
  resetShipmentServiceSelection() {

    this.shipmentServices = {};
    this.shipmentServiceId = null;
    this.selectItemShipmentServiceChanged(null);
  }

  typeaheadSetShipmentService: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.shipmentServiceTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.shipmentServiceTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.logisticService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.shipmentServiceTypeaheadSearching = false),
  );

  selectItemShipmentServiceChanged(result: any) {

    const selectedShipmentService: ShippingServiceSelection = result?.item;

    this.setShipmentService(selectedShipmentService ?? {});
    this.shipmentServiceId = selectedShipmentService && selectedShipmentService.shippingServiceId ? selectedShipmentService.shippingServiceId : undefined;
  }

  focusoutShipmentService() {
    this.refillShipmentService();
  }

  refillShipmentService() {

    let companySystemModule = this.shipmentServices ?? {};
    this.shipmentServices = {};

    setTimeout(() => {
      this.shipmentServices = companySystemModule;
    });
  }

  buttonSelectShipmentServiceClicked() {

    const modalRef = this.modalService.open(ShippingServiceModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.excludeIds = this.shipmentServiceId ? [this.shipmentServiceId] : null;
    modalRef.result.then((result) => {

      let shipmentService: ShippingServiceSelection = result?.shipmentServices ?? null;

      if (shipmentService && shipmentService?.shippingServiceId) {

        this.setShipmentService(shipmentService);
        this.shipmentServiceId = shipmentService?.shippingServiceId;
      }
    }, () => {
    });
  }

  setShipmentService(shipmentService: ShippingServiceSelection) {

    shipmentService && this.shipmentServices?.shippingServiceId != shipmentService?.shippingServiceId ? this.shipmentServices = shipmentService ?? {} : this.refillShipmentService();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  resetSalesmanTeamSelection() {

    this.salesmanTeam = {};
    this.salesmanTeamId = null;
    this.salesReferenceId = null;
    this.selectItemSalesmanTeamChanged(null);
  }

  selectItemSalesmanTeamChanged(result: any) {

    const selectedSalesmanTeam: SalesmanTeamSelection = result?.item;

    this.setSalesmanTeam(selectedSalesmanTeam ?? {});
    this.salesmanTeamId = selectedSalesmanTeam && selectedSalesmanTeam.salesmanTeamId ? selectedSalesmanTeam.salesmanTeamId : undefined;
    this.salesReferenceId = selectedSalesmanTeam && selectedSalesmanTeam.salesReferenceId ? selectedSalesmanTeam.salesReferenceId : undefined;
  }

  typeaheadSetSalesmanTeam: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.salesmanTeamTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.salesmanTeamTypeaheadSearching = false;

        return of([]);
      }

      const params = { search: term.trim(), inAuthStatus: 0, showRelationStatus: 1, };
      return term.trim().length > 0 ? this.salesmanTeamService.loadModalDataTypeahead(params, 1, 5) : [];
    }),
    tap(() => this.salesmanTeamTypeaheadSearching = false),
  );

  focusoutSalesmanTeam() { this.refillSalesmanTeam(); }

  refillSalesmanTeam() {

    let salesmanTeam = this.salesmanTeam ?? {};
    this.salesmanTeam = {};

    setTimeout(() => { this.salesmanTeam = salesmanTeam; });
  }

  buttonSelectSalesmanTeamClicked() {

    const modalRef = this.modalService.open(SalesmanTeamModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.multipleSelected = false;
    modalRef.componentInstance.inAuthStatus = 0;
    modalRef.componentInstance.showRelationStatus = 1;
    modalRef.componentInstance.excludeSalesmanTeamIds = this.salesmanTeamId ? [this.salesmanTeamId] : [];

    modalRef.result.then((result) => {

      let salesmanTeam: SalesmanTeamSelection = result?.salesmanTeam ?? null;

      if (salesmanTeam && salesmanTeam?.salesmanTeamId) {

        this.setSalesmanTeam(salesmanTeam);
        this.salesmanTeamId = salesmanTeam?.salesmanTeamId;
        this.salesReferenceId = salesmanTeam?.salesReferenceId;
      }
    }, () => {});
  }

  setSalesmanTeam(salesmanTeam: SalesmanTeamSelection){

    salesmanTeam && this.salesmanTeam?.salesmanTeamId != salesmanTeam?.salesmanTeamId
      ? this.salesmanTeam = salesmanTeam ?? {}
      : this.refillSalesmanTeam();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  refillSalesman() {

    let salesman = this.salesman ?? {};
    this.salesman = {};
    setTimeout(() => { this.salesman = salesman; }, 15);
  }

  setSalesman(salesman: SalesmanSelection) {

    if (salesman && this.salesman.salesmanId != salesman.salesmanId) {
      this.salesman = salesman ?? {};
    } else {
      this.refillSalesman();
    }
  }


  // # endregion masterQuoteNumber
  onQuotationNumberSelectionChanged(event: any) {
    this.rowDataSelected = this.gridApi.getRowDataSelected();
  }

  // # region masterQuoteNumber
  addQuotationNumberTag(event: KeyboardEvent) {

    const data = this.masterQuoteNumber?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.quotationNumbers.includes(data);

      if (!isDataExist) this.quotationNumbers.push(data.replace(',', ''));

      setTimeout(() => this.masterQuoteNumber = "", 0);
    }
  }

  removeQuotationNumberTag(masterQuoteNumber: string) {

    lodash.remove(this.quotationNumbers, code => code === masterQuoteNumber);
  }

  pasteQuotationNumberTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newQuotationNumbers = lodash.difference(splitedData, this.quotationNumbers);

      if (newQuotationNumbers && newQuotationNumbers.length > 0) this.quotationNumbers.push(...newQuotationNumbers);

      setTimeout(() => this.masterQuoteNumber = "", 0);
    }
  }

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
        }
      }
      , () => {
      });
  }

  resetUserAuthSelection() {

    this.userAuthId = null;
    this.userAuth = {};
    this.selectItemUserAuthChanged(null);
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


  onActiveStatusSelectionChanged(value: any) {
    this.activeStatus = value;
  }



  onEnableStatusSelectionChanged(value: any) {
    this.enableStatus = value;
  }

  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
    this.quotationNumbers = [];
    this.masterQuoteNumber = null;
    this.customer = {};
    this.customerId = null;
    this.shipmentServices = {};
    this.shipmentServiceId = null;
    this.createdFromAt = null;
    this.createdToAt = null;
    this.activeStatus = null;
    this.enableStatus = null;
    this.activeFromAt = null;
    this.activeToAt = null;
    this.expiredFromAt = null;
    this.expiredToAt = null;
    this.salesmanTeam = {};
    this.salesmanTeamId = null;
    this.salesReferenceId = null;
    this.userAuth = {};
    this.userAuthId = null;
  }

  printAction(event: any) {
    if (!this.permission.canPerformAction(["PRNQTT"])) return;
    this.loadQuotationInvoiceStatementDetail(this.selectedQuotation);
  }

  searchAction() {

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {


    if (!this.permission.canPerformAction(["NEWQTT"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.quotation());
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLQTT"])) return;

    if (row.data && row.data.masterQuoteNumber && row.data.masterQuoteId) {
      // change to shipment back
      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.quotation(row.data.masterQuoteId, row.data.masterQuoteNumber ?? row.data.masterQuoteNumber, row.data));
    }
  }

  rowActionCopyNew(row: any) {
    if (!this.permission.canPerformAction(["CPYQTT"])) return;

    if (row.data && row.data.masterQuoteId && row.data.quotationKey) {

      let newData = { ...lodash.cloneDeep(row.data), copyStatus: 1 };


      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.quotation(row.data.masterQuoteId, row.data.quotationKey ?? row.data.quotationKey, newData));
    }
  }

  rowActionCopyReplace(row: any) {
    if (!this.permission.canPerformAction(["CPYQTT"])) return;

    if (row.data && row.data.masterQuoteId && row.data.quotationKey) {

      let newData = { ...lodash.cloneDeep(row.data), copyStatus: 1 , copyReplace: 1 };


      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.quotation(row.data.masterQuoteId, row.data.quotationKey ?? row.data.quotationKey, newData));
    }
  }


  quotationSelectionChanged(event: any) {
    const selectedRows = this.gridApi?.getRowDataSelected()
    this.selectedQuotation = [];
    selectedRows.forEach(row => {
      if (row.masterQuoteId) {
        this.selectedQuotation.push(row.masterQuoteId);
      }
    });
  }

  params() {

    return {

      search: this.search ?? null,

      quotationNumbers: this.masterQuoteNumber ? [...this.quotationNumbers, this.masterQuoteNumber] : this.quotationNumbers ?? [],
      customerIds: this.customerId ? [this.customerId] : [],
      shipmentServiceIds: this.shipmentServiceId ? [this.shipmentServiceId] : [],
      salesReferenceIds: this.salesReferenceId ? [this.salesReferenceId] : [],
      createdBy: this.userAuthId ?? null,

      activeStatus: this.activeStatus ? Number(this.activeStatus) : null,
      enableStatus: this.enableStatus ? Number(this.enableStatus) : null,

      createdFromAt: this.createdFromAt ? this.datePipe.transform(this.createdFromAt, 'yyyy-MM-dd HH:mm:ss') : null,
      createdToAt: this.createdToAt ? this.datePipe.transform(this.createdToAt, 'yyyy-MM-dd HH:mm:ss') : null,
      activeFromAt: this.activeFromAt ? this.datePipe.transform(this.activeFromAt, 'yyyy-MM-dd HH:mm:ss') : null,
      activeToAt: this.activeToAt ? this.datePipe.transform(this.activeToAt, 'yyyy-MM-dd HH:mm:ss') : null,
      expireFromAt : this.expiredFromAt ? this.datePipe.transform(this.expiredFromAt, 'yyyy-MM-dd HH:mm:ss') : null,
      expireToAt : this.expiredToAt ? this.datePipe.transform(this.expiredToAt, 'yyyy-MM-dd HH:mm:ss') : null,

      requestFields: [
        "customer",
        "issuedStatus",
        "shippingService",
        "customerSignedFileManager",
        "originLocation",
        "destinationLocation",
        "activeStatus",
        "createdBy",
        "createdAt",
        "activeAt",
        "expireAt"
      ],
      sorting: [
        {
          field: 'createdAt',
          status: 'desc'
        }
      ]
    };
  }

  loadQuotationInvoiceStatementDetail(masterQuoteId: string[], status: number = 0) {

    if (masterQuoteId) {



      this.spinner.show();

      this.quotationService.loadCustomerBill({
        quotationIds: masterQuoteId
      }).subscribe({

        next: (res: any) => {

          if (res.success && res?.payload) {

            this.quotationBillData = res.payload?.data;

            document.fonts.load('1em Moul').then(() => {
              if (document.fonts.check('1em Moul')) {
                setTimeout(() => {
                  this.printAreaStatus = true;
                  setTimeout(() => {
                    document.fonts.ready.then(() => {
                      window.print();
                    });
                  }, 100)
                }, 100)
              } else {
                console.log('Moul font failed to load');
              }
            });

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

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.quotationService.loadData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];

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

  loadSalesmanTeamSelection() {

    const params = {

      search: '',
      activeStatus: 1,
      enableStatus: 1,
      inAuthStatus: 1,
      showRelationStatus: 1,
      excludeSalesmanTeamIds: [],
      sorting: []
    };

    this.salesmanTeamService.loadModalData(params, 1, 10).subscribe({

      next: (res: any) => {

        const salesmanTeamList = res?.data ?? [];

        this.defaultSalesmanTeam = salesmanTeamList[0];

        if(this.defaultSalesmanTeam) {

          this.allowedAddSalesRef = true;

          this.setDefaultSalesmanTeam();
        }
      },
      error: (err: ResponseError) => {

        this.toastr.error(err.message, 'Operation');
      }
    });
  }

  private setDefaultSalesmanTeam() {

    if (!this.defaultSalesmanTeam) return;

    this.salesmanTeam = this.defaultSalesmanTeam;

    if (this.defaultSalesmanTeam.salesman && !this.salesman?.salesmanId) {

      this.setSalesman(this.defaultSalesmanTeam.salesman);
    }
  }

  pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

  goToFirst(event: any) { this.loadData(1, this.pageSize); }

  goToPrevious(event: any) { this.loadData(this.paginate.currentPage - 1, this.pageSize); }

  goToNext(event: any) { this.loadData(this.paginate.currentPage + 1, this.pageSize); }

  goToLast(event: any) { this.loadData(this.paginate.lastPage, this.pageSize); }

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.masterQuoteId; }

  protected readonly parentCustomerStatusOption = ParentCustomerStatusOption;
}

