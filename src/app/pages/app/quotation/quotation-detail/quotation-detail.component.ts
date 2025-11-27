import {ChangeDetectorRef, Component, HostListener, ViewChild} from '@angular/core';
import {FormGroupDirective} from "@angular/forms";
import {
  MAX_BILL_NUMBER_LENGTH,
  MAX_DESCRIPTION_LENGTH
} from "../../../../data/models/constants/app-default-value.const";
import {SharedPreference} from "../../../../core/storages/shared-preference";
import {TabMenuService} from "../../../../data/services/tab-menu.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {DatePipe} from "@angular/common";
import {PermissionService} from "../../../../data/services/permission.service";
import {ResponseError} from "../../../../core/helpers/response-error";
import {SalesmanTeamSelection} from "../../../../data/models/salesman-team.model";
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from "rxjs";
import {
  SalesmanTeamModalComponent
} from "../../../sales-marketing/salesman-team/salesman-team-modal/salesman-team-modal.component";
import {SalesmanSelection} from "../../../../data/models/salesman.modal";
import {SalesmanTeamService} from "../../../sales-marketing/salesman-team/salesman-team.service";
import {hasRequiredAuthority} from "../../../../core/helpers/authority.helper";
import {CustomerSelection} from "../../../../data/models/customer.model";
import {CustomerModalComponent} from "../../customer/customer-modal/customer-modal.component";
import {CustomerService} from "../../customer/customer.service";
import {LocationSelectModalComponent} from "../../location/location-select-modal/location-select-modal.component";
import {LocationSelection, LocationTypeaheadSelection} from "../../../../data/models/location.model";
import {LocationService} from "../../location/location.service";
import {
  CompanyBranchCurrencyModalComponent
} from "../../../admin/company-branch-currency/company-branch-currency-modal/company-branch-currency-modal.component";
import {CompanyCurrencySelection} from "../../../../data/models/company-currency.model";
import {CompanyBranchCurrencyService} from "../../../admin/company-branch-currency/company-branch-currency.service";
import {QuotationService} from "../quotation.service";
import lodash from "lodash";
import {CommodityModalComponent} from "../../../miscellaneous/commodity/commodity-modal/commodity-modal.component";
import {QuotationInvoiceStatementService} from "../../quotation-invoice-statement/quotation-invoice-statement.service";
import {
  ShipmentChargeableModalComponent
} from "../../../sales-marketing/shipment-chargeable/shipment-chargeable-modal/shipment-chargeable-modal.component";
import {
  ReimbursementStatementTypeModalComponent
} from "../../reimbursement-statement-type/reimbursement-statement-type-modal/reimbursement-statement-type-modal.component";
import {
  QuotationIssuedConfirmModalComponent
} from "../quotation-issued-confirm-modal/quotation-issued-confirm-modal.component";
import {CustomerSignConfirmModalComponent} from "../customer-sign-confirm-modal/customer-sign-confirm-modal.component";
import {number} from "echarts";
import {checkValidFileViewerExtension} from "../../../../core/helpers/common.helper";
import {FileViewerModalComponent} from "../../../shared/file/file-viewer-modal/file-viewer-modal.component";
import {
  ExpansionChangedEvent,
  OneColumnDef,
  OneGridApi,
  OneGridGetRowIdParams,
  OneGridReadyEvent,
  ValidationRules
} from "../../../../one-grid";
import {v4 as uuidv4} from 'uuid';
import {QuotationMapperService} from "./QuotationMapperService";
import {APP_DATETIME_FORMAT} from 'src/app/data/models/constants/title-status-option.const';
import {ShippingService} from "../../shipping-service/shipping.service";
import {ShippingServiceSelection} from "../../../../data/models/shipping-service.modal";
import {
  ShippingServiceModalComponent
} from "../../shipping-service/shipping-service-modal/shipping-service-modal.component";
import {GenerationStats, QuotationDataGeneratorService} from "./generate";
import {ItemChargeModalComponent} from "../../item-charge/item-charge-modal/item-charge-modal.component";

@Component({
  selector: 'app-quotation-detail',
  templateUrl: './quotation-detail.component.html',
  styleUrl: './quotation-detail.component.scss'
})
export class QuotationDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  private quotationCommodityGridApi!: OneGridApi<any>;
  private gridApi!: OneGridApi<any>;
  private quotationHistoryApi!: OneGridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  operationStatus?: number;
  functionStatus ?: number;
  mainData?: any;
  quotationData ?: any;
  quotationBillData ?: any;
  rowQuotationSectionData: any[] = [];
  rowQuotationCommodityData: any[] = [];
  rowIssuedHistoryData: any[] = [];
  rowQuotationInvoiceStatementData: any[] = [];
  rowQuotationReimbursementStatementData: any[] = [];

  unlockCheck?: boolean = false;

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


  allowedAddSalesRef: boolean = false;

  isCustomerSelected: boolean = false;

  masterQuotationId?: string;
  masterQuotationNumber?: string;

  masterQuoteId?: string;

  quotationCode?: string;
  masterQuoteNumber?: string;
  quotationKey?: string;

  salesmanTeamId: string;
  salesmanTeam: SalesmanTeamSelection = {};
  salesmanTeamTypeaheadSearching = false;

  salesReferenceId?: string;
  defaultSalesmanTeam: SalesmanTeamSelection = {};

  salesmanId: string;
  salesman: SalesmanSelection = {};
  salesmanTypeaheadSearching = false;

  customerId?: string;
  customer: CustomerSelection = {};
  customerTypeaheadSearching = false;

  customerName?: string;
  customerAddress?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactName?: string;
  customerPosition?: string;

  shippingServiceId?: string;
  shippingService: ShippingServiceSelection = {};
  shippingServiceTypeaheadSearching = false;

  location: LocationSelection = {};

  originLocationTypeaheadSearching: boolean = false;
  originLocationData: LocationTypeaheadSelection = {};
  originLocation: string = '';
  originCountryId: string;

  destinationLocationTypeaheadSearching: boolean = false;
  destinationLocationData: LocationTypeaheadSelection = {};
  destinationCountryId: string;
  destinationLocation: string = '';

  companyCurrencyId?: string;
  companyCurrency: CompanyCurrencySelection = {};
  companyCurrencyTypeaheadSearching = false;

  copyReplaceStatus?: number;

  vatAmount?: number;
  vatRate?: number;
  totalStatementAmount?: number;
  reimbursementTotalAmount ?: number;
  paymentTerm?: number;
  quotationRemark?: string;

  issuedStatus?: boolean = false;
  showValidation ?: boolean = false;
  awardedStatus ?: boolean = false;

  awardedBy ?: string;

  deletedQuotationCommodityIds ?: string[] = [];
  deletedQuotationInvoiceStatementIds ?: string[] = [];
  deletedQuotationReimbursementStatementIds ?: string[] = [];
  deletedQuotationSectionIds ?: string[] = [];

  issuedAt?: string;
  activeAt?: string;
  createdAt?: string;
  updatedAt?: string;
  expireAt?: string;
  awardedAt?: string;
  createdBy?: string;
  updatedBy?: string;

  loading = false;
  loadingMessage = '';
  progress = 0;
  stats: GenerationStats | null = null;
  customRecordCount = 50000;

  printAreaStatus: boolean = false;

  ngOnInit(): void {

    // this.gridFixedSize();

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.copyStatus === 1) {
        // Copy mode
        this.operationStatus = 1;
        this.allowedEdit = true;
        this.notAllowEdit = true;

        if (this.mainData.data.copyReplace === 1) {
          this.masterQuotationId = this.mainData.data.masterQuotationId;
        }

        this.copyPasteDetail(this.mainData.data?.masterQuotationId);
      } else if (this.mainData.data.masterQuotationId) {
        // Edit mode
        this.operationStatus = 2;
        this.masterQuotationId = this.mainData.data.masterQuotationId;
        this.loadDetail(this.masterQuotationId);
      }

    } else { // NEW

      this.operationStatus = 1;

      this.allowedEdit = true;

      this.notAllowEdit = true;
    }

    this.allowedAddSalesRef = hasRequiredAuthority(["ACSCSM"]);

    this.loadSalesmanTeamSelection();
  }


  public context: any;

  constructor(
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService,
    private salesmanTeamService: SalesmanTeamService,
    private customerService: CustomerService,
    private logisticService: ShippingService,
    private locationService: LocationService,
    private branchCurrencyService: CompanyBranchCurrencyService,
    private quotationService: QuotationService,
    private quotationInvoiceStatementService: QuotationInvoiceStatementService,
    private cdr: ChangeDetectorRef,
    private mapper: QuotationMapperService,
    private dataGenerator: QuotationDataGeneratorService
  ) {

    this.mainData = this;
    this.context = {componentParent: this};
  }


  protected defaultColumnDef: OneColumnDef = {
    minWidth: 100,
    maxWidth: 100,
    filterable: false,
    sortable: false,
    editable: false,
    updatable: true,
    disable: false,
    suppressHeaderMenuButton: true,
  };

  columnQuotationCommodityDefs: OneColumnDef[] = [
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 90,
      maxWidth: 90,
      cellRendererParams: {deleteButtonStatus: 1},
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'commodity',
      headerName: 'Commodity',
      updatable: false,
      editable: false,
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Commodity',
        optionButtonStatus:1

      },
      minWidth: 250,
      maxWidth: 250,
      valueGetter: (params) => {
        if(!params?.data?.commodityId){
          return "Please select Commodity";
        }else{
          return params?.data?.commodity;
        }
      }
    },
    {
      field: 'commodityRemark',
      headerName: 'Commodity Remark',
      maxWidth: 150,
      minWidth: 150,
      editable: true,
      validationRules: ValidationRules['title'],
      cellRendererParams: {inputType: 'text', placeholder: 'Commodity Remark'}
    },
  ]


  columnIssuedHistoryDefs: OneColumnDef[] = [
    {
      field: 'rowIndex',
      headerName: 'Nº',
      valueGetter: (params) => {
        return (params.rowIndex + 1);
      },
      minWidth: 40,
      maxWidth: 40,
      alignContent: 'right',
    },
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 90,
      maxWidth: 90,
      cellRendererParams: {deleteButtonStatus: 1},
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'masterQuoteNumber',
      headerName: 'Quotation Number',
      minWidth: 150,
      maxWidth: 150,
    },
    {
      field: 'customerName',
      headerName: 'Customer Name',
      minWidth: 150,
      maxWidth: 150,
    },
    {
      field: 'contactName',
      headerName: 'Contact Name',
      minWidth: 150,
      maxWidth: 150,
    }, {
      field: 'contactPhone',
      headerName: 'Contact Phone',
      minWidth: 150,
      maxWidth: 150,
    }, {
      field: 'contactEmail',
      headerName: 'Contact Email',
      minWidth: 150,
      maxWidth: 150,
    },
    {
      field: 'customerAddress',
      headerName: 'Customer Address',
      minWidth: 150,
      maxWidth: 150,
    },
    {
      field: 'customerPosition',
      headerName: 'Customer Position',
      minWidth: 150,
      maxWidth: 150,
    },
    {
      field: 'issuedAt',
      headerName: 'Issued Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.issuedAt ? this.datePipe.transform(params.data.issuedAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'createdBy.username',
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


  onModalSectionActionChange(event: any) {
    const fieldData = event.data

    const {field} = event.column

    switch (field) {
      case 'commodity':
        const modalRef = this.modalService.open(CommodityModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });

        modalRef.result.then((result) => {
          const commodity = result?.commodities ?? null;
          if (commodity) {
            event.node.data[event.column.field] = commodity.commodityTitle;
            fieldData['commodityId'] = commodity.commodityId;
            fieldData['commodityRemark'] = commodity.commodityTitle ?? null;

            if(this.quotationCommodityGridApi){
              this.quotationCommodityGridApi.updateRowData(this.rowQuotationCommodityData)
            }
          }
        });
        break;

      default:
        break;
    }

  }


  quotationCommoditySelectionChanged(event: any) {
  }

  quotationInvoiceStatementSelectionChanged(event: any) {
  }

  quotationReimbursementStatementSelectionChanged(event: any) {
  }

  onQuotationCommodityGridReady(params: OneGridReadyEvent) {
    this.quotationCommodityGridApi = params.api;
  }

  onQuotationHistoryGridReady(params: OneGridReadyEvent) {
    this.quotationHistoryApi = params.api;
  }


  addQuotationCommodityAction() {
    let quotationCommodity = {
      referenceId: this.generateReferenceId(),
      quotationCommodityId: null,
      commodity: null,
      commodityId: null,
      commodityRemark: null,
    };

    // Add the new quotationCommodity to rowQuotationCommodityData
    this.rowQuotationCommodityData = this.rowQuotationCommodityData && this.rowQuotationCommodityData.length > 0 ? lodash.concat(this.rowQuotationCommodityData, [quotationCommodity]) : [quotationCommodity];

  }

  newQuotationInvoiceStatementAction() {

    const quotationData = this.quotationData ?? null;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.quotationInvoiceStatement("NEW_STATEMENT", "NEW_STATEMENT", {quotationData}));
  }


  rowActionPrint(row: any) {
    const {data} = row;
    if (!this.permission.canPerformAction(["PRNQTT"])) return;
    this.loadQuotationInvoiceStatementDetail(data?.masterQuoteId);
  }


  // salesman team typeahead
  resetSalesmanTeamSelection() {

    this.salesmanTeam = {};
    this.salesmanTeamId = null;
    this.selectItemSalesmanTeamChanged(null);
    this.resetSalesmanSelection();
  }

  selectItemSalesmanTeamChanged(result: any) {

    const selectedSalesmanTeam: SalesmanTeamSelection = result?.item;

    this.setSalesmanTeam(selectedSalesmanTeam ?? {});
    this.salesmanTeamId = selectedSalesmanTeam && selectedSalesmanTeam.salesmanTeamId ? selectedSalesmanTeam.salesmanTeamId : undefined;
  }

  typeaheadSetSalesmanTeam: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.salesmanTeamTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.salesmanTeamTypeaheadSearching = false;

        return of([]);
      }

      const params = {
        search: term.trim(),
        inAuthStatus: 0,
        showRelationStatus: 1,
        excludeSalesmanTeamIds: this.salesmanTeam?.salesmanTeamId ? [this.salesmanTeam.salesmanTeamId] : []
      };

      return term.trim().length > 0 ? this.salesmanTeamService.loadModalDataTypeahead(params, 1, 5) : [];
    }),
    tap(() => this.salesmanTeamTypeaheadSearching = false),
  );

  focusoutSalesmanTeam() {
    this.refillSalesmanTeam();
  }

  refillSalesmanTeam() {

    let salesmanTeam = this.salesmanTeam ?? {};
    this.salesmanTeam = {};

    setTimeout(() => {
      this.salesmanTeam = salesmanTeam;
    });
  }

  buttonSelectSalesmanTeamClicked() {

    const modalRef = this.modalService.open(SalesmanTeamModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.multipleSelected = false;
    modalRef.componentInstance.inAuthStatus = 0;
    modalRef.componentInstance.showRelationStatus = 1;
    modalRef.componentInstance.excludeSalesmanTeamIds = this.salesmanTeam?.salesmanTeamId ? [this.salesmanTeam.salesmanTeamId] : [];

    modalRef.result.then((result) => {

      let salesmanTeam: SalesmanTeamSelection = result?.salesmanTeam ?? null;

      if (salesmanTeam && salesmanTeam?.salesmanTeamId) {

        this.setSalesmanTeam(salesmanTeam);
        this.salesmanTeamId = salesmanTeam?.salesmanTeamId;
      }
    }, () => {
    });
  }

  setSalesmanTeam(salesmanTeam: SalesmanTeamSelection) {

    if (salesmanTeam && this.salesmanTeam?.salesmanTeamId != salesmanTeam?.salesmanTeamId) {

      this.salesmanTeam = salesmanTeam ?? {};
      this.setSalesman(salesmanTeam.salesman);

    } else {

      this.refillSalesmanTeam();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  resetSalesmanSelection() {

    this.salesmanId = null;
    this.salesman = {};
    this.selectItemSalesmanChanged(null);
  }

  selectItemSalesmanChanged(result: any) {

    const selectedSalesman: SalesmanSelection = result?.item;
    this.setSalesman(selectedSalesman ?? {});
    this.salesmanId = selectedSalesman && selectedSalesman.salesmanId ? selectedSalesman.salesmanId : undefined;
  }

  refillSalesman() {

    let salesman = this.salesman ?? {};
    this.salesman = {};
    setTimeout(() => {
      this.salesman = salesman;
    }, 15);
  }

  setSalesman(salesman: SalesmanSelection) {

    if (salesman && this.salesman.salesmanId != salesman.salesmanId) {
      this.salesman = salesman ?? {};
    } else {
      this.refillSalesman();
    }
  }

  // customer data typeahead
  typeaheadSetCompanyCustomer: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.customerTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.customerTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.customerService.loadModalDataTypeahead({
        search: term.trim(),
        showLocationStatus: 1
      }, 1, 5) : [];
    }),
    tap(() => this.customerTypeaheadSearching = false),
  )

  focusoutCompanyCustomer() {
    this.refillCompanyCustomer();
  }

  refillCompanyCustomer() {

    let customer = this.customer ?? {};
    this.customer = {};
    setTimeout(() => {
      this.isCustomerSelected = !!customer?.customerId;
      this.customer = customer;

      this.customerName = customer?.customerName ?? null;
      this.customerAddress = customer?.address ?? null;
      this.contactPhone = customer?.phoneNumber ?? null;
      this.contactEmail = customer?.email ?? null;
      this.contactName = customer?.fullName ?? null;
    });
  }

  buttonSelectCompanyCustomerClicked() {
    const modalRef = this.modalService.open(CustomerModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.customerId ? [this.customerId] : [];

      const selectedCustomer: CustomerSelection = result?.customer;

      this.customerName = selectedCustomer?.customerName ?? null;
      this.customerAddress = selectedCustomer?.address ?? null;
      this.contactPhone = selectedCustomer?.phoneNumber ?? null;
      this.contactEmail = selectedCustomer?.email ?? null;
      this.contactName = selectedCustomer?.fullName ?? null;
      this.isCustomerSelected = !!selectedCustomer?.customerId;

      if (selectedCustomer && selectedCustomer.customerId) {
        this.setCompanyCustomer(selectedCustomer);
        this.customerId = selectedCustomer.customerId;
      }


    }, () => {
    });

  }

  setCompanyCustomer(customer: CustomerSelection) {

    customer && this.customer.customerId != customer.customerId
      ? this.customer = customer ?? {}
      : this.refillCompanyCustomer();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemCompanyCustomerChanged(result: any) {

    const selectedCompanyCustomer: CustomerSelection = result?.item;
    this.setCompanyCustomer(selectedCompanyCustomer ?? {});
    this.customerId = selectedCompanyCustomer && selectedCompanyCustomer.customerId ? selectedCompanyCustomer.customerId : undefined;
  }

  resetCompanyCustomerSelection() {

    this.customerId = null;
    this.customer = {};
    this.isCustomerSelected = false;
    this.selectItemCompanyCustomerChanged(null);
  }

  // shipment service typeahead
  typeaheadSetShippingService: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.shippingServiceTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.shippingServiceTypeaheadSearching = false;

        return of([]);
      }
      return term.trim().length > 0 ? this.logisticService.loadModalDataTypeahead({
        search: term.trim(),
        showOptionStatus: 1
      }, 1, 5) : [];
    }),
    tap(() => this.shippingServiceTypeaheadSearching = false),
  )

  focusoutCargoService() {
    this.refillCargoService();
  }

  refillCargoService() {

    let shippingService = this.shippingService ?? {};
    this.shippingService = {};
    setTimeout(() => {
      this.shippingService = shippingService;
    });
  }

  buttonSelectCargoServiceClicked() {
    const modalRef = this.modalService.open(ShippingServiceModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.shippingServiceId ? [this.shippingServiceId] : [];

      const selectedShippingService: ShippingServiceSelection = result?.shippingServices;

      if (selectedShippingService && selectedShippingService.shippingServiceId) {
        this.setShippingService(selectedShippingService);
        this.shippingServiceId = selectedShippingService.shippingServiceId;
      }


    }, () => {
    });
  }

  resetShippingServiceSelection() {

    this.shippingServiceId = null;
    this.shippingService = {};
    this.selectItemCargoServiceChanged(null);
  }

  setShippingService(shippingService: ShippingServiceSelection) {

    shippingService && this.shippingService.shippingServiceId != shippingService.shippingServiceId
      ? this.shippingService = shippingService ?? {}
      : this.refillCargoService();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemCargoServiceChanged(result: any) {

    const selectedShippingService: ShippingServiceSelection = result?.item;
    this.setShippingService(selectedShippingService ?? {});
    this.shippingServiceId = selectedShippingService && selectedShippingService.shippingServiceId ? selectedShippingService.shippingServiceId : undefined;
  }


  // location data location selection
  buttonSelectOriginLocationClicked() {
    const modalRef = this.modalService.open(LocationSelectModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl',
    });

    modalRef.result.then((result) => {
      if (result?.location) {

        modalRef.componentInstance.multipleSelected = false;

        const selectedOriginLocation: LocationTypeaheadSelection = result?.location;

        if (selectedOriginLocation && selectedOriginLocation.country.countryId) {
          this.setOriginLocation(selectedOriginLocation);
        }

      }
    }, () => {
    });
  }

  typeaheadSetOriginLocation: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.originLocationTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.originLocationTypeaheadSearching = false;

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
    tap(() => this.originLocationTypeaheadSearching = false),
  )

  focusoutOriginLocation() {
    this.refillOriginLocation();
  }

  refillOriginLocation() {

    let originLocationData = this.originLocationData ?? {};
    this.originLocationData = {};
    setTimeout(() => {
      this.originLocationData = originLocationData;
    });
  }

  resetOriginLocationSelection() {

    this.originCountryId = null;
    this.originLocationData = {};
    this.selectItemOriginLocationChanged(null);
  }

  setOriginLocation(originLocationData: LocationTypeaheadSelection) {

    originLocationData && this.originLocationData?.country?.countryId != originLocationData?.country?.countryId
      ? this.originLocationData = originLocationData ?? {}
      : this.refillOriginLocation();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemOriginLocationChanged(result: any) {

    const selectedOriginLocationData: LocationTypeaheadSelection = result?.item;
    this.setOriginLocation(selectedOriginLocationData ?? {});
    this.originCountryId = selectedOriginLocationData && selectedOriginLocationData?.country?.countryId ? selectedOriginLocationData?.country?.countryId : undefined;
  }

  getOriginLocation(): string | null {
    if (this.originLocationData?.locationTitle) {
      return this.originLocationData.locationTitle.toUpperCase();
    }

    const locationParts = [
      this.originLocationData?.village?.villageTitle,
      this.originLocationData?.commune?.communeTitle,
      this.originLocationData?.district?.districtTitle,
      this.originLocationData?.province?.provinceTitle,
      this.originLocationData?.country?.countryTitle
    ].filter(part => !!part);

    return locationParts.length ? locationParts.join(', ').toUpperCase() : null;
  }

  // consignee location typeahead
  typeaheadSetDestinationLocation: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.destinationLocationTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.destinationLocationTypeaheadSearching = false;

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
    tap(() => this.destinationLocationTypeaheadSearching = false),
  )

  focusoutDestinationLocation() {
    this.refillDestinationLocation();
  }

  refillDestinationLocation() {

    let destinationLocationData = this.destinationLocationData ?? {};
    this.destinationLocationData = {};
    setTimeout(() => {
      this.destinationLocationData = destinationLocationData;
    });
  }


  resetDestinationLocationSelection() {

    this.destinationCountryId = null;
    this.destinationLocationData = {};
    this.selectItemDestinationLocationChanged(null);
  }

  setDestinationLocation(destinationLocationData: LocationTypeaheadSelection) {

    destinationLocationData && this.destinationLocationData?.country?.countryId != destinationLocationData?.country?.countryId
      ? this.destinationLocationData = destinationLocationData ?? {}
      : this.refillDestinationLocation();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemDestinationLocationChanged(result: any) {


    const selectedDestinationLocationData: LocationTypeaheadSelection = result?.item;
    this.setDestinationLocation(selectedDestinationLocationData ?? {});
    this.destinationCountryId = selectedDestinationLocationData && selectedDestinationLocationData?.country?.countryId ? selectedDestinationLocationData?.country?.countryId : undefined;
  }

  buttonSelectDestinationLocationClicked() {
    const modalRef = this.modalService.open(LocationSelectModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl',
    });

    modalRef.result.then((result) => {
      if (result?.location) {


        modalRef.componentInstance.multipleSelected = false;

        const selectedDestinationLocation: LocationTypeaheadSelection = result?.location;

        if (selectedDestinationLocation && selectedDestinationLocation.country.countryId) {
          this.setDestinationLocation(selectedDestinationLocation);
        }

      }
    }, () => {
    });
  }

  getDestinationLocation(): string | null {
    if (this.destinationLocationData?.locationTitle) {
      return this.destinationLocationData.locationTitle.toUpperCase();
    }

    const locationParts = [
      this.destinationLocationData?.village?.villageTitle,
      this.destinationLocationData?.commune?.communeTitle,
      this.destinationLocationData?.district?.districtTitle,
      this.destinationLocationData?.province?.provinceTitle,
      this.destinationLocationData?.country?.countryTitle
    ].filter(part => !!part);

    return locationParts.length ? locationParts.join(', ').toUpperCase() : null;
  }

  typeaheadSetCompanyCurrency: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companyCurrencyTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.companyCurrencyTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.branchCurrencyService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.companyCurrencyTypeaheadSearching = false),
  )

  focusoutCompanyCurrency() {
    this.refillCompanyCurrency();
  }

  refillCompanyCurrency() {

    let companyCurrency = this.companyCurrency ?? {};
    this.companyCurrency = {};
    setTimeout(() => {
      this.companyCurrency = companyCurrency;
    });
  }

  buttonSelectCompanyCurrencyClicked() {
    const modalRef = this.modalService.open(CompanyBranchCurrencyModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.companyCurrencyId ? [this.companyCurrencyId] : [];

      const selectedCompanyCurrency: CompanyCurrencySelection = result?.currency;

      if (selectedCompanyCurrency && selectedCompanyCurrency.currencyId) {
        this.setCompanyCurrency(selectedCompanyCurrency);
        this.companyCurrencyId = selectedCompanyCurrency.currencyId;
      }


    }, () => {
    });
  }

  resetCompanyCurrencySelection() {

    this.companyCurrencyId = null;
    this.companyCurrency = {};
    this.selectItemCompanyCurrencyChanged(null);
  }

  setCompanyCurrency(companyCurrency: CompanyCurrencySelection) {

    companyCurrency && this.companyCurrency.currencyId != companyCurrency.currencyId
      ? this.companyCurrency = companyCurrency ?? {}
      : this.refillCompanyCurrency();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemCompanyCurrencyChanged(result: any) {

    const selectedCompanyCurrency: CompanyCurrencySelection = result?.item;
    this.setCompanyCurrency(selectedCompanyCurrency ?? {});
    this.companyCurrencyId = selectedCompanyCurrency && selectedCompanyCurrency.currencyId ? selectedCompanyCurrency?.currencyId : undefined;
  }


  navItemIndexChanged(event: any) {
  }


  getQuotationCommodityData() {
    return this.rowQuotationCommodityData?.map((commodity: any) => ({
      quotationCommodityId: commodity?.quotationCommodityId ?? null,
      commodityId: commodity?.commodityId ?? null,
      masterQuoteId: this.masterQuoteId ?? null,
    }))
  }

  getQuotationSectionData() {
    return this.rowData?.map((section: any) => ({
      quotationSectionId: section?.quotationSectionId ?? null,
      sectionTitle: section?.name ?? null,
      quotationInvoiceStatements: section.children[0].children?.map((statement: any) => ({
        quotationInvoiceStatementId: statement?.id ?? null,
        invoiceStatementTypeId: statement?.statementTypeId ?? null,
        invoiceStatementTitle: statement?.statementTitle ?? null,
        chargeableOptionId: statement?.chargeableOptionId ?? null,
        amount: parseFloat(statement?.amount) || 0,
        quantity: parseFloat(statement?.qty) || 1,
        vatRate: parseFloat(statement?.vatRate) || 0,
      })) ?? [],
      deletedQuotationInvoiceStatementIds: this.deletedQuotationInvoiceStatementIds ?? [],
      quotationReimbursementStatements: section.children[1].children?.map((reimbursement: any) => ({
        quotationReimbursementStatementId: reimbursement?.id ?? null,
        reimbursementStatementTypeId: reimbursement?.statementTypeId ?? null,
        reimbursementStatementTitle: reimbursement?.statementTitle ?? null,
        chargeableOptionId: reimbursement?.chargeableOptionId ?? null,
        amount: parseFloat(reimbursement?.amount) || 0,
        quantity: parseFloat(reimbursement?.qty) || 1,
        vatRate: parseFloat(reimbursement?.vatRate) || 0,
      })),
      deletedQuotationReimbursementStatementIds: this.deletedQuotationReimbursementStatementIds ?? [],
    }));
  }


  params() {
    return {
      masterQuotationId: this.masterQuotationId ?? null,
      masterQuotationNumber: this.masterQuotationNumber ?? null,
      masterQuoteId: this.masterQuoteId ?? null,
      quotationCode: this.quotationCode ?? null,
      masterQuoteNumber: this.masterQuoteNumber ?? null,
      quotationKey: this.quotationKey ?? null,
      salesmanTeamId: this.salesmanTeam?.salesmanTeamId ?? null,
      customerId: this.customer?.customerId ?? null,
      customerName: this?.customerName ?? null,
      customerAddress: this?.customerAddress ?? null,
      contactPhone: this?.contactPhone ?? null,
      contactEmail: this?.contactEmail ?? null,
      contactName: this?.contactName ?? null,
      customerPosition: this?.customerPosition ?? null,

      shippingServiceId: this.shippingService?.shippingServiceId ?? null,
      originCountryId: this.originLocationData?.country?.countryId ?? null,
      originProvinceId: this.originLocationData?.province?.provinceId ?? null,
      originDistrictId: this.originLocationData?.district?.districtId ?? null,
      originCommuneId: this.originLocationData?.commune?.communeId ?? null,
      originVillageId: this.originLocationData?.village?.villageId ?? null,

      destinationCountryId: this.destinationLocationData?.country?.countryId ?? null,
      destinationProvinceId: this.destinationLocationData?.province?.provinceId ?? null,
      destinationDistrictId: this.destinationLocationData?.district?.districtId ?? null,
      destinationCommuneId: this.destinationLocationData?.commune?.communeId ?? null,
      destinationVillageId: this.destinationLocationData?.village?.villageId ?? null,
      currencyId: this.companyCurrency?.currencyId ?? null,
      vatRate: Number(this?.vatRate) || 0,
      vatAmount: this.vatAmount ?? null,
      paymentTermSecond: this.paymentTerm ? this.paymentTerm * 86400 : null,
      issuedStatus: this.issuedStatus ? 1 : 0,
      quotationRemark: this.quotationRemark ?? null,

      quotationCommodities: this.getQuotationCommodityData(),
      deletedQuotationCommodityIds: this.deletedQuotationCommodityIds ?? [],

      quotationSections: this.getQuotationSectionData(),
      deletedQuotationSectionIds: this.deletedQuotationSectionIds ?? [],

      copyStatus: this.copyReplaceStatus ?? 0,

      issuedAt: this.datePipe.transform(this?.issuedAt, "yyyy-MM-dd HH:mm:ss") ?? null,
      activeAt: this.datePipe.transform(this?.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null,
      expireAt: this.datePipe.transform(this?.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null,
    };
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWQTT"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.quotation());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVQTT"])) return;

    this.onSubmit();
  }

  onSubmit(): void {
    this.submitted = true;

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.quotationService.storeData(this.params()).subscribe(
        {
          next: (res: any) => {
            this.saveSubmitted = false;

            if (res.success ?? false) {
              this.toastr.success(res.message, 'Operation');
              this.allowedEdit = false;
              this.notAllowEdit = false;
              this.saved = true;
              this.masterQuotationId = res.payload?.masterQuotationId;

              this.loadDetail(res.payload.masterQuotationId ?? null, this.operationStatus);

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


  copyPasteDetail(masterQuotationId: string, status: number = 0) {

    if (masterQuotationId) {

      this.spinner.show();

      this.quotationService.loadDetail({masterQuotationId}).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.quotationData = res.payload;
            this.copyPasteData(this.quotationData);
            this.updateTotalAmount();
            if (status === 1 && this.quotationKey) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-QUOTATION', this.tabMenuService.quotation(this.masterQuoteId, this.quotationKey ?? this.quotationKey, this.quotationData));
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

  loadDetail(masterQuotationId: string, status: number = 0) {

    if (masterQuotationId) {

      this.spinner.show();

      this.quotationService.loadDetail({masterQuotationId}).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.quotationData = res.payload;
            this.passData(this.quotationData);
            this.updateTotalAmount();
            this.loadHistory(this.masterQuotationId);
            if (status === 1 && this.quotationKey) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-QUOTATION', this.tabMenuService.quotation(this.masterQuoteId, this.quotationKey ?? this.quotationKey, this.quotationData));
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

  loadHistory(masterQuotationId: string) {

    this.spinner.show();


    this.quotationService.loadIssuedHistory({masterQuotationId: masterQuotationId}).subscribe({

      next: (res: any) => {

        const data = res && res.payload ? res.payload?.data : [];
        this.rowIssuedHistoryData = data

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

  copyPasteData(res: any) {
    this.copyReplaceStatus = this?.mainData?.data?.copyReplace ?? 0;
    this.customer = this?.mainData?.data?.copyReplace == 1 ? {} : res?.customer;
    this.customerName = this?.mainData?.data?.copyReplace == 1 ? null : res?.customerName ?? null;
    this.customerAddress = this?.mainData?.data?.copyReplace == 1 ? null : res?.customerAddress ?? null;
    this.contactPhone = this?.mainData?.data?.copyReplace == 1 ? null : res?.contactPhone ?? null;
    this.contactEmail = this?.mainData?.data?.copyReplace == 1 ? null : res?.contactEmail ?? null;
    this.contactName = this?.mainData?.data?.copyReplace == 1 ? null : res?.contactName ?? null;
    this.customerPosition = this?.mainData?.data?.copyReplace == 1 ? null : res?.customerPosition ?? null;

    this.shippingService = res?.shippingService ?? {};

    this.quotationKey = res?.quotationKey ?? null;
    this.quotationCode = res?.quotationCode ?? null;
    this.masterQuoteNumber = this?.mainData?.data?.copyReplace === 1 ? null : null;

    this.companyCurrency = res?.currency ?? {};

    this.vatRate = res?.vatRate ?? null;
    this.vatAmount = res?.vatAmount ?? null;
    this.quotationRemark = res?.quotationRemark ?? null;
    this.paymentTerm = res?.paymentTermSecond ? res.paymentTermSecond / 86400 : null;

    this.salesmanTeam = res?.salesmanTeam ?? {};
    this.salesman = res?.salesmanTeam?.salesman ?? {};

    this.originLocationData = {
      village: res?.originVillage ?? {},
      commune: res?.originCommune ?? {},
      district: res?.originDistrict ?? {},
      province: res?.originProvince ?? {},
      country: res?.originCountry ?? {}
    }


    this.destinationLocationData = {
      village: res?.destinationVillage ?? {},
      commune: res?.destinationCommune ?? {},
      district: res?.destinationDistrict ?? {},
      province: res?.destinationProvince ?? {},
      country: res?.destinationCountry ?? {}
    };

    this.rowQuotationCommodityData = res?.quotationCommodities?.map((commodity: any) => ({

      quotationCommodityId: commodity?.quotationCommodityId ?? null,
      commodity: commodity?.commodity?.commodityTitle ?? null,
      commodityId: commodity?.commodity?.commodityId ?? null,
      commodityRemark: commodity?.commodityRemark ?? null,
      referenceId: commodity?.referenceId ?? this.generateReferenceId(),
    })) ?? [];

    // this.rowQuotationSectionData = res?.quotationSections?.map((section: any) => ({
    //   quotationSectionId: section?.quotationSectionId ?? null,
    //   quotationSectionTitle: section?.sectionTitle ?? null,
    //   referenceId: section?.referenceId ?? this.generateReferenceId(),
    //   f: this.f,
    //   selected: 1,
    //   visible: 1,
    //   submitted: this.submitted,
    //   allowedEdit: this.allowedEdit,
    //   notAllowEdit: this.notAllowEdit,
    //   referenceStatus: 3,
    //   invoiceStatements: section?.quotationInvoiceStatements?.map((statement: any) => ({
    //     quotationInvoiceStatementId: statement?.quotationInvoiceStatementId ?? null,
    //     invoiceStatementTypeId: statement?.invoiceStatementType?.invoiceStatementTypeId ?? null,
    //     invoiceStatementType: statement?.invoiceStatementType?.invoiceStatementTypeTitle ?? null,
    //     chargeableOptionId: statement?.chargeableOption?.chargeableOptionId ?? null,
    //     chargeableOption: statement?.chargeableOption?.chargeableOptionTitle ?? null,
    //     statementTitle: statement?.invoiceStatementTitle ?? null,
    //     amount: parseFloat(statement?.amount) || 0,
    //     quantity: parseFloat(statement?.quantity) || 1,
    //     vatRate: parseFloat(statement?.vatRate) || 0,
    //     totalAmount: parseFloat(statement?.totalAmount) || 0,
    //     currency: this.companyCurrency ?? null,
    //     referenceId: statement?.referenceId ?? this.generateReferenceId(),
    //     f: this.f,
    //     selected: 1,
    //     visible: 1,
    //     submitted: this.submitted,
    //     allowedEdit: this.allowedEdit,
    //     notAllowEdit: this.notAllowEdit,
    //     referenceStatus: 3
    //   })) ?? [],
    //   quotationReimbursements: section?.quotationReimbursementStatements?.map((reimbursement: any) => ({
    //     quotationReimbursementStatementId: reimbursement?.quotationReimbursementStatementId ?? null,
    //     reimbursementStatementTypeId: reimbursement?.reimbursementStatementType?.reimbursementStatementTypeId ?? null,
    //     reimbursementStatementType: reimbursement?.reimbursementStatementType?.reimbursementStatementTypeTitle ?? null,
    //     chargeableOptionId: reimbursement?.chargeableOption?.chargeableOptionId ?? null,
    //     chargeableOption: reimbursement?.chargeableOption?.chargeableOptionTitle ?? null,
    //     statementTitle: reimbursement?.reimbursementStatementTitle ?? null,
    //     amount: parseFloat(reimbursement?.amount) || 0,
    //     quantity: parseFloat(reimbursement?.quantity) || 1,
    //     vatRate: parseFloat(reimbursement?.vatRate) || 0,
    //     totalAmount: parseFloat(reimbursement?.totalAmount) || 0,
    //     referenceId: reimbursement?.referenceId ?? this.generateReferenceId(),
    //     currency: this.companyCurrency ?? null,
    //     f: this.f,
    //     selected: 1,
    //     visible: 1,
    //     submitted: this.submitted,
    //     allowedEdit: this.allowedEdit,
    //     notAllowEdit: this.notAllowEdit,
    //     referenceStatus: 3
    //   })) ?? [],

    // })) ?? [];

    setTimeout(() => {
      this.rowData = this.mapper.mapQuotationSections({quotationSections: res?.quotationSections ?? []})
    }, 100);


    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;

    this.createdBy = res.createdBy ?? null;
    this.createdAt = this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss") ?? null;


    this.saved = false;

  }

  copyQuotationData(res: any) {
    this.masterQuotationId = null;
    this.masterQuotationNumber = null;
    this.masterQuoteId = null;
    this.customer = res?.customer ?? {};
    this.customerName = res?.customerName ?? null;
    this.customerAddress = res?.customerAddress ?? null;
    this.contactPhone = res?.contactPhone ?? null;
    this.contactEmail = res?.contactEmail ?? null;
    this.contactName = res?.contactName ?? null;
    this.customerPosition = res?.customerPosition ?? null;

    this.shippingService = res?.shippingService ?? {};

    this.quotationKey = res?.quotationKey ?? null;
    this.quotationCode = res?.quotationCode ?? null;
    this.masterQuoteNumber = null;

    this.companyCurrency = res?.currency ?? {};

    this.vatRate = res?.vatRate ?? null;
    this.vatAmount = res?.vatAmount ?? null;
    this.issuedStatus = res?.issuedStatus == 1;
    this.awardedStatus = res?.awardedStatus == 1;
    this.quotationRemark = res?.quotationRemark ?? null;
    this.paymentTerm = res?.paymentTermSecond ? res.paymentTermSecond / 86400 : null;

    this.salesmanTeam = res?.salesmanTeam ?? {};
    this.salesman = res?.salesmanTeam?.salesman ?? {};

    this.originLocationData = {
      village: res?.originVillage ?? {},
      commune: res?.originCommune ?? {},
      district: res?.originDistrict ?? {},
      province: res?.originProvince ?? {},
      country: res?.originCountry ?? {}
    }


    this.destinationLocationData = {
      village: res?.destinationVillage ?? {},
      commune: res?.destinationCommune ?? {},
      district: res?.destinationDistrict ?? {},
      province: res?.destinationProvince ?? {},
      country: res?.destinationCountry ?? {}
    };

    this.rowQuotationCommodityData = res?.quotationCommodities?.map((commodity: any) => ({

      quotationCommodityId: commodity?.quotationCommodityId ?? null,
      commodity: commodity?.commodity?.commodityTitle ?? null,
      commodityId: commodity?.commodity?.commodityId ?? null,
      commodityRemark: commodity?.commodityRemark ?? null,
      referenceId: commodity?.referenceId ?? this.generateReferenceId(),
      f: this.f,
      selected: 1,
      visible: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 3,

    })) ?? [];

    this.rowQuotationSectionData = res?.quotationSections?.map((section: any) => ({
      quotationSectionId: section?.quotationSectionId ?? null,
      quotationSectionTitle: section?.sectionTitle ?? null,
      referenceId: section?.referenceId ?? this.generateReferenceId(),
      f: this.f,
      selected: 1,
      visible: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 3,
      invoiceStatements: section?.quotationInvoiceStatements?.map((statement: any) => ({
        quotationInvoiceStatementId: statement?.quotationInvoiceStatementId ?? null,
        invoiceStatementTypeId: statement?.invoiceStatementType?.invoiceStatementTypeId ?? null,
        invoiceStatementType: statement?.invoiceStatementType?.invoiceStatementTypeTitle ?? null,
        chargeableOptionId: statement?.chargeableOption?.chargeableOptionId ?? null,
        chargeableOption: statement?.chargeableOption?.chargeableOptionTitle ?? null,
        statementTitle: statement?.invoiceStatementTitle ?? null,
        amount: parseFloat(statement?.amount) || 0,
        quantity: parseFloat(statement?.quantity) || 1,
        vatRate: parseFloat(statement?.vatRate) || 0,
        totalAmount: parseFloat(statement?.totalAmount) || 0,
        currency: this.companyCurrency ?? null,
        referenceId: statement?.referenceId ?? this.generateReferenceId(),
        f: this.f,
        selected: 1,
        visible: 1,
        submitted: this.submitted,
        allowedEdit: this.allowedEdit,
        notAllowEdit: this.notAllowEdit,
        referenceStatus: 3
      })) ?? [],
      quotationReimbursements: section?.quotationReimbursementStatements?.map((reimbursement: any) => ({
        quotationReimbursementStatementId: reimbursement?.quotationReimbursementStatementId ?? null,
        reimbursementStatementTypeId: reimbursement?.reimbursementStatementType?.reimbursementStatementTypeId ?? null,
        reimbursementStatementType: reimbursement?.reimbursementStatementType?.reimbursementStatementTypeTitle ?? null,
        chargeableOptionId: reimbursement?.chargeableOption?.chargeableOptionId ?? null,
        chargeableOption: reimbursement?.chargeableOption?.chargeableOptionTitle ?? null,
        statementTitle: reimbursement?.reimbursementStatementTitle ?? null,
        amount: parseFloat(reimbursement?.amount) || 0,
        quantity: parseFloat(reimbursement?.quantity) || 1,
        vatRate: parseFloat(reimbursement?.vatRate) || 0,
        totalAmount: parseFloat(reimbursement?.totalAmount) || 0,
        referenceId: reimbursement?.referenceId ?? this.generateReferenceId(),
        currency: this.companyCurrency ?? null,
        f: this.f,
        selected: 1,
        visible: 1,
        submitted: this.submitted,
        allowedEdit: this.allowedEdit,
        notAllowEdit: this.notAllowEdit,
        referenceStatus: 3
      })) ?? [],

    })) ?? [];


    this.issuedAt = null;
    this.activeAt = null;
    this.expireAt = null;

    this.createdBy = null;
    this.createdAt = null;
    this.updatedBy = null;
    this.updatedAt = null;


    this.saved = false;
  }

  generateNewQuotationData(res: any) {

    this.masterQuotationId = res?.masterQuotationId ?? null;
    this.masterQuotationNumber = res?.masterQuotationNumber ?? null;
    this.masterQuoteId = null;
    this.customer = res?.customer ?? {};
    this.customerName = res?.customerName ?? null;
    this.customerAddress = res?.customerAddress ?? null;
    this.contactPhone = res?.contactPhone ?? null;
    this.contactEmail = res?.contactEmail ?? null;
    this.contactName = res?.contactName ?? null;
    this.customerPosition = res?.customerPosition ?? null;

    this.shippingService = res?.shippingService ?? {};

    this.quotationKey = res?.quotationKey ?? null;
    this.quotationCode = res?.quotationCode ?? null;
    this.masterQuoteNumber = res?.masterQuotationNumber ?? null;

    this.companyCurrency = res?.currency ?? {};

    this.vatRate = res?.vatRate ?? null;
    this.vatAmount = res?.vatAmount ?? null;
    this.issuedStatus = res?.issuedStatus == 1;
    this.awardedStatus = res?.customerSignedStatus == 1;
    this.quotationRemark = res?.quotationRemark ?? null;
    this.paymentTerm = res?.paymentTermSecond ? res.paymentTermSecond / 86400 : null;

    this.salesmanTeam = res?.salesmanTeam ?? {};
    this.salesman = res?.salesmanTeam?.salesman ?? {};

    this.originLocationData = {
      village: res?.originVillage ?? {},
      commune: res?.originCommune ?? {},
      district: res?.originDistrict ?? {},
      province: res?.originProvince ?? {},
      country: res?.originCountry ?? {}
    }


    this.destinationLocationData = {
      village: res?.destinationVillage ?? {},
      commune: res?.destinationCommune ?? {},
      district: res?.destinationDistrict ?? {},
      province: res?.destinationProvince ?? {},
      country: res?.destinationCountry ?? {}
    };

    this.rowQuotationCommodityData = res?.quotationCommodities?.map((commodity: any) => ({

      quotationCommodityId: commodity?.quotationCommodityId ?? null,
      commodity: commodity?.commodity?.commodityTitle ?? null,
      commodityId: commodity?.commodity?.commodityId ?? null,
      commodityRemark: commodity?.commodityRemark ?? null,
      referenceId: commodity?.referenceId ?? this.generateReferenceId(),
      f: this.f,
      selected: 1,
      visible: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 3,

    })) ?? [];

    this.rowQuotationSectionData = res?.quotationSections?.map((section: any) => ({
      quotationSectionId: section?.quotationSectionId ?? null,
      quotationSectionTitle: section?.sectionTitle ?? null,
      referenceId: section?.referenceId ?? this.generateReferenceId(),
      f: this.f,
      selected: 1,
      visible: 1,
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 3,
      invoiceStatements: section?.quotationInvoiceStatements?.map((statement: any) => ({
        quotationInvoiceStatementId: statement?.quotationInvoiceStatementId ?? null,
        invoiceStatementTypeId: statement?.invoiceStatementType?.invoiceStatementTypeId ?? null,
        invoiceStatementType: statement?.invoiceStatementType?.invoiceStatementTypeTitle ?? null,
        chargeableOptionId: statement?.chargeableOption?.chargeableOptionId ?? null,
        chargeableOption: statement?.chargeableOption?.chargeableOptionTitle ?? null,
        statementTitle: statement?.invoiceStatementTitle ?? null,
        amount: parseFloat(statement?.amount) || 0,
        quantity: parseFloat(statement?.quantity) || 1,
        vatRate: parseFloat(statement?.vatRate) || 0,
        totalAmount: parseFloat(statement?.totalAmount) || 0,
        currency: this.companyCurrency ?? null,
        referenceId: statement?.referenceId ?? this.generateReferenceId(),
        f: this.f,
        selected: 1,
        visible: 1,
        submitted: this.submitted,
        allowedEdit: this.allowedEdit,
        notAllowEdit: this.notAllowEdit,
        referenceStatus: 3
      })) ?? [],
      quotationReimbursements: section?.quotationReimbursementStatements?.map((reimbursement: any) => ({
        quotationReimbursementStatementId: reimbursement?.quotationReimbursementStatementId ?? null,
        reimbursementStatementTypeId: reimbursement?.reimbursementStatementType?.reimbursementStatementTypeId ?? null,
        reimbursementStatementType: reimbursement?.reimbursementStatementType?.reimbursementStatementTypeTitle ?? null,
        chargeableOptionId: reimbursement?.chargeableOption?.chargeableOptionId ?? null,
        chargeableOption: reimbursement?.chargeableOption?.chargeableOptionTitle ?? null,
        statementTitle: reimbursement?.reimbursementStatementTitle ?? null,
        amount: parseFloat(reimbursement?.amount) || 0,
        quantity: parseFloat(reimbursement?.quantity) || 1,
        vatRate: parseFloat(reimbursement?.vatRate) || 0,
        totalAmount: parseFloat(reimbursement?.totalAmount) || 0,
        referenceId: reimbursement?.referenceId ?? this.generateReferenceId(),
        currency: this.companyCurrency ?? null,
        f: this.f,
        selected: 1,
        visible: 1,
        submitted: this.submitted,
        allowedEdit: this.allowedEdit,
        notAllowEdit: this.notAllowEdit,
        referenceStatus: 3
      })) ?? [],

    })) ?? [];


    this.issuedAt = null;
    this.activeAt = null;
    this.expireAt = null;

    this.createdBy = null;
    this.createdAt = null;
    this.updatedBy = null;
    this.updatedAt = null;


    this.saved = false;

  }

  passData(res: any) {
    this.masterQuotationId = res?.masterQuotationId ?? null;
    this.masterQuotationNumber = res?.masterQuotationNumber ?? null;
    this.masterQuoteId = res.masterQuoteId;
    this.customer = res?.customer ?? {};
    this.customerName = res?.customerName ?? null;
    this.customerAddress = res?.customerAddress ?? null;
    this.contactPhone = res?.contactPhone ?? null;
    this.contactEmail = res?.contactEmail ?? null;
    this.contactName = res?.contactName ?? null;
    this.customerPosition = res?.customerPosition ?? null;

    this.shippingService = res?.shippingService ?? {};

    this.quotationKey = res?.quotationKey ?? null;
    this.quotationCode = res?.quotationCode ?? null;
    this.masterQuoteNumber = res?.masterQuotationNumber ?? null;

    this.companyCurrency = res?.currency ?? {};

    this.awardedBy = res?.awardedBy?.fullName ?? null;

    this.vatRate = res?.vatRate ?? null;
    this.vatAmount = res?.vatAmount ?? null;
    this.issuedStatus = res?.issuedStatus == 1;
    this.awardedStatus = res?.awardedStatus == 1;
    this.quotationRemark = res?.quotationRemark ?? null;
    this.paymentTerm = res?.paymentTermSecond ? res.paymentTermSecond / 86400 : null;

    this.salesmanTeam = res?.salesmanTeam ?? {};
    this.salesman = res?.salesmanTeam?.salesman ?? {};

    this.originLocationData = {
      village: res?.originVillage ?? {},
      commune: res?.originCommune ?? {},
      district: res?.originDistrict ?? {},
      province: res?.originProvince ?? {},
      country: res?.originCountry ?? {}
    }


    this.destinationLocationData = {
      village: res?.destinationVillage ?? {},
      commune: res?.destinationCommune ?? {},
      district: res?.destinationDistrict ?? {},
      province: res?.destinationProvince ?? {},
      country: res?.destinationCountry ?? {}
    };

    this.rowQuotationCommodityData = res?.quotationCommodities?.map((commodity: any) => ({
      quotationCommodityId: commodity?.quotationCommodityId ?? null,
      commodity: commodity?.commodity?.commodityTitle ?? null,
      commodityId: commodity?.commodity?.commodityId ?? null,
      commodityRemark: commodity?.commodity?.commodityTitle ?? null,
      referenceId: commodity?.referenceId ?? this.generateReferenceId(),
    })) ?? [];

    this.rowData = this.mapper.mapQuotationSections({quotationSections: res?.quotationSections})

    // setTimeout(() => , 100);

    this.rowQuotationSectionData = res?.quotationSections;

    this.issuedAt = this.datePipe.transform(res.issuedAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.awardedAt = this.datePipe.transform(res.awardedAt, "yyyy-MM-dd HH:mm:ss") ?? null;

    this.createdBy = res.createdBy ?? null;
    this.createdAt = this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss") ?? null;


    this.saved = false;
  }

  viewCustomerSign() {

    const fileManager = this.quotationData?.awardedReferenceFileManager ?? null;

    if (!this.permission.canPerformAction(["VIWQTT"])) return;

    if (fileManager && fileManager.fileManagerId) {

      if (!checkValidFileViewerExtension(fileManager.fileExtension)) {

        this.toastr.warning('File viewer not support this file type.', 'View File');

        return;
      }

      const modalRef = this.modalService.open(FileViewerModalComponent, {
        windowClass: 'modal-holder',
        centered: false,
        backdrop: 'static',
        size: 'xl'
      });
      modalRef.componentInstance.allowedDownload = hasRequiredAuthority(["DOWQTT"]);
      modalRef.componentInstance.file = fileManager;
    }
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

        if (this.defaultSalesmanTeam && this.operationStatus === 1) {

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

  generateNewQuotation() {
    this.operationStatus = 1;
    this.allowedEdit = true;
    this.notAllowEdit = true;
    this.unlockCheck = true;
    this.generateNewQuotationData(this.quotationData);
  }

  copyQuotation() {
    this.operationStatus = 1;
    this.allowedEdit = true;
    this.notAllowEdit = true;
    this.copyQuotationData(this.quotationData);
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLQTT"])) return;

    if (event.update) {

      this.unlockCheck = true

      this.allowedEdit = true;
      this.notAllowEdit = false;
    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.unlockCheck = false

      console.log('unlock',this.rowData);

      this.passData(this.quotationData);
    }


  }

  printAction(event: any) {
    if (!this.permission.canPerformAction(["PRNQTT"])) return;
    this.loadQuotationInvoiceStatementDetail(this.masterQuoteId);
  }

  quotationBillParams() {
    return {
      quotationIds: [
        this.masterQuoteId ?? null
      ]
    }
  }

  loadQuotationInvoiceStatementDetail(masterQuoteId: string, status: number = 0) {

    if (masterQuoteId) {


      this.spinner.show();

      this.quotationService.loadCustomerBill({
        quotationIds: [masterQuoteId]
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


  generateReferenceId(): string {

    return `${Math.floor(100000 + Math.random() * 900000)}`;
  }

  updateTotalAmount(): void {
    if (!this.rowQuotationSectionData) return;
    this.totalStatementAmount = this.rowQuotationSectionData.reduce((sum, section) => {
      const invoiceSum = section.invoiceStatements?.reduce((sectionSum, statement) => {
        return sectionSum + (parseFloat(statement.totalAmount) || 0);
      }, 0) || 0;
      const reimbursementSum = section.quotationReimbursements?.reduce((sectionSum, reimbursement) => {
        return sectionSum + (parseFloat(reimbursement.totalAmount) || 0);
      }, 0) || 0;
      return sum + invoiceSum + reimbursementSum;
    }, 0);

    this.totalStatementAmount = parseFloat(this.totalStatementAmount.toFixed(2));
  }


  onIssuedBillChange(event: Event): void {

    if (this.masterQuoteId && this.issuedStatus) return;

    if (
      this?.shippingService?.shippingServiceId === undefined ||
      this?.customer?.customerId === undefined ||
      this?.companyCurrency?.currencyId === undefined
    ) {
      (event.target as HTMLInputElement).checked = false;
      this.issuedStatus = false;
      this.showValidation = true
      this.submitted = true;
      return;
    }

    (event.target as HTMLInputElement).checked = false;
    this.issuedStatus = false;

    const modalRef = this.modalService.open(QuotationIssuedConfirmModalComponent, {
      size: 'lg',
      backdrop: 'static'
    });

    modalRef.componentInstance.quotationData = this.quotationData;

    modalRef?.result?.then((result) => {
      if (result?.res?.success) {
        this.loadDetail(result?.res?.payload?.masterQuoteId ?? null, this.operationStatus);
        this.showValidation = false;
        this.issuedStatus = true;
        this.allowedEdit = false;
        this.notAllowEdit = false;
        this.saved = true;
      }
    });


  }

  onCustomerSignChange(event: Event): void {

    (event.target as HTMLInputElement).checked = false;
    this.awardedStatus = false;

    const modalRef = this.modalService.open(CustomerSignConfirmModalComponent, {
      size: 'lg',
      backdrop: 'static'
    });

    modalRef.componentInstance.quotationData = this.quotationData;

    modalRef?.result?.then((result) => {
      if (result?.res?.success) {
        this.loadDetail(result?.res?.payload?.masterQuotationId ?? null, this.operationStatus);
        this.awardedStatus = true;
        this.allowedEdit = false;
        this.notAllowEdit = false;
        this.saved = true;
      }
    });

  }

  protected readonly maxBillNumberLength = MAX_BILL_NUMBER_LENGTH;
  protected readonly number = number;

  protected autoGroupColumnDef: OneColumnDef = {
    headerName: 'Name',
    field: 'name',
    maxWidth: 280,
    minWidth: 280,
    autoGroupField: true,
    editableLevels: [],
    rowActionLevels: [0],
    editable: true,
    cellRendererParams: {
      invoiceButtonStatus: 1,
       reimbursementButtonStatus: 1,
      deleteButtonStatus: 1,
      placeholder: 'Enter quotation title'
    },
  }

  protected columnDefs: OneColumnDef[] = [
    {
      headerName: 'Statement type',
      field: "statementType",
      updatable: false,
      editable: false,
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Statement Type',
        optionButtonStatus:1,
      },
      maxWidth: 200,
      minWidth: 200,
      valueGetter: (params) => {
        if(!params.data.statementType){
          return "Please Select StatementType";
        }else{
          return params.data.statementType;
        }
      }
    },
    {
      headerName: 'Chargeable Option',
      field: "chargeableOption",
      updatable: false,
      editable: false,
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Chargeable Option',
        optionButtonStatus: 1
      },
      maxWidth: 200,
      minWidth: 200,
      valueGetter: (params) => {
        if(!params.data.chargeableOption){
          return "Please Select ChargeableOption";
        }else{
          return params.data.chargeableOption;
        }
      }
    },
    {
      headerName: 'Statement Title',
      field: "statementTitle",
      cellRendererParams: {placeholder: 'Statement Title'},
      maxWidth: 200,
      minWidth: 200,
      editable: true,
    },
    {
      headerName: 'QTY',
      field: "qty",
      cellRendererParams: {inputType: 'number', placeholder: 'Quantity'},
      maxWidth: 100,
      minWidth: 100,
      editable: true,
      alignContent: 'center',
    },
    {
      headerName: 'Amount ($)',
      field: "amount",
      cellRendererParams: {inputType: 'number', placeholder: 'Amount'},
      maxWidth: 100,
      minWidth: 100,
      editable: true,
      alignContent: 'right',
      valueGetter: (params) => this.formatCurrencyPlain(params.data['amount']),
    },
    {
      headerName: 'VAT Rate (%)',
      field: "vatRate",
      cellRendererParams: {inputType: 'number', placeholder: 'Rate'},
      maxWidth: 100,
      minWidth: 100,
      editable: true,
      alignContent: 'right',
      valueGetter: (params) => `${params.data['vatRate']}%`,
    },
    {
      headerName: 'Total Amount',
      field: "total",
      cellRendererParams: {forceMarkedAsCellValue: true},
      maxWidth: 100,
      minWidth: 100,
      alignContent: 'right',
      valueGetter: (params) => this.getTotal(params.data),
    },
    {
      headerName: 'Grand Total',
      field: "grandTotal",
      cellRendererParams: {forceMarkedAsCellValue: true},
      maxWidth: 100,
      minWidth: 100,
      alignContent: 'right',
      valueGetter: (params) => this.getGrandTotal(params.data),
    },
    {
      headerName: '#',
      field: "leafAction",
      cellRendererParams: {deleteButtonStatus: 1},
      maxWidth: 50,
      minWidth: 50,
    },
  ];

  private formatCurrencyPlain(amount: any): string {

    const num = Number(amount);

    if (isNaN(num)) return "$0.00";

    return "$" + num.toFixed(2);
  }

  private getTotal(data: any): string {

    if (!data) return "$0.00";

    const quantity = Number(data.qty) || 0;
    const amount = Number(data.amount) || 0;

    const total = quantity * amount;
    return this.formatCurrencyPlain(total);
  }

  private getGrandTotal(data: any): string {

    if (!data) return "$0.00";

    const quantity = Number(data.qty) || 0;
    const amount = Number(data.amount) || 0;
    const vatRate = Number(data.vatRate) || 0;

    const grandTotal = quantity * amount * ( 1 + vatRate / 100);
    return this.formatCurrencyPlain(grandTotal);
  }

  protected treeDataChildrenField = 'children';
  protected groupDefaultExpanded: number = 0;
  protected rowData: any[] = [];
  protected search: string;


  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.gridFixedSize()
  }

  gridFixedSize() {

    let grid_height = window.innerHeight - 406;

    if (grid_height <= 350) {
      grid_height = 350;
    }

    this.height = grid_height + 'px';
  }

  onGridReady(params: OneGridReadyEvent) {

    this.gridApi = params.api;

    // setTimeout(() => this.rowData = this.mapper.mapQuotationSections({quotationSections: this.rowQuotationSectionData}), 100);
  }

  onExpansionChanged(event: ExpansionChangedEvent) {

    const {rowId, expanded} = event.node;

    this.gridApi.setExpandedById(rowId, !expanded);
  }

  searchChanged(event: any) {

    this.gridApi.setQuickFilter(event.target.value);
  }

  searchAction() {

    console.log(this.gridApi.getAllRowNodes());
  }

  newInvoiceAction(event: any) {

    const {rowId} = event.node;

    const newData = {
      id: uuidv4(),
      statementType: null,
      statementTypeId: null,
      chargeableOption: null,
      chargeableOptionId: null,
      statementTitle: null,
      quantity: 0,
      amount: 0,
      vatRate: 0
    }

    this.rowData.forEach((row) => {
      if (row.id === rowId) {
        row.children[0].children.push(newData);
      }
    })

    this.gridApi.setRowData(this.rowData);

    this.gridApi.setExpandedById(rowId, true);

    this.rowData.forEach((row) => {
      if (row.id === rowId) {
        this.gridApi.setExpandedById(row.children[0].id, true);
      }
    })

  }

  newReimbursementAction(event: any) {

    const {rowId} = event.node;

    const newData = {
      id: uuidv4(),
      statementType: null,
      chargeableOption: null,
      statementTitle: null,
      quantity: 0,
      amount: 0,
      vatRate: 0

    }

    this.rowData.forEach((row) => {
      if (row.id === rowId) {
        row.children[1].children.push(newData);
      }
    })

    this.gridApi.setRowData(this.rowData);

    this.gridApi.setExpandedById(rowId, true);

    this.rowData.forEach((row) => {
      if (row.id === rowId) {
        this.gridApi.setExpandedById(row.children[1].id, true);
      }
    })
  }

  onDeleteAction(event: any) {
    const {rowId} = event.node;

    this.rowData.forEach((row) => {
      if(row.id === rowId) {
        this.rowData = this.rowData.filter(r => r.id !== rowId);
      }
      else if (row.children[0]?.children?.find((child: any) => child.id === rowId)) {
        row.children[0].children = row.children[0].children.filter((child: any) => child.id !== rowId);
      }
      else if (row.children[1]?.children?.find((child: any) => child.id === rowId)) {
        row.children[1].children = row.children[1].children.filter((child: any) => child.id !== rowId);
      }
    })

  }

  getRowId(params: OneGridGetRowIdParams) {

    return params.data.id;
  }

  addAction() {

    const rowId = uuidv4();

    const data = {
      id: rowId,
      name: 'New Section',
      children: [
        {
          id: uuidv4(),
          name: 'Invoice Statement',
          children: []
        },
        {
          id: uuidv4(),
          name: 'Rebursement Statement',
          children: []
        }
      ]
    }

    this.rowData.unshift(data);

    this.gridApi.setRowData(this.rowData);

  }

  modalSelectionChangeAction(event: any): void {
    const {field} = event.column
    const {rowId} = event.node;
    const fieldData = event.data

    this.rowData.forEach((row) => {

      if (row.children[0]?.children?.find((child: any) => child.id === rowId)) {
        if (field === 'statementType') {
          const modalRef = this.modalService.open(ItemChargeModalComponent, {
            windowClass: 'modal-holder',
            centered: false,
            backdrop: 'static',
            size: 'xl',
          });

          modalRef.result.then((result) => {
            console.log("result", result);
            const selectedInvoiceStatementType = result?.invoiceStatementType ?? null;
            if (selectedInvoiceStatementType) {
              fieldData['statementTitle'] = selectedInvoiceStatementType.invoiceStatementTypeTitle;
              fieldData[field] = selectedInvoiceStatementType.invoiceStatementTypeTitle;
              fieldData['statementTypeId'] = selectedInvoiceStatementType.invoiceStatementTypeId;

              if(this.gridApi){
                this.gridApi.updateRowData(this.rowData);
              }
            }
          });
        } else if (field === 'chargeableOption') {
          const chargeableOptionModal = this.modalService.open(ShipmentChargeableModalComponent, {
            windowClass: 'modal-holder',
            centered: false,
            backdrop: 'static',
            size: 'xl',
          });

          chargeableOptionModal.result.then((result) => {
            const selectedChargeableOption = result?.shipmentChargeables ?? null;

            fieldData[field] = selectedChargeableOption.chargeableOptionCode;
            fieldData['chargeableOptionId'] = selectedChargeableOption.chargeableOptionId;

            if(this.gridApi){
              this.gridApi.updateRowData(this.rowData);
            }

          });
        }
      } else if (row.children[1]?.children?.find((child: any) => child.id === rowId)) {
        if (field === 'statementType') {
          const reimbursementStatementTypeModal = this.modalService.open(ReimbursementStatementTypeModalComponent, {
            windowClass: 'modal-holder',
            centered: false,
            backdrop: 'static',
            size: 'xl',
          });

          reimbursementStatementTypeModal.result.then((result) => {
            const selectedReimbursementStatementType = result?.reimbursementStatementType ?? null;
            if (selectedReimbursementStatementType) {
              fieldData['statementTitle'] = selectedReimbursementStatementType.reimbursementStatementTypeTitle;
              fieldData[field] = selectedReimbursementStatementType.reimbursementStatementTypeTitle;
              fieldData['statementTypeId'] = selectedReimbursementStatementType.reimbursementStatementTypeId;

              if(this.gridApi){
                this.gridApi.updateRowData(this.rowData);
              }
            }
          });
        } else if (field === 'chargeableOption') {
          const chargeableOptionModal = this.modalService.open(ShipmentChargeableModalComponent, {
            windowClass: 'modal-holder',
            centered: false,
            backdrop: 'static',
            size: 'xl',
          });

          chargeableOptionModal.result.then((result) => {
            const selectedChargeableOption = result?.shipmentChargeables ?? null;

            fieldData[field] = selectedChargeableOption.chargeableOptionCode;
            fieldData['chargeableOptionId'] = selectedChargeableOption.chargeableOptionId;

            if(this.gridApi){
              this.gridApi.updateRowData(this.rowData);
            }

          });
        }
      }
    })
  }
}
