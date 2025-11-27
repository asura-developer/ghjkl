import {ChangeDetectorRef, Component, HostListener, ViewChild} from '@angular/core';
import {FormGroupDirective} from "@angular/forms";
import {Shipment} from "../../../../data/models/shipment.model";
import {
  MAX_BILL_NUMBER_LENGTH,
  MAX_CODE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_GRID_DESCRIPTION,
  MAX_PHONE_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_URL_LENGTH
} from "../../../../data/models/constants/app-default-value.const";
import {SharedPreference} from "../../../../core/storages/shared-preference";
import {
  CompanyPaymentMethodSelection,
  CustomerSelection,
  ShipmentChargeableSelection
} from "../../../../data/models/customer.model";
import {
  CountrySelection,
  LocationSelection,
  LocationTypeaheadSelection,
  ProvinceSelection
} from "../../../../data/models/location.model";
import {CompanySiteSelection} from "../../../../data/models/site.model";
import {ShipmentMethodSelection} from "../../../../data/models/shipment-method.model";
import {ShippingTermSelection} from "../../../../data/models/shipping-term.model";
import {IncoTermSelection} from "../../../../data/models/inco-term.model";
import {CompanyAgentSelection} from "../../../../data/models/agent.model";
import {CompanyCurrencySelection} from "../../../../data/models/company-currency.model";
import {UomSelection} from "../../../../data/models/uom.model";
import {UserAuthSelection} from "../../../../data/models/user-auth.model";
import {CustomerService} from "../../customer/customer.service";
import {LocationService} from "../../location/location.service";
import {TabMenuService} from "../../../../data/services/tab-menu.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {DatePipe} from "@angular/common";
import {PermissionService} from "../../../../data/services/permission.service";
import {
  CompanyBranchPaymentMethodService
} from "../../../admin/company-branch-payment-method/company-branch-payment-method.service";
import {ShipmentChargeableService} from "../../../sales-marketing/shipment-chargeable/shipment-chargeable.service";
import {ShippingTermStatusService} from "../../shipping-term-status/shipping-term-status.service";
import {IncoTermService} from "../../inco-term/inco-term.service";
import {SiteService} from "../../../admin/site/site.service";
import {UomService} from "../../uom/uom.service";
import {CompanyBranchCurrencyService} from "../../../admin/company-branch-currency/company-branch-currency.service";
import {AgentService} from "../../agent/agent.service";
import {ShipmentCheckpointService} from "../../shipment-checkpoint/shipment-checkpoint.service";
import lodash from "lodash";
import _ from "lodash";
import {AgentModalComponent} from "../../agent/agent-modal/agent-modal.component";
import {
  ShipmentMethodModalComponent
} from "../../shipment-method/shipment-method-modal/shipment-method-modal.component";
import {LocationSelectModalComponent} from "../../location/location-select-modal/location-select-modal.component";
import {CommodityModalComponent} from "../../../miscellaneous/commodity/commodity-modal/commodity-modal.component";
import {ContainerSizeModalComponent} from "../../container-size/container-size-modal/container-size-modal.component";
import {BatchAddContainerModalComponent} from "../batch-add-container-modal/batch-add-container-modal.component";
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from "rxjs";
import {CustomerModalComponent} from "../../customer/customer-modal/customer-modal.component";
import {
  CompanyBranchPaymentMethodModalComponent
} from "../../../admin/company-branch-payment-method/company-branch-payment-method-modal/company-branch-payment-method-modal.component";
import {
  CompanyBranchCurrencyModalComponent
} from "../../../admin/company-branch-currency/company-branch-currency-modal/company-branch-currency-modal.component";
import {SiteModalComponent} from "../../../admin/site/site-modal/site-modal.component";
import {UomModalComponent} from "../../uom/uom-modal/uom-modal.component";
import {
  ShippingTermStatusModalComponent
} from "../../shipping-term-status/shipping-term-status-modal/shipping-term-status-modal.component";
import {IncoTermModalComponent} from "../../inco-term/inco-term-modal/inco-term-modal.component";

import {ResponseError} from "../../../../core/helpers/response-error";
import {ShipmentService} from "../shipment.service";
import {PrintOptionModalComponent} from "../print-option-modal/print-option-modal.component";
import {IssueBillConfirmModalComponent} from "../issue-bill-confirm-modal/issue-bill-confirm-modal.component";

import {AuthorizationModalComponent} from "../authorization-modal/authorization-modal.component";
import {ContainerSizeService} from "../../container-size/container-size.service";
import {CommodityService} from "../../../miscellaneous/commodity/commodity.service";
import {
  ExpansionChangedEvent,
  OneColumnDef,
  OneGridApi,
  OneGridGetRowIdParams,
  OneGridReadyEvent,
  ValidationRules,
  Validators
} from "../../../../one-grid";
import {APP_DATETIME_FORMAT} from "../../../../data/models/constants/title-status-option.const";
import {ShippingServiceSelection} from "../../../../data/models/shipping-service.modal";
import {ShippingService} from "../../shipping-service/shipping.service";
import {
  ShippingServiceModalComponent
} from "../../shipping-service/shipping-service-modal/shipping-service-modal.component";
import {v4 as uuidv4} from 'uuid';
import {
  OneDetailCellRendererParams,
  OneGetDetailRowDataParams
} from 'src/app/one-grid/core/models/one-master-detail.model';
import {AgentTypeAheadComponent} from "../../agent/agent-type-ahead/agent-type-ahead.component";
import {getCheckpointsByShipmentId} from "../mock-data/shipment-checkpoint.mock-data";
import {getRoutesByShipmentId} from "../mock-data/shipment-route.mock-data";
import {getStatementsByShipmentId} from "../mock-data/shipment-statement.mock-data";
import {getCashAdvanceVouchersByShipmentId} from "../mock-data/shipment-cash-advance.mock-data";
import {getPaymentsByShipmentId} from "../mock-data/shipment-payment.mock-data";
import {NewShipmentModalComponent} from "../new-shipment-modal/new-shipment-modal.component";
import {QuotationSelection} from "../../../../data/models/quotation.model";
import {QuotationService} from "../../quotation/quotation.service";
import {QuotationModalComponent} from "../../quotation/quotation-modal/quotation-modal.component";
import {getShipmentByJobNumber} from "../mock-data/shipment-list";
import {getQuotationById} from "../mock-data/quotation-detail.mock-data";
import { LogisticServiceSelection } from 'src/app/data/models/logistic-service.model';
import { LogisticServiceModalComponent } from '../../logistic-service/logistic-service-modal/logistic-service-modal.component';
import { LogisticService } from '../../logistic-service/logistic.service';


@Component({
  selector: 'app-shipment-detail',
  templateUrl: './shipment-detail.component.html',
  styleUrl: './shipment-detail.component.scss'
})
export class ShipmentDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  private routeGridApi!: OneGridApi<any>;
  private gridShipmentCheckPointApi: OneGridApi<any>;
  private gridStatementApi: OneGridApi<any>;
  private gridApi!: OneGridApi;
  protected groupDefaultExpanded: number = 0;

  detailRowHeight: number = 200;


  height: string = (window.innerHeight - 406 - 48) + 'px';
  operationStatus?: number;
  mainData?: any;
  shipmentData?: any;
  shipmentBillData?: Shipment[];
  // array of selected rows
  selectedRoute: any[] = [];

  activeAt?: any;
  expireAt?: any;
  enableStatus?: boolean;

  grandTotal ?: number = 0;

  issuedBillStatus?: boolean = false;

  authorizationStatus?: boolean = false;

  jobNumberSuggestions: string[] = []; // For autocomplete suggestions

  // Getter for initial search text to auto-fill in content-header
  get initialJobNumberSearch(): string {
    return this.mainData?.data?.jobNumber || '';
  }

  maxCodeLength = MAX_CODE_LENGTH;
  maxPhoneLength = MAX_PHONE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;
  maxUrlLength = MAX_URL_LENGTH;
  maxBillNumberLength = MAX_BILL_NUMBER_LENGTH;
  maxContainerLength = MAX_GRID_DESCRIPTION;
  auth = SharedPreference.getUser();
  systemFunctions = SharedPreference.getSystemFunctions();


  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  copyStatus?: number;

  shipmentId?: string;

  //customer data
  customerId?: string;
  customer: CustomerSelection = {};
  customerTypeaheadSearching = false;

  //Quotation
  masterQuoteId?: string;
  quotation: QuotationSelection = {};
  quotationTypeaheadSearching = false;

  // port of loading location data
  portOfLoadingProvince: ProvinceSelection = {};
  portOfLoadingCountry: CountrySelection = {};

  // location data
  location: LocationSelection = {};
  shipperLocationTypeaheadSearching: boolean = false;
  shipperLocationData: LocationTypeaheadSelection = {};
  shipperLocation: string = '';
  shipperCountryId: string;


  // consignee location data
  consigneeLocationTypeaheadSearching: boolean = false;
  consigneeLocationData: LocationTypeaheadSelection = {};

  // consigneeLocation: string = '';
  consigneeCountryId: string;

  rowShipmentCheckPointsData: any[] = [];
  rowStatementData: any[] = [];

  // place of receipt location data
  placeOfReceiptLocationTypeaheadSearching: boolean = false;
  placeOfReceiptLocationData: LocationTypeaheadSelection = {};
  placeOfReceiptCountryId: string;


  // port of loading location data
  portOfLoadingId?: string;
  portOfLoading?: CompanySiteSelection = {};
  portOfLoadingTypeaheadSearching = false;

  // port of discharge location data
  portOfDischargeId?: string;
  portOfDischarge?: CompanySiteSelection = {};
  portOfDischargeTypeaheadSearching = false;


  // place of delivery location data
  placeOfDeliveryLocationTypeaheadSearching: boolean = false;
  placeOfDeliveryLocationData: LocationTypeaheadSelection = {};
  placeOfDeliveryCountryId: string;

  logisticServiceId?: string;
  logisticsService: LogisticServiceSelection = {};
  logisticServiceTypeaheadSearching = false;

  shipperDescription?: string;
  consigneeDescription?: string;
  notifyDescription?: string;
  shippingMark?: string;
  shippingDescription?: string;

  shipmentRemark?: string;

  //payment method
  paymentMethodId?: string;
  paymentMethod: CompanyPaymentMethodSelection = {};
  paymentMethodTypeaheadSearching = false;

  // shipment chargeable
  shipmentChargeableId?: string;
  shipmentChargeable: ShipmentChargeableSelection = {};
  shipmentChargeableTypeaheadSearching = false;

  // shipment method
  shipmentMethodId?: string;
  shipmentMethod: ShipmentMethodSelection = {};

  // shipment service
  shippingServiceId?: string;
  shippingService: ShippingServiceSelection = {};
  shippingServiceTypeaheadSearching = false;

  includeShipmentMethodIds?: string[] = [];

  // shipping term
  shippingTermId?: string;
  shippingTerm: ShippingTermSelection = {};
  shippingTermTypeaheadSearching = false;

  // inco term
  inCoTermId?: string;
  inCoTerm: IncoTermSelection = {};
  inCoTermTypeaheadSearching = false;

  // agent
  agentId?: string;
  agent: CompanyAgentSelection = {};
  agentTypeaheadSearching = false;


  // currency
  companyCurrencyId?: string;
  companyCurrency: CompanyCurrencySelection = {};
  companyCurrencyTypeaheadSearching = false;
  freightCurrencyId ?: string;

  // bill numbers
  mblNumber?: string;
  hblNumber?: string;
  jobNumber?: string;
  blCode ?: string;
  invoicePackingNumber?: string;

  preCarriageBy?: string;

  //tracking number
  trackingNumber?: string;

  // container weight
  uomId?: string;
  uom: UomSelection = {};
  uomTypeaheadSearching = false;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  printAreaStatus: 0 | 1 | 2 | 3 | 4 | 5;

  copyFromConsignee: boolean = false;
  copyFromShipper: boolean = false;

  copyToConsignee: boolean = false;
  copyToShipper: boolean = false;

  // Tab tracking with array structure for better maintainability
  private readonly TAB_CONFIG = [
    { id: 0, name: 'SHIPMENT', key: 'isShipmentActive'},
    { id: 1, name: 'DATA', key: 'isDataActive' },
    { id: 2, name: 'ROUTE', key: 'isTabRouteActive' },
    { id: 3, name: 'CHECKPOINT', key: 'isTabShipmentCheckPointActive' },
    { id: 4, name: 'STATEMENT', key: 'isTabStatementActive' },
    { id: 5, name: 'ADVANCE', key: 'isAdvanceActive' },
    { id: 6, name: 'RECEIVE_PAYMENT', key: 'isReceivePaymentActive' },
  ];

  // Tab state array - tracks which tabs are active
  private tabStates: boolean[] = [false, false, false, false, false,false]; // indices 0-4 for tabs 1-5

  // Legacy boolean properties for backward compatibility
  get isDataActive(): boolean { return this.tabStates[0]; }
  set isDataActive(value: boolean) { this.tabStates[0] = value; }

  get isTabRouteActive(): boolean { return this.tabStates[1]; }
  set isTabRouteActive(value: boolean) { this.tabStates[1] = value; }

  get isTabShipmentCheckPointActive(): boolean { return this.tabStates[2]; }
  set isTabShipmentCheckPointActive(value: boolean) { this.tabStates[2] = value; }

  get isTabStatementActive(): boolean { return this.tabStates[3]; }
  set isTabStatementActive(value: boolean) { this.tabStates[3] = value; }

  get isAdvanceActive(): boolean { return this.tabStates[4]; }
  set isAdvanceActive(value: boolean) { this.tabStates[4] = value; }

  get isReceivePaymentActive(): boolean { return this.tabStates[5]; }
  set isReceivePaymentActive(value: boolean) { this.tabStates[5] = value; }

  isCustomerSelected: boolean = false;

  showValidation?: boolean = false;

  public deleteContainerIds: string[] = [];

  private deletedShipmentContainerIds: string[] = [];
  private deletedShipmentRouteIds: string[] = [];
  private deletedShipmentIds: string[] = [];

  public rowRouteData: any[] = [];

  public rowReceivePaymentData: any[] = [];

  public rowAdvanceData: any[] = [];

  public rowContainerData: any[] = [];

  protected rowData: any[] = [];
  protected search: string;

  public context: any;

  constructor(
    private cargoService: ShipmentService,
    private customerService: CustomerService,
    private locationService: LocationService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private cdr: ChangeDetectorRef,
    private permission: PermissionService,
    private paymentMethodService: CompanyBranchPaymentMethodService,
    private shipmentChargeableService: ShipmentChargeableService,
    private logisticService: ShippingService,
    private shippingTermStatusService: ShippingTermStatusService,
    private incoTermService: IncoTermService,
    private siteService: SiteService,
    private uomService: UomService,
    private branchCurrencyService: CompanyBranchCurrencyService,
    private agentService: AgentService,
    private shipmentCheckpointService: ShipmentCheckpointService,
    private containerSizeService: ContainerSizeService,
    private commodityService: CommodityService,
    private quotationService: QuotationService,
    private logisticSvc: LogisticService,
  ) {

    this.mainData = this;
  }



  protected defaultColumnDef: OneColumnDef = {
    minWidth: 100,
    maxWidth: 100,
    filterable: false,
    sortable: false,
    editable: false,
    updatable: false,
    disable: false,
    suppressHeaderMenuButton: true,
  };

  ngOnInit(): void {

    // Initialize job number suggestions for autocomplete
    this.initializeJobNumberSuggestions();

    this.gridFixedSize()

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.shipmentId ?? null) {
        this.operationStatus = 2;
        this.shipmentId = this.mainData.data.shipmentId ?? null;


        this.loadDetail(this.mainData.data.jobNumber ?? null);

        // this.loadshipmentBillData(this.shipmentId ?? null)

      }
    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;

      this.notAllowEdit = true;
    }

    this.context = {
      componentParent: {
        onDeleteAction: this.onDeleteAction.bind(this),
        onRowAddNew: this.onAddNewAction.bind(this),
        onModalSelectionChanged: this.onModalSelectionChanged.bind(this),
        onGridReady: this.onGridReady.bind(this),
        onExpansionChanged: this.onExpansionChanged.bind(this),
        onModalSectionActionChange: this.onModalSectionActionChange.bind(this),
        searchChanged: this.searchChanged.bind(this),
        searchAction: this.searchAction.bind(this),
        getRowId: this.getRowId.bind(this),
        typeaheadAgentChanged: this.typeaheadAgentChanged.bind(this),
      }
    };


  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.gridFixedSize()
  }

  gridFixedSize() {

    let grid_height = (window.innerHeight - 406 - 88);

    if (grid_height <= 350) {
      grid_height = 350;
    }

    this.height = grid_height + 'px';
  }

  // route add grid section
  addRouteAction() {
    let route = {
      referenceId: this.generateReferenceId(),
      shipmentRouteId: null,
      mblNumber: null,
      hblNumber: null,
      agent: {},
      agentId: null,
      origin: null,
      originCountryId: null,
      originProvinceId: null,
      originDistrictId: null,
      originCommuneId: null,
      originVillageId: null,
      destination: null,
      destinationCountryId: null,
      destinationProvinceId: null,
      destinationDistrictId: null,
      destinationCommuneId: null,
      destinationVillageId: null,
      carrierName: null,
      vesselName: null,
      voyageNumber: null,
      shipmentMethod: this.shippingService?.shippingServiceMethods?.[0]?.shippingMethod?.shippingMethodTitle ?? null,
      shipmentMethodId: this.shippingService?.shippingServiceMethods?.[0]?.shippingMethod?.shippingMethodId ?? null,
      eta: null,
      etd: null,
      createdAt: null,
      updatedAt: null,
    };


    if (this.portOfLoading || this.placeOfDeliveryLocationData || this.agent) {
      if (this.rowRouteData.length === 0) {
        // First route
        route.origin = route.origin = [
          this.portOfLoading?.province?.provinceTitle,
          this.portOfLoading?.country?.countryTitle
        ]
          .filter(Boolean)
          .map(title => title.toUpperCase())
          .join(',') || null;
        route.originCountryId = this.portOfLoading?.country?.countryId ?? null;
        route.originProvinceId = this.portOfLoading?.province?.provinceId ?? null;
        route.originDistrictId = this.portOfLoading?.district?.districtId ?? null;
        route.originCommuneId = this.portOfLoading?.commune?.communeId ?? null;
        route.originVillageId = this.portOfLoading?.village?.villageId ?? null;

        route.destination = this.getPlaceOfDeliveryLocation() ?? null;
        route.destinationCountryId = this.placeOfDeliveryLocationData?.country?.countryId ?? null;
        route.destinationProvinceId = this.placeOfDeliveryLocationData?.province?.provinceId ?? null;
        route.destinationDistrictId = this.placeOfDeliveryLocationData?.district?.districtId ?? null;
        route.destinationCommuneId = this.placeOfDeliveryLocationData?.commune?.communeId ?? null;
        route.destinationVillageId = this.placeOfDeliveryLocationData?.village?.villageId ?? null;


      } else if (this.rowRouteData.length >= 1) {
        const lastRoute = this.rowRouteData[this.rowRouteData.length - 1];

        lastRoute.destination = null;
        lastRoute.destinationCountryId = null;
        lastRoute.destinationProvinceId = null;
        lastRoute.destinationDistrictId = null;
        lastRoute.destinationCommuneId = null;
        lastRoute.destinationVillageId = null;


        route.origin = null;
        route.originCountryId = null;
        route.originProvinceId = null;
        route.originDistrictId = null;
        route.originCommuneId = null;
        route.originVillageId = null;

        route.destination = this.getPlaceOfDeliveryLocation();

        route.destinationCountryId = this.placeOfDeliveryLocationData?.country?.countryId ?? null;
        route.destinationProvinceId = this.placeOfDeliveryLocationData?.province?.provinceId ?? null;
        route.destinationDistrictId = this.placeOfDeliveryLocationData?.district?.districtId ?? null;
        route.destinationCommuneId = this.placeOfDeliveryLocationData?.commune?.communeId ?? null;
        route.destinationVillageId = this.placeOfDeliveryLocationData?.village?.villageId ?? null;

      }
    }


    // Add the new route to rowRouteData
    this.rowRouteData = this.rowRouteData && this.rowRouteData.length > 0 ? lodash.concat(this.rowRouteData, [route]) : [route];

    this.routeGridApi.setRowData(this.rowRouteData);

  }



  setShipmentMethod(shipmentMethod: ShipmentMethodSelection) {

    shipmentMethod && this.shipmentMethod.shipmentMethodId != shipmentMethod.shipmentMethodId
      ? this.shipmentMethod = shipmentMethod ?? {}
      : this.refillShipmentMethod();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  refillShipmentMethod() {

    let shipmentMethod = this.shipmentMethod ?? {};
    this.shipmentMethod = {};
    setTimeout(() => {
      this.shipmentMethod = shipmentMethod;
    });
  }

  batchAddContainerAction() {
    const modalRef = this.modalService.open(BatchAddContainerModalComponent, {
      size: 'lg',
      backdrop: 'static'
    });

    modalRef?.result?.then((result) => {
      if (result?.containerNumber || result?.containerSeal || result?.commodity) {
        const containerNumbers = result?.containerNumber?.split('\n').filter(Boolean);
        const containerSeals = result?.containerSeal?.split('\n').filter(Boolean);

        containerNumbers.forEach((number:number, idx) => {
          const containerReferenceId = this.generateReferenceId();
          const commodityReferenceId = this.generateReferenceId();
          const container = {
            referenceId: containerReferenceId,
            shipmentContainerId: null,
            containerNumber: number,
            containerSize: null,
            containerSizeId: null,
            sealNumber: containerSeals[idx] || null,
            totalPackage: null,
            totalPieceAmount: null,
            uom: this.uom,
            uomId: this.uom.uomId,
            totalWeight: null,
            totalCBM: null,
            f: this.f,
            selected: 1,
            submitted: this.submitted,
            allowedEdit: this.allowedEdit,
            notAllowEdit: this.notAllowEdit,
            referenceStatus: 3,
            shipmentItems: [
              {
                referenceId: commodityReferenceId,
                f: this.f,
                selected: 1,
                submitted: this.submitted,
                allowedEdit: this.allowedEdit,
                notAllowEdit: this.notAllowEdit,
                referenceStatus: 4,
                parentId: containerReferenceId,
                shipmentItemId: null,
                commodity: result.commodity.commodityTitle,
                commodityId: result.commodity.commodityId,
                commodityRemark: result.commodityRemark,
                hsCode: null,
                pcs: null,
                packageAmount: null,
                dimension: null,
                dimensionLength: null,
                dimensionWidth: null,
                dimensionHeight: null,
                weight: null,
                cbm: null,
                uom: this.uom ?? null,

              }
            ],
          };

          this.rowContainerData = this.rowContainerData && this.rowContainerData.length > 0
            ? lodash.concat(this.rowContainerData, [container])
            : [container];
        });
      }
    });
  }

  // update the route destination when the placeOfDelivery is selected
  private updateRouteDestination(): void {
    const newLocation = this.getPlaceOfDeliveryLocation ?? null;
    const newCountryId = this.placeOfDeliveryLocationData?.country?.countryId ?? null;
    const newProvinceId = this.placeOfDeliveryLocationData?.province?.provinceId ?? null;
    const newDistrictId = this.placeOfDeliveryLocationData?.district?.districtId ?? null;
    const newCommuneId = this.placeOfDeliveryLocationData?.commune?.communeId ?? null;
    const newVillageId = this.placeOfDeliveryLocationData?.village?.villageId ?? null;

    if (this.rowRouteData.length <= 1) {
      // Update the destination value for all routes
      this.rowRouteData = this.rowRouteData.map(route => ({
        ...route,
        destination: newLocation,
        destinationCountryId: newCountryId,
        destinationProvinceId: newProvinceId,
        destinationDistrictId: newDistrictId,
        destinationCommuneId: newCommuneId,
        destinationVillageId: newVillageId
      }));
    } else if (this.rowRouteData.length > 1) {
      // Update the destination value for the last route only
      this.rowRouteData = this.rowRouteData.map((route, index) => ({
        ...route,
        destination: index === this.rowRouteData.length - 1 ? newLocation : route.destination,
        destinationCountryId: index === this.rowRouteData.length - 1 ? newCountryId : route.destinationCountryId,
        destinationProvinceId: index === this.rowRouteData.length - 1 ? newProvinceId : route.destinationProvinceId,
        destinationDistrictId: index === this.rowRouteData.length - 1 ? newDistrictId : route.destinationDistrictId,
        destinationCommuneId: index === this.rowRouteData.length - 1 ? newCommuneId : route.destinationCommuneId,
        destinationVillageId: index === this.rowRouteData.length - 1 ? newVillageId : route.destinationVillageId
      }));
    }


  }

  // update the origin location when the portOfLoading is selected
  private updateRouteOrigin(): void {

    const newLocation = `${(this.portOfLoading?.province?.provinceTitle ?? '').toUpperCase()},${(this.portOfLoading?.country?.countryTitle ?? '').toUpperCase()}` || null;
    const newCountryId = this.portOfLoading?.country?.countryId ?? null;
    const newProvinceId = this.portOfLoading?.province?.provinceId ?? null;
    const newDistrictId = this.portOfLoading?.district?.districtId ?? null;
    const newCommuneId = this.portOfLoading?.commune?.communeId ?? null;
    const newVillageId = this.portOfLoading?.village?.villageId ?? null;

    if (this.rowRouteData.length <= 1) {
      // Update the origin value for all routes
      this.rowRouteData = this.rowRouteData.map(route => ({
        ...route,
        origin: newLocation,
        originCountryId: newCountryId,
        originProvinceId: newProvinceId,
        originDistrictId: newDistrictId,
        originCommuneId: newCommuneId,
        originVillageId: newVillageId
      }));
    }

    this.updatedRouteGridRenderer()
  }

  // update the route agent when the agent is selected
  private updateRouteAgent(): void {
    const newAgent = this.agent?.agentName ?? null;
    const newAgentId = this.agent?.agentId ?? null;

    if (this.rowRouteData.length <= 1) {
      // Update the agent value for all routes
      this.rowRouteData = this.rowRouteData.map(route => ({
        ...route,
        agent: newAgent,
        agentId: newAgentId
      }));
    } else {
      this.rowRouteData = this.rowRouteData.map((route, index) => ({
        ...route,
        agent: index === this.rowRouteData.length - 1 ? newAgent : route.agent,
        agentId: index === this.rowRouteData.length - 1 ? newAgentId : route.agentId
      }));
    }

    this.updatedRouteGridRenderer()
  }

// Update `uom` dynamically when `containerWeight` changes
  private updateContainerUOM(): void {

    const newUom = this.uom ?? {};

    this.rowContainerData = this.rowContainerData.map(container => {
      // Update uom in container
      const updatedContainer = {
        ...container,
        uom: newUom,
      };

      // Update uom in shipmentItems if present
      if (Array.isArray(updatedContainer.shipmentItems)) {
        updatedContainer.shipmentItems = updatedContainer.shipmentItems.map(shipment => ({
          ...shipment,
          uom: newUom,
        }));
      }

      return updatedContainer;
    });


  }

  /**
   * Convert mock data to proper Shipment type
   * Mock data uses string for country/province fields, but Shipment interface expects objects
   */
  private convertMockDataToShipment(mockData: any): Shipment {
    return {
      ...mockData,
      // Convert string country fields to CountrySelection objects (or null if empty)
      shipperCountry: mockData.shipperCountry ? { countryTitle: mockData.shipperCountry } : undefined,
      consigneeCountry: mockData.consigneeCountry ? { countryTitle: mockData.consigneeCountry } : undefined,
      placeOfReceiptCountry: mockData.placeOfReceiptCountry ? { countryTitle: mockData.placeOfReceiptCountry } : undefined,
      placeOfDeliverCountry: mockData.placeOfDeliverCountry ? { countryTitle: mockData.placeOfDeliverCountry } : undefined,

      // Convert string province fields to ProvinceSelection objects (or null if empty)
      shipperProvince: mockData.shipperProvince ? { provinceTitle: mockData.shipperProvince } : undefined,
      consigneeProvince: mockData.consigneeProvince ? { provinceTitle: mockData.consigneeProvince } : undefined,
      placeOfReceiptProvince: mockData.placeOfReceiptProvince ? { provinceTitle: mockData.placeOfReceiptProvince } : undefined,
      placeOfDeliverProvince: mockData.placeOfDeliverProvince ? { provinceTitle: mockData.placeOfDeliverProvince } : undefined,

      // Convert string district fields to DistrictSelection objects (or null if empty)
      shipperDistrict: mockData.shipperDistrict ? { districtTitle: mockData.shipperDistrict } : undefined,
      consigneeDistrict: mockData.consigneeDistrict ? { districtTitle: mockData.consigneeDistrict } : undefined,
      placeOfReceiptDistrict: mockData.placeOfReceiptDistrict ? { districtTitle: mockData.placeOfReceiptDistrict } : undefined,
      placeOfDeliverDistrict: mockData.placeOfDeliverDistrict ? { districtTitle: mockData.placeOfDeliverDistrict } : undefined,

      // Convert string commune fields to CommuneSelection objects (or null if empty)
      shipperCommune: mockData.shipperCommune ? { communeTitle: mockData.shipperCommune } : undefined,
      consigneeCommune: mockData.consigneeCommune ? { communeTitle: mockData.consigneeCommune } : undefined,
      placeOfReceiptCommune: mockData.placeOfReceiptCommune ? { communeTitle: mockData.placeOfReceiptCommune } : undefined,
      placeOfDeliverCommune: mockData.placeOfDeliverCommune ? { communeTitle: mockData.placeOfDeliverCommune } : undefined,

      // Convert string village fields to VillageSelection objects (or null if empty)
      shipperVillage: mockData.shipperVillage ? { villageTitle: mockData.shipperVillage } : undefined,
      consigneeVillage: mockData.consigneeVillage ? { villageTitle: mockData.consigneeVillage } : undefined,
      placeOfReceiptVillage: mockData.placeOfReceiptVillage ? { villageTitle: mockData.placeOfReceiptVillage } : undefined,
      placeOfDeliverVillage: mockData.placeOfDeliverVillage ? { villageTitle: mockData.placeOfDeliverVillage } : undefined,
    };
  }

  updateShipmentMethod(): void {
    if (this.shippingService.shippingServiceMethods) {
      if (this.shippingService.shippingServiceMethods.length <= 1) {
        this.rowRouteData = this.rowRouteData.map(route => ({
          ...route,
          shipmentMethod: this.shippingService.shippingServiceMethods[0].shippingMethod?.shippingMethodTitle ?? null,
          shipmentMethodId: this.shippingService.shippingServiceMethods[0].shippingMethod?.shippingMethodId ?? null,
        }))
      }
    }

    this.updatedRouteGridRenderer()

  }

  containerSizeTypeaheadFn = (term: string) => {
    return term.trim().length > 0
      ? this.containerSizeService.loadModalDataTypeahead({search: term.trim()}, 1, 5)
      : of([]);
  }

  public defaultDef: OneColumnDef<any> = {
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



  public columnCheckPointDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },
    // {
    //   field: 'branchOrSite',
    //   headerName: 'Branch/Site',
    //   cellRenderer: (params) => {
    //     const site = params.data?.site;
    //     if (site?.siteTitle && site?.siteCode) {
    //       return `
    //
    //       <div style="display: flex; flex-direction: column; justify-content: center; height: 100%; padding-top: 3px">
    //         <div style="font-weight: bold; font-size: 0.90em; line-height: 1.2;">${site.siteCode}</div>
    //         <div style="color: #0d6efd; margin-top: 2px; font-size: 0.70em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.1;">
    //           ${site.siteTitle}
    //         </div>
    //       </div>
    //
    //       `;
    //     }
    //     const branch = params.data?.branch;
    //     if (branch?.branchTitle && branch?.branchCode) {
    //       return `
    //       <div style="display: flex; flex-direction: column; justify-content: center; height: 100%; padding-top: 3px">
    //         <div style="font-weight: bold; font-size: 0.90em; line-height: 1.2;">${branch?.branchCode}</div>
    //         <div style="color: #0d6efd; margin-top: 2px; font-size: 0.70em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.1;">
    //           ${branch?.branchTitle}
    //         </div>
    //       </div>`;
    //     }
    //     return null;
    //   },
    //   cellRendererParams: {innerRenderer: true},
    //   width: 200,
    // },
    {
      field: 'checkPoint.checkPointTitle',
      headerName: 'Check Point',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'contactPerson',
      headerName: 'Contact Person',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'contactPhone',
      headerName: 'Contact Phone',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'Location',
      headerName: 'Location',
      valueGetter: (params) => {
        const {country, province, district, commune, village} = params.data || {};
        const locationParts = [
          village?.villageTitle,
          commune?.communeTitle,
          district?.districtTitle,
          province?.provinceTitle,
          country?.countryTitle
        ].filter(Boolean)
          .map((part: string) => part.toUpperCase());
        return locationParts.join(', ');
      },
      maxWidth: 200,
      minWidth: 200,
    },
    {
      field: 'remarkDescription',
      headerName: 'Remark',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'checkPointBy.username',
      headerName: 'Check Point By',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'checkPointAt',
      headerName: 'Check Point Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.checkPointAt ? this.datePipe.transform(params.data.checkPointAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'createdBy.username',
      headerName: 'Created By',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: 'createdAt',
      headerName: 'Active Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.createdAt ? this.datePipe.transform(params.data.createdAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },

  ]

  public columnStatementAmountDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },
    {
      field: 'statementTypeTitle',
      headerName: 'Statement Type',
      minWidth: 220,
      maxWidth: 220,
      // cellStyle: (params) => {
      //   return params.data?.statementCode === 'REIM'
      //     ? { backgroundColor: '#d6eaf8', color :"#515a5a" }
      //     : undefined;
      // },
    },
    {
      field: 'statementTitle',
      headerName: 'Statement Title',
      minWidth: 350,
      maxWidth: 350,
      // cellStyle: (params) => {
      //   return params.data?.statementCode === 'REIM'
      //     ? { backgroundColor: '#d6eaf8', color :"#515a5a" }
      //     : undefined;
      // },
    },
    {
      field: 'chargeableOption.chargeableOptionTitle',
      headerName: 'Chargeable Option',
      minWidth: 160,
      maxWidth: 160,
      // cellStyle: (params) => {
      //   return params.data?.statementCode === 'REIM'
      //     ? { backgroundColor: '#d6eaf8', color :"#515a5a" }
      //     : undefined;
      // },
    },
    {
      field: 'quantity',
      headerName: 'Qty',
      minWidth: 80,
      maxWidth: 80,
      // cellStyle: (params) => {
      //   return params.data?.statementCode === 'REIM'
      //     ? { backgroundColor: '#d6eaf8',color: '#226fe1', textAlign: 'right' }
      //     : { color: '#226fe1', textAlign: 'right' };
      // },
    },
    {
      field: 'amount',
      headerName: 'Amount',
      minWidth: 140,
      maxWidth: 140,
      valueGetter: (params) => {
        return Number(params.data.amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' ' + (params.data.currency?.currencyCode ?? '')
      },
      // cellStyle: (params) => {
      //   return params.data?.statementCode === 'REIM'
      //     ? { backgroundColor: '#d6eaf8',color: '#226fe1', textAlign: 'right' }
      //     : { color: '#226fe1', textAlign: 'right' };
      // },
    },
    {
      field: 'totalAmount',
      headerName: 'Total Amount',
      minWidth: 140,
      maxWidth: 140,
      valueGetter: (params) => {
        return Number(params.data.totalAmount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' ' + (params.data.currency?.currencyCode ?? '')
      },
      // cellStyle: (params) => {
      //   return params.data?.statementCode === 'REIM'
      //     ? { backgroundColor: '#d6eaf8',color: '#226fe1', textAlign: 'right' }
      //     : { color: '#226fe1', textAlign: 'right' };
      // },
    },
    {
      field: 'vatRate',
      headerName: 'VAT(%)',
      minWidth: 80,
      maxWidth: 80,
      // cellStyle: (params) => {
      //   return params.data?.statementCode === 'REIM'
      //     ? { backgroundColor: '#d6eaf8',color: '#226fe1', textAlign: 'right' }
      //     : { color: '#226fe1', textAlign: 'right' };
      // },
    },
    {
      field: 'grandTotalAmount',
      headerName: 'Grand Total',
      minWidth: 150,
      maxWidth: 150,
      valueGetter: (params) => {
        return Number(params.data.grandTotalAmount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' ' + (params.data.currency?.currencyCode ?? '')
      },
      // cellStyle: (params) => {
      //   return params.data?.statementCode === 'REIM'
      //     ? { backgroundColor: '#d6eaf8',color: '#226fe1', textAlign: 'right' }
      //     : { color: '#226fe1', textAlign: 'right' };
      // },
    },
    {
      field: 'createdBy.username',
      headerName: 'Created By',
      maxWidth: 140,
      minWidth: 140,
      // cellStyle: (params) => {
      //   return params.data?.statementCode === 'REIM'
      //     ? { backgroundColor: '#d6eaf8' }
      //     : undefined;
      // },
    },
    {
      field: 'createdAt',
      headerName: 'Created Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      editable: false,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.createdAt ? this.datePipe.transform(params.data.createdAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT }
    }

  ]


  routeSelectionChanged(event: any) {
    // const selectedRows = this.routeGridApi?.getRowDataSelected()?.() ?? [];
    // this.selectedRoute = [];
    // selectedRows.forEach(row => {
    //   if (row.agentId) {
    //     this.selectedRoute.push(row.shipmentRouteId);
    //   }
    // });
  }

  containerSelectionChanged(event: any) {
  }

  containerCommodityTypeaheadFn = (term: string) => {
    return term.trim().length > 0
      ? this.commodityService.loadModalDataTypeahead({search: term.trim()}, 1, 5)
      : of([]);
  }



  onRouteGridReady(params: OneGridReadyEvent) {
    this.routeGridApi = params.api;
  }

  rowActionDeleted(row: any) {
    const referenceId = row.data?.referenceId;
    const parentId = row.data?.parentId;
    const referenceStatus = row.data?.referenceStatus ?? null;

    const containerIndex = this.rowContainerData.findIndex(item => item.referenceId === referenceId);
    const routeIndex = this.rowRouteData.findIndex(item => item.referenceId === referenceId);

    if (routeIndex !== -1) {

      const route = this.rowRouteData[routeIndex];

      if (routeIndex > 0) {
        const prevRoute = this.rowRouteData[routeIndex - 1];
        prevRoute.destination = route.destination;
        prevRoute.destinationCountryId = route.destinationCountryId;
        prevRoute.destinationProvinceId = route.destinationProvinceId;
        prevRoute.destinationDistrictId = route.destinationDistrictId;
        prevRoute.destinationCommuneId = route.destinationCommuneId;
        prevRoute.destinationVillageId = route.destinationVillageId;
      }

      this.rowRouteData.splice(routeIndex, 1);

      if (route && route.shipmentRouteId) {
        this.deletedShipmentRouteIds ||= [];
        this.deletedShipmentRouteIds.push(route.shipmentRouteId);
      }

      this.updatedRouteGridRenderer()
    }
    switch (referenceStatus) {
      case 3: { // Container or Route
        if (containerIndex !== -1) {
          const container = this.rowContainerData[containerIndex];

          if (container.containerId) {
            this.deleteContainerIds ||= [];
            this.deleteContainerIds.push(container.containerId);
          }

          if (container.shipmentContainerId) {
            this.deletedShipmentContainerIds ||= [];
            this.deletedShipmentContainerIds.push(container.shipmentContainerId);
          }


          this.rowContainerData.splice(containerIndex, 1);

        }
        break;
      }

      case 4: { // Container Commodity Type
        const container = this.rowContainerData.find(row => row.referenceId === parentId);
        if (container) {
          const commodityTypeIndex = container.shipmentItems.findIndex(row => row.referenceId === referenceId);
          if (commodityTypeIndex !== -1) {
            const commodityType = container.shipmentItems[commodityTypeIndex];

            if (commodityType.commodityTypeId) {
              container.deleteCommodityTypeIds = container.deleteCommodityTypeIds ?? [];
              container.deleteCommodityTypeIds.push(commodityType.commodityTypeId);
            }

            if (commodityType && commodityType.shipmentId) {
              this.deletedShipmentIds ||= [];
              this.deletedShipmentIds.push(commodityType.shipmentId);
            }


            container.shipmentItems.splice(commodityTypeIndex, 1);

          }
        }
        break;
      }

      case 5: { // Item Details
        const parentCommodityType = this.rowContainerData
          .flatMap(container => container.shipmentItems || [])
          .find(commodityType => commodityType.referenceId === parentId);

        if (parentCommodityType) {
          const itemDetailIndex = parentCommodityType.itemDetails.findIndex(item => item.referenceId === referenceId);

          if (itemDetailIndex !== -1) {
            const itemDetail = parentCommodityType.itemDetails[itemDetailIndex];

            if (itemDetail.itemDetailId) {
              parentCommodityType.deleteItemDetailIds = parentCommodityType.deleteItemDetailIds ?? [];
              parentCommodityType.deleteItemDetailIds.push(itemDetail.itemDetailId);
            }

            parentCommodityType.itemDetails.splice(itemDetailIndex, 1);

          }
        }
        break;
      }
    }
  }



  selectedDataChanged(row:any){
    const {control, value, data} = row;
    const field = this.removeCellAndLastIndex(control);
    const referenceId = data?.referenceId ?? null;
    const parentId = data?.parentId ?? null;

    const route = this.rowRouteData.find(item => item.referenceId === referenceId);
    const container = this.rowContainerData.find(item => item.referenceId === referenceId);

    if(route){
      route.agentId = value?.agentId;
    } else if(container){
      container.containerSizeId = value?.containerSizeId;
    }



  }

  rowActionSelected(row: any) {

    // if (!this.permission.canPerformAction(["DTLSHP"])) return;


    if (row.data && row.data.cash_advance_voucher_id) {
      const shipmentData = row.data;
      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.advanceClearance(shipmentData.cash_advance_voucher_id, shipmentData.cash_advance_voucher_id , {shipmentData}));
    }else if (row.data && row.data.shipmentRouteId) {
      const shipmentData = row.data;
      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipmentRoute(shipmentData.shipmentRouteId, shipmentData.shipmentRouteId , {shipmentData}));
    }
  }

  removeCellAndLastIndex(input: string): string {

    let result = input.replace('cell', '');

    result = result.replace(/\d+/g, '');

    return result;
  }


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
      this.customer = customer;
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

      if (selectedCustomer && selectedCustomer.customerId) {
        this.setCompanyCustomer(selectedCustomer);
        this.customerId = selectedCustomer.customerId;
        this.isCustomerSelected = true;
        this.clearSelectedData();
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

  // quotation data typeahead
  typeaheadSetQuotation: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.quotationTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.quotationTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.quotationService.loadModalDataTypeahead({
        search: term.trim(),
        showLocationStatus: 1
      }, 1, 5) : [];
    }),
    tap(() => this.quotationTypeaheadSearching = false),
  )

  focusoutQuotation() {
    this.refillQuotation();
  }

  refillQuotation() {

    let quotation = this.quotation ?? {};
    this.quotation = {};
    setTimeout(() => {
      this.quotation = quotation;
    });
  }

  buttonSelectQuotationClicked() {
    const modalRef = this.modalService.open(QuotationModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.masterQuoteId ? [this.masterQuoteId] : [];

      const selectedQuotation: QuotationSelection = result?.quotation;

      if (selectedQuotation && selectedQuotation.masterQuoteId) {
        this.setQuotation(selectedQuotation);
        this.masterQuoteId = selectedQuotation.masterQuoteId;
      }


    }, () => {
    });

  }


  setQuotation(quotation: QuotationSelection) {

    quotation && this.quotation.masterQuoteId != quotation.masterQuoteId
      ? this.quotation = quotation ?? {}
      : this.refillQuotation();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemQuotationChanged(result: any) {
    const selectedQuotation: QuotationSelection = result?.item;
    this.setQuotation(selectedQuotation ?? {});
    this.masterQuoteId = selectedQuotation && selectedQuotation.masterQuoteId ? selectedQuotation.masterQuoteId : undefined;
  }


  // payment method typeahead
  typeaheadSetCompanyPaymentMethod: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.paymentMethodTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.paymentMethodTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.paymentMethodService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.paymentMethodTypeaheadSearching = false),
  )

  focusoutCompanyPaymentMethod() {
    this.refillCompanyPaymentMethod();
  }

  refillCompanyPaymentMethod() {

    let paymentMethod = this.paymentMethod ?? {};
    this.paymentMethod = {};
    setTimeout(() => {
      this.paymentMethod = paymentMethod;
    });
  }

  buttonSelectCompanyPaymentMethodClicked() {
    const modalRef = this.modalService.open(CompanyBranchPaymentMethodModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.paymentMethodId ? [this.paymentMethodId] : [];


      const selectedPaymentMethod: CompanyPaymentMethodSelection = result?.branchPaymentMethod;

      if (selectedPaymentMethod && selectedPaymentMethod.companyPaymentMethodId) {
        this.setCompanyPaymentMethod(selectedPaymentMethod);
        this.paymentMethodId = selectedPaymentMethod.companyPaymentMethodId;
      }


    }, () => {
    });
  }

  resetCompanyPaymentMethodSelection() {

    this.paymentMethodId = null;
    this.paymentMethod = {};
    this.selectItemCompanyPaymentMethodChanged(null);
  }

  setCompanyPaymentMethod(paymentMethod: CompanyPaymentMethodSelection) {

    paymentMethod && this.paymentMethod.companyPaymentMethodId != paymentMethod.companyPaymentMethodId
      ? this.paymentMethod = paymentMethod ?? {}
      : this.refillCompanyPaymentMethod();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemCompanyPaymentMethodChanged(result: any) {
    const selectedCompanyPaymentMethod: CompanyPaymentMethodSelection = result?.item;
    this.setCompanyPaymentMethod(selectedCompanyPaymentMethod ?? {});
    this.paymentMethodId = selectedCompanyPaymentMethod && selectedCompanyPaymentMethod.companyPaymentMethodId ? selectedCompanyPaymentMethod.companyPaymentMethodId : undefined;
  }

  //company currency typeahead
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

  // shipment port of loading typeahead
  typeaheadSetPortOfLoading: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.portOfLoadingTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.portOfLoadingTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.siteService.loadModalDataTypeahead({
        search: term.trim(),
        showLocationStatus: 1
      }, 1, 5) : [];
    }),
    tap(() => this.portOfLoadingTypeaheadSearching = false),
  )

  focusoutPortOfLoading() {
    this.refillPortOfLoading();
  }

  refillPortOfLoading() {

    let portOfLoading = this.portOfLoading ?? {};
    this.portOfLoading = {};
    setTimeout(() => {
      this.portOfLoading = portOfLoading;
      this.updateRouteOrigin()
    });
  }

  buttonSelectPortOfLoadingClicked() {
    const modalRef = this.modalService.open(SiteModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.portOfLoadingId ? [this.portOfLoadingId] : [];


      const selectedPortOfLoading: CompanySiteSelection = result?.site;

      this.portOfLoadingCountry = selectedPortOfLoading?.country ?? {};
      this.portOfLoadingProvince = selectedPortOfLoading?.province ?? {};

      if (selectedPortOfLoading && selectedPortOfLoading.siteId) {
        this.setPortOfLoading(selectedPortOfLoading);
        this.portOfLoadingId = selectedPortOfLoading.siteId;
        this.updateRouteOrigin();
      }

    }, () => {
    });
  }

  resetPortOfLoadingSelection() {

    this.portOfLoadingId = null;
    this.portOfLoading = {};
    this.updateRouteOrigin();
    this.selectItemPortOfLoadingChanged(null);
  }

  setPortOfLoading(portOfLoading: CompanySiteSelection) {

    portOfLoading && this.portOfLoading?.siteId != portOfLoading.siteId
      ? this.portOfLoading = portOfLoading ?? {}
      : this.refillPortOfLoading();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemPortOfLoadingChanged(result: any) {

    const selectedPortOfLoading: CompanySiteSelection = result?.item;
    this.setPortOfLoading(selectedPortOfLoading ?? {});
    this.portOfLoadingId = selectedPortOfLoading && selectedPortOfLoading.siteId ? selectedPortOfLoading.siteId : undefined;
  }

  // shipment port of Discharge typeahead
  typeaheadSetPortOfDischarge: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.portOfDischargeTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.portOfDischargeTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.siteService.loadModalDataTypeahead({
        search: term.trim(), showLocationStatus: 1
      }, 1, 5) : [];
    }),
    tap(() => this.portOfDischargeTypeaheadSearching = false),
  )

  focusoutPortOfDischarge() {
    this.refillPortOfDischarge();
  }

  refillPortOfDischarge() {

    let portOfDischarge = this.portOfDischarge ?? {};
    this.portOfDischarge = {};
    setTimeout(() => {
      this.portOfDischarge = portOfDischarge;
    });
  }

  buttonSelectPortOfDischargeClicked() {
    const modalRef = this.modalService.open(SiteModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.portOfDischargeId ? [this.portOfDischargeId] : [];


      const selectedPortOfDischarge: CompanySiteSelection = result?.site;

      if (selectedPortOfDischarge && selectedPortOfDischarge?.siteId) {
        this.setPortOfDischarge(selectedPortOfDischarge);
        this.portOfDischargeId = selectedPortOfDischarge?.siteId;
      }


    }, () => {
    });
  }

  resetPortOfDischargeSelection() {

    this.portOfDischargeId = null;
    this.portOfDischarge = {};
    this.selectItemPortOfDischargeChanged(null);
  }

  setPortOfDischarge(portOfDischarge: CompanySiteSelection) {

    portOfDischarge && this.portOfDischarge?.siteId != portOfDischarge?.siteId
      ? this.portOfDischarge = portOfDischarge ?? {}
      : this.refillPortOfLoading();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemPortOfDischargeChanged(result: any) {

    const selectedPortOfDischarge: CompanySiteSelection = result?.item;
    this.setPortOfDischarge(selectedPortOfDischarge ?? {});
    this.portOfDischargeId = selectedPortOfDischarge && selectedPortOfDischarge?.siteId ? selectedPortOfDischarge?.siteId : undefined;

  }


  // container weight typeahead
  typeaheadSetUom: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.uomTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.uomTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.uomService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.uomTypeaheadSearching = false),
  )

  focusoutUom() {
    this.refillUom();
  }

  refillUom() {

    let uom = this.uom ?? {};
    this.uom = {};
    setTimeout(() => {
      this.uom = uom;
    });
  }

  buttonSelectUomClicked() {
    const modalRef = this.modalService.open(UomModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.uomId ? [this.uomId] : [];

      const selectedUom: UomSelection = result?.uom;


      if (selectedUom && selectedUom.uomId) {
        this.setUom(selectedUom);
        this.uomId = selectedUom.uomId;
        this.updateContainerUOM();

      }

    }, () => {
    });
  }

  resetUomSelection() {

    this.uomId = null;
    this.uom = {};
    this.selectItemUomChanged(null);
    this.updateContainerUOM()
  }

  setUom(uom: UomSelection) {

    uom && this.uom.uomId != uom.uomId
      ? this.uom = uom ?? {}
      : this.refillUom();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemUomChanged(result: any) {

    const selectedUom: UomSelection = result?.item;
    this.setUom(selectedUom ?? {});
    this.uomId = selectedUom && selectedUom.uomId ? selectedUom.uomId : undefined;
  }

  // shipment service typeahead
  typeaheadSetCargoService: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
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

      if (shippingService && shippingService.shippingServiceMethods) {
        this.includeShipmentMethodIds = [shippingService.shippingServiceId];
      }

      this.updateShipmentMethod();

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

      const selectedShipmentService: ShippingServiceSelection = result?.shippingServices;

      if (selectedShipmentService && selectedShipmentService.shippingServiceId) {
        this.includeShipmentMethodIds = [selectedShipmentService.shippingServiceId];
      }

      if (selectedShipmentService && selectedShipmentService.shippingServiceId) {
        this.setCargoService(selectedShipmentService);
        this.shippingServiceId = selectedShipmentService.shippingServiceId;
        this.updateShipmentMethod();
      }


    }, () => {
    });
  }

  resetCargoServiceSelection() {

    this.shippingServiceId = null;
    this.shippingService = {};
    this.updateShipmentMethod();
    this.selectItemCargoServiceChanged(null);
  }

  setCargoService(shippingService: ShippingServiceSelection) {

    shippingService && this.shippingService.shippingServiceId != shippingService.shippingServiceId
      ? this.shippingService = shippingService ?? {}
      : this.refillCargoService();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemCargoServiceChanged(result: any) {

    const selectedShipmentService: ShippingServiceSelection = result?.item;
    this.setCargoService(selectedShipmentService ?? {});
    this.shippingServiceId = selectedShipmentService && selectedShipmentService.shippingServiceId ? selectedShipmentService.shippingServiceId : undefined;
  }

  // shipping term typeahead
  typeaheadSetShippingTermStatus: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.shippingTermTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.shippingTermTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.shippingTermStatusService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.shippingTermTypeaheadSearching = false),
  )

  focusoutShippingTermStatus() {
    this.refillShippingTermStatus();
  }

  refillShippingTermStatus() {

    let shippingTerm = this.shippingTerm ?? {};
    this.shippingTerm = {};
    setTimeout(() => {
      this.shippingTerm = shippingTerm;
    });
  }

  buttonSelectShippingTermStatusClicked() {
    const modalRef = this.modalService.open(ShippingTermStatusModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.shippingTermId ? [this.shippingTermId] : [];


      const selectedShippingTerm: ShippingTermSelection = result?.shippingTerms;


      if (selectedShippingTerm && selectedShippingTerm.shippingTermStatusId) {
        this.setShippingTermStatus(selectedShippingTerm);
        this.shippingTermId = selectedShippingTerm.shippingTermStatusId;
      }


    }, () => {
    });
  }

  resetShippingTermStatusSelection() {

    this.shippingTermId = null;
    this.shippingTerm = {};
    this.selectItemShippingTermStatusChanged(null);
  }

  setShippingTermStatus(shippingTerm: ShippingTermSelection) {

    shippingTerm && this.shippingTerm.shippingTermStatusId != shippingTerm.shippingTermStatusId
      ? this.shippingTerm = shippingTerm ?? {}
      : this.refillShippingTermStatus();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemShippingTermStatusChanged(result: any) {


    const selectedShippingTerm: ShippingTermSelection = result?.item;
    this.setShippingTermStatus(selectedShippingTerm ?? {});
    this.shippingTermId = selectedShippingTerm && selectedShippingTerm.shippingTermStatusId ? selectedShippingTerm.shippingTermStatusId : undefined;
  }

  // inco term typeahead
  typeaheadSetInCoTerm: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.inCoTermTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.inCoTermTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.incoTermService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.inCoTermTypeaheadSearching = false),
  )

  focusoutInCoTerm() {
    this.refillInCoTerm();
  }

  refillInCoTerm() {

    let inCoTerm = this.inCoTerm ?? {};
    this.inCoTerm = {};
    setTimeout(() => {
      this.inCoTerm = inCoTerm;
    });
  }

  buttonSelectInCoTermClicked() {
    const modalRef = this.modalService.open(IncoTermModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.inCoTermId ? [this.inCoTermId] : [];

      const selectedInCoTerm: IncoTermSelection = result?.incoTerms;

      if (selectedInCoTerm && selectedInCoTerm.incotermId) {
        this.setInCoTerm(selectedInCoTerm);
        this.inCoTermId = selectedInCoTerm.incotermId;
      }


    }, () => {
    });
  }

  resetInCoTermSelection() {

    this.inCoTermId = null;
    this.inCoTerm = {};
    this.selectItemInCoTermChanged(null);
  }

  setInCoTerm(inCoTerm: IncoTermSelection) {

    inCoTerm && this.inCoTerm.incotermId != inCoTerm.incotermId
      ? this.inCoTerm = inCoTerm ?? {}
      : this.refillInCoTerm();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemInCoTermChanged(result: any) {
    const selectedInCoTerm: IncoTermSelection = result?.item;
    this.setInCoTerm(selectedInCoTerm ?? {});
    this.inCoTermId = selectedInCoTerm && selectedInCoTerm.incotermId ? selectedInCoTerm.incotermId : undefined;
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


  // place of receipt location typeahead
  buttonSelectPlaceOfReceiptLocationClicked() {
    const modalRef = this.modalService.open(LocationSelectModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl',
    });

    modalRef.result.then((result) => {
      if (result?.location) {

        modalRef.componentInstance.multipleSelected = false;

        const selectedPlaceOfReceiptLocation: LocationTypeaheadSelection = result?.location;

        if (selectedPlaceOfReceiptLocation && selectedPlaceOfReceiptLocation.country.countryId) {
          this.setPlaceOfReceiptLocation(selectedPlaceOfReceiptLocation);
        }

      }
    }, () => {
    });
  }

  typeaheadSetPlaceOfReceiptLocation: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.placeOfReceiptLocationTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.placeOfReceiptLocationTypeaheadSearching = false;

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
    tap(() => this.placeOfReceiptLocationTypeaheadSearching = false),
  )

  focusoutPlaceOfReceiptLocation() {
    this.refillPlaceOfReceiptLocation();
  }

  refillPlaceOfReceiptLocation() {

    let placeOfReceiptLocationData = this.placeOfReceiptLocationData ?? {};
    this.placeOfReceiptLocationData = {};
    setTimeout(() => {
      this.placeOfReceiptLocationData = placeOfReceiptLocationData;
    });
  }

  resetPlaceOfReceiptLocationSelection() {

    this.placeOfReceiptCountryId = null;
    this.placeOfReceiptLocationData = {};
    this.selectItemPlaceOfReceiptLocationChanged(null);
  }

  setPlaceOfReceiptLocation(placeOfReceiptLocationData: LocationTypeaheadSelection) {

    placeOfReceiptLocationData && this.placeOfReceiptLocationData?.country?.countryId != placeOfReceiptLocationData?.country?.countryId
      ? this.placeOfReceiptLocationData = placeOfReceiptLocationData ?? {}
      : this.refillPlaceOfReceiptLocation();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemPlaceOfReceiptLocationChanged(result: any) {


    const selectedPlaceOfReceiptLocationData: LocationTypeaheadSelection = result?.item;
    this.setPlaceOfReceiptLocation(selectedPlaceOfReceiptLocationData ?? {});
    this.placeOfReceiptCountryId = selectedPlaceOfReceiptLocationData && selectedPlaceOfReceiptLocationData?.country?.countryId ? selectedPlaceOfReceiptLocationData?.country?.countryId : undefined;
  }


  getPlaceOfReceiptLocation(): string | null {
    if (this.placeOfReceiptLocationData?.locationTitle) {
      return this.placeOfReceiptLocationData.locationTitle.toUpperCase();
    }

    const locationParts = [
      this.placeOfReceiptLocationData?.village?.villageTitle,
      this.placeOfReceiptLocationData?.commune?.communeTitle,
      this.placeOfReceiptLocationData?.district?.districtTitle,
      this.placeOfReceiptLocationData?.province?.provinceTitle,
      this.placeOfReceiptLocationData?.country?.countryTitle
    ].filter(part => !!part);

    return locationParts.length ? locationParts.join(', ').toUpperCase() : null;
  }

  // place of delivery location typeahead
  buttonSelectPlaceOfDeliveryLocationClicked() {
    const modalRef = this.modalService.open(LocationSelectModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl',
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      const selectedPlaceOfDeliveryLocation: LocationTypeaheadSelection = result?.location;


      if (selectedPlaceOfDeliveryLocation && selectedPlaceOfDeliveryLocation.country.countryId) {
        this.setPlaceOfDeliveryLocation(selectedPlaceOfDeliveryLocation);
        this.updateRouteDestination();

      }


    }, () => {
    });
  }

  typeaheadSetPlaceOfDeliveryLocation: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.placeOfDeliveryLocationTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.placeOfDeliveryLocationTypeaheadSearching = false;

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
    tap(() => this.placeOfDeliveryLocationTypeaheadSearching = false),
  )

  focusoutPlaceOfDeliveryLocation() {
    this.refillPlaceOfDeliveryLocation();
  }

  refillPlaceOfDeliveryLocation() {

    let placeOfDeliveryLocationData = this.placeOfDeliveryLocationData ?? {};
    this.placeOfDeliveryLocationData = {};
    setTimeout(() => {
      this.placeOfDeliveryLocationData = placeOfDeliveryLocationData;

    }, 10);
  }

  resetPlaceOfDeliveryLocationSelection() {

    this.placeOfDeliveryCountryId = null;
    this.placeOfDeliveryLocationData = {};
    this.selectItemPlaceOfDeliveryLocationChanged(null);
  }

  setPlaceOfDeliveryLocation(placeOfDeliveryLocationData: LocationTypeaheadSelection) {


    placeOfDeliveryLocationData && this.placeOfDeliveryLocationData?.country?.countryId != placeOfDeliveryLocationData?.country?.countryId
      ? this.placeOfDeliveryLocationData = placeOfDeliveryLocationData ?? {}
      : this.refillPlaceOfDeliveryLocation();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemPlaceOfDeliveryLocationChanged(result: any) {


    const selectedPlaceOfDeliveryLocationData: LocationTypeaheadSelection = result?.item;
    this.setPlaceOfDeliveryLocation(selectedPlaceOfDeliveryLocationData ?? {});
    this.placeOfDeliveryCountryId = selectedPlaceOfDeliveryLocationData && selectedPlaceOfDeliveryLocationData?.country?.countryId ? selectedPlaceOfDeliveryLocationData?.country?.countryId : undefined;
  }


  getPlaceOfDeliveryLocation(): string | null {

    if (this.placeOfDeliveryLocationData?.locationTitle) {
      return this.placeOfDeliveryLocationData.locationTitle.toUpperCase();
    }else {
      const locationParts = [
        this.placeOfDeliveryLocationData?.village?.villageTitle,
        this.placeOfDeliveryLocationData?.commune?.communeTitle,
        this.placeOfDeliveryLocationData?.district?.districtTitle,
        this.placeOfDeliveryLocationData?.province?.provinceTitle,
        this.placeOfDeliveryLocationData?.country?.countryTitle
      ].filter(part => !!part);

      return locationParts.length ? locationParts.join(', ').toUpperCase() : null;
    }

  }

  // logistic service
typeaheadSetLogisticService: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.logisticServiceTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.logisticServiceTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.logisticSvc.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.logisticServiceTypeaheadSearching = false),
  )

  focusoutLogisticService() {
    this.refillLogisticService();
  }

  refillLogisticService() {

    let logisticsService = this.logisticsService ?? {};
    this.logisticsService = {};
    setTimeout(() => {
      this.logisticsService = logisticsService;
    });
  }

  buttonSelectLogisticServiceClicked() {
    const modalRef = this.modalService.open(LogisticServiceModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.logisticServiceId ? [this.logisticServiceId] : [];

      const selectedLogisticService: LogisticServiceSelection = result?.logisticServices;

      if (selectedLogisticService && selectedLogisticService.logisticServiceId) {
        this.setLogisticService(selectedLogisticService);
        this.logisticServiceId = selectedLogisticService.logisticServiceId;
      }


    }, () => {
    });
  }

  resetLogisticServiceSelection() {

    this.logisticServiceId = null;
    this.logisticsService = {};
    this.selectItemLogisticServiceChanged(null);
  }

  setLogisticService(logisticsService: LogisticServiceSelection) {

    logisticsService && this.logisticsService.logisticServiceId != logisticsService.logisticServiceId
      ? this.logisticsService = logisticsService ?? {}
      : this.refillLogisticService();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemLogisticServiceChanged(result: any) {
    const selectedLogisticService: LogisticServiceSelection = result?.item;
    this.setLogisticService(selectedLogisticService ?? {});
    this.logisticServiceId = selectedLogisticService && selectedLogisticService.logisticServiceId ? selectedLogisticService.logisticServiceId : undefined;
  }


  //tab menu index
  navItemIndexChanged(event: any) {
    const tabId = event.nextId;

    // Find the tab configuration
    const tabConfig = this.TAB_CONFIG.find(tab => tab.id === tabId);

    if (!tabConfig) {
      console.warn(`⚠ Unknown tab index: ${tabId}`);
      return;
    }

    // Get array index (tabId - 1 since array is 0-indexed but tabs are 1-indexed)
    const tabIndex = tabId - 1;

    // Only log and activate if this tab is currently inactive (false → true transition)
    if (!this.tabStates[tabIndex]) {
      this.tabStates[tabIndex] = true;

      if(tabConfig.name === 'ROUTE') {

        const data = getRoutesByShipmentId(this.shipmentId);

        this.rowRouteData = data?.map(route => ({
          shipmentRouteId: route?.shipmentRouteId ?? null,
          mblNumber: route.mblNumber ?? null,
          hblNumber: route.hblNumber ?? null,
          agentId: route.agent?.agentId ?? null,
          agent: route.agent?.agentName ?? null,
          carrierName: route?.carrierName ?? null,
          vesselName: route?.vesselName ?? null,
          voyageNumber: route?.voyageNumber ?? null,
          shipmentMethod: route?.shippingMethod?.shippingMethodTitle ?? null,
          shipmentMethodId: route?.shippingMethod?.shippingMethodId ?? null,
          eta: route?.etaAt ?? null,
          etd: route?.etdAt ?? null,
          createdAt: route?.etdAt ?? null,
          updatedAt: route?.etaAt ?? null,

          origin: [
            route?.originVillage?.villageTitle,
            route?.originCommune?.communeTitle,
            route?.originDistrict?.districtTitle,
            route?.originProvince?.provinceTitle,
            route?.originCountry?.countryTitle
          ].filter(Boolean).join(', ') || null,

          originCountryId: route?.originCountry?.countryId ?? null,
          originProvinceId: route?.originProvince?.provinceId ?? null,
          originDistrictId: route?.originDistrict?.districtId ?? null,
          originCommuneId: route?.originCommune?.communeId ?? null,
          originVillageId: route?.originVillage?.villageId ?? null,

          destination: [
            route?.destinationVillage?.villageTitle,
            route?.destinationCommune?.communeTitle,
            route?.destinationDistrict?.districtTitle,
            route?.destinationProvince?.provinceTitle,
            route?.destinationCountry?.countryTitle
          ].filter(Boolean).join(', ') || null,

          destinationCountryId: route?.destinationCountry?.countryId ?? null,
          destinationProvinceId: route?.destinationProvince?.provinceId ?? null,
          destinationDistrictId: route?.destinationDistrict?.districtId ?? null,
          destinationCommuneId: route?.destinationCommune?.communeId ?? null,
          destinationVillageId: route?.destinationVillage?.villageId ?? null,
          referenceId: this.generateReferenceId(),
        }));
      }
      else if(tabConfig.name === 'CHECKPOINT') {
        const data =  getCheckpointsByShipmentId(this.shipmentId)
        this.rowShipmentCheckPointsData = data.map(item => ({...item, allowedEdit: true}));
      } else if(tabConfig.name === 'STATEMENT') {
        const data = getStatementsByShipmentId(this.shipmentId);

        this.rowStatementData = data.map(item => ({
          ...item,
          allowedEdit: true,
          amount: item.amount,
          quantity: item.quantity,
          totalAmount: item.totalAmount,
          grandTotalAmount: item.grandTotalAmount
        }));

      } else if(tabConfig.name === 'ADVANCE') {

        const data = getCashAdvanceVouchersByShipmentId(this.shipmentId);

        this.rowAdvanceData = data.map(item => ({...item.cash_advance, allowedEdit: true}));

      } else if(tabConfig.name === 'RECEIVE_PAYMENT') {
        const data = getPaymentsByShipmentId(this.shipmentId);
        this.rowReceivePaymentData = data.map(item => ({...item, allowedEdit: true}));
      }

    }
    // If already active (true), do nothing - keep the state as is
  }

  loadDetail(shipmentId: string, status: number = 0) {

    if (shipmentId) {

      this.spinner.show();

      // Original API call - commented out for using mock data
      this.cargoService.loadDetail({shipmentId}).subscribe({
        next: (res: any) => {
          if (res.success ?? false) {
            this.shipmentData = res.payload;
            this.passData(this.shipmentData);
            // this.loadShipmentCheckPointData()
            // this.loadCargoStatementData(this.shipmentId)
            if (status === 1 && this.trackingNumber) {
              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-SHIPMENT', this.tabMenuService.shipment(this.shipmentId, this.trackingNumber ?? this.trackingNumber, this.shipmentData));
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

  loadshipmentBillData(shipmentId: string, status: number = 0, shipmentRouteIds?: string[]) {

    if (shipmentId) {

      this.spinner.show();

      this.cargoService.loadCargoBill({shipmentId, shipmentRouteIds}).subscribe({

        next: (res: any) => {

          if (res.success && res?.payload?.data?.length > 0) {

            this.shipmentBillData = res.payload.data;

            Promise.all([
              document.fonts.load('1em Moul'),
              document.fonts.load('1em Battambang')
            ]).then(() => {
              if (document.fonts.check('1em Moul') && document.fonts.check('1em Battambang')) {
                setTimeout(() => {
                  this.printAreaStatus = status as 0 | 1 | 2 | 3 | 4 | 5;
                  setTimeout(() => {
                    document.fonts.ready.then(() => {
                      window.print();
                    });
                  }, 100)
                }, 100)
              } else {
                console.log('Moul or Battambang font failed to load');
              }
            })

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

  // loadShipmentCheckPointData(pageNum: number = 1, pageSize?: number) {
  //
  //   this.spinner.show();
  //
  //   this.rowShipmentCheckPointsData = [];
  //
  //   this.shipmentCheckpointService.loadData(this.paramsShipmentCheckPoint(), pageNum, pageSize).subscribe({
  //
  //     next: (res: any) => {
  //
  //       const data = res && res.data ? res.data : [];
  //
  //       this.rowShipmentCheckPointsData = data.map(item => ({...item, allowedEdit: true}));
  //
  //       this.spinner.hide();
  //     },
  //     error: (err: ResponseError) => {
  //
  //       this.spinner.hide();
  //
  //       this.toastr.error(err.message, "Listing");
  //     }
  //   });
  // }
  //
  // loadCargoStatementData(shipmentId:string) {
  //
  //   this.spinner.show();
  //
  //   this.rowStatementData = [];
  //
  //   this.cargoService.loadStatementAmount({shipmentId:shipmentId}).subscribe({
  //
  //     next: (res: any) => {
  //
  //       const data = res && res.payload ? res.payload?.data : [];
  //
  //       this.rowStatementData = data.map(item => ({
  //         ...item,
  //         allowedEdit: true,
  //         amount: parseFloat(item.amount),
  //         quantity: parseFloat(item.quantity),
  //         totalAmount: parseFloat(item.totalAmount),
  //         grandTotalAmount: parseFloat(item.grandTotalAmount)
  //       }));
  //
  //       this.spinner.hide();
  //       this.getGrandTotalAmountInStatementAmount()
  //     },
  //     error: (err: ResponseError) => {
  //
  //       this.spinner.hide();
  //
  //       this.toastr.error(err.message, "Listing");
  //     }
  //   });
  // }

  previewData(res: any) {
    

    this.shippingService = res?.shippingService ?? {};

    this.includeShipmentMethodIds = res?.shippingService?.shippingServiceId ? [res.shippingService.shippingServiceId] : [];

    this.companyCurrency = res?.currency ?? {};

    this.shipperLocationData = {
      village: res?.originVillage ?? {},
      commune: res?.originCommune ?? {},
      district: res?.originDistrict ?? {},
      province: res?.originProvince ?? {},
      country: res?.originCountry ?? {}
    }


    this.consigneeLocationData = {
      village: res?.destinationVillage ?? {},
      commune: res?.destinationCommune ?? {},
      district: res?.destinationDistrict ?? {},
      province: res?.destinationProvince ?? {},
      country: res?.destinationCountry ?? {}
    };

  }

  passData(res: any) {

    this.shipmentId = res.shipmentId;
    this.customer = res?.customer ?? {};
    this.inCoTerm = res?.incoterm ?? {};
    this.agent = res?.agent ?? {};
    this.shippingService = res?.shippingService ?? {};

    this.includeShipmentMethodIds = res?.shippingService?.shippingServiceId ? [res.shippingService.shippingServiceId] : [];

    this.shippingTerm = res?.shippingTermStatus ?? {};
    this.mblNumber = res?.mblNumber ?? null;
    this.hblNumber = res?.hblNumber ?? null;
    this.jobNumber = res?.jobNumber ?? null;
    this.blCode = res?.blCode ?? null;
    this.trackingNumber = res?.shipmentTrackingNumber ?? null;
    this.shipperDescription = res?.shipper ?? null;
    this.consigneeDescription = res?.consignee ?? null;
    this.notifyDescription = res?.notifyParty ?? null;
    this.preCarriageBy = res?.preCarriageBy ?? null;
    this.shippingMark = res?.shippingMark ?? null;
    this.shipmentRemark = res?.shipmentRemark ?? null;
    this.shippingDescription = res?.description ?? null;
    this.issuedBillStatus = res?.issuedBillStatus ?? null;
    this.authorizationStatus = res?.authorizationStatus ?? null;
    this.shipmentChargeable = res?.chargeableOption ?? {};
    this.paymentMethod = res?.companyPaymentMethod ?? {};
    this.companyCurrency = res?.freightCurrency ?? {};
    this.freightCurrencyId = res?.freightCurrency?.currencyId ?? null;
    this.uom = res?.uom ?? {};

    this.portOfLoadingId = res?.loadingSite?.siteId ?? null;
    this.portOfLoading = res?.loadingSite ?? null;
    this.portOfDischarge = res?.dischargeSite ?? null;
    this.portOfDischargeId = res?.dischargeSite?.siteId ?? null;

    this.shipperLocationData = {
      village: res?.shipperVillage ?? {},
      commune: res?.shipperCommune ?? {},
      district: res?.shipperDistrict ?? {},
      province: res?.shipperProvince ?? {},
      country: res?.shipperCountry ?? {}
    }


    this.consigneeLocationData = {
      village: res?.consigneeVillage ?? {},
      commune: res?.consigneeCommune ?? {},
      district: res?.consigneeDistrict ?? {},
      province: res?.consigneeProvince ?? {},
      country: res?.consigneeCountry ?? {}
    };


    this.placeOfReceiptLocationData = {
      village: res?.placeOfReceiptVillage ?? {},
      commune: res?.placeOfReceiptCommune ?? {},
      district: res?.placeOfReceiptDistrict ?? {},
      province: res?.placeOfReceiptProvince ?? {},
      country: res?.placeOfReceiptCountry ?? {}
    }


    this.placeOfDeliveryLocationData = {
      village: res?.placeOfDeliverVillage ?? {},
      commune: res?.placeOfDeliverCommune ?? {},
      district: res?.placeOfDeliverDistrict ?? {},
      province: res?.placeOfDeliverProvince ?? {},
      country: res?.placeOfDeliverCountry ?? {}
    }

    this.rowData = res?.shipmentContainers?.map(container => ({
      shipmentContainerId: container?.shipmentContainerId ?? null,
      containerNumber: container?.containerNumber ?? null,
      containerSize: container.containerSize?.containerSizeTitle ?? null,
      containerSizeId: container.containerSize?.containerSize ?? null,
      sealNumber: container?.containerSealNumber ?? null,
      totalPackage: container?.totalPackageAmount ?? null,
      totalPieceAmount: container?.totalPieceAmount ?? null,
      uom: this.uom ?? null,
      uomId: container?.uom?.uomId ?? null,
      totalWeight: container?.totalWeight ?? null,
      totalCBM: container?.totalCbm ?? null,
      shipmentItems: container.shipmentItems?.map(shipment => ({
        shipmentItemId: shipment?.shipmentItemId ?? null,
        commodityId: shipment?.commodity?.commodityId ?? null,
        commodity: shipment?.commodity?.commodityTitle ?? null,
        commodityRemark: shipment?.commodityRemark ?? null,
        hsCode: shipment?.hsCode ?? null,
        packageAmount: shipment?.packageAmount ?? null,
        pcs: shipment?.pieceAmount ?? null,
        weight: shipment?.weightValue ?? null,
        cbm: shipment?.cbmValue ?? null,
        dimensionLength : shipment?.dimensionLength ?? null,
        dimensionWidth : shipment?.dimensionWidth ?? null,
        dimensionHeight : shipment?.dimensionHeight ?? null,
        uom: this.uom ?? null,
        referenceId: this.generateReferenceId(),
      })),
      referenceId: this.generateReferenceId(),
    }));



    this.activeAt = this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;

    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;


    this.saved = false;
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

      if (result === 1){
        this.loadshipmentBillData(this?.shipmentId ?? null, 1,this?.selectedRoute ?? [])
      }
      else if(result === 2) {
        this.loadshipmentBillData(this?.shipmentId ?? null, 2,this?.selectedRoute ?? [])
      } else if (result === 3) {
        this.loadshipmentBillData(this?.shipmentId ?? null, 3, this?.selectedRoute ?? [])
      } else if (result === 4) {
        this.loadshipmentBillData(this?.shipmentId ?? null, 4, this?.selectedRoute ?? [])
      } else if (result === 5) {
        this.loadshipmentBillData(this?.shipmentId ?? null, 5, this?.selectedRoute ?? [])
      }
    });
  }


  // create new cargo booking
  newAction(event: any) {
    if (!this.permission.canPerformAction(["NEWSHP"])) return;

    const tabId = 'NEW-SHIPMENT';
    try {
      let exists = false;

      if (this.tabMenuService) {
        if (typeof this.tabMenuService.getSideBarTabs === 'function') {
          const tabs = this.tabMenuService.getSideBarTabs();
          exists = Array.isArray(tabs) && tabs.some((t: any) => t?.id === tabId || t?.code === tabId);
        }
      }

      if (exists) {
        const modalRef = this.modalService.open(NewShipmentModalComponent, {
          size: 'lg',
          backdrop: 'static'
        });

        modalRef.componentInstance.allowedEdit = this.allowedEdit;

        modalRef?.result?.then((result) => {
          console.log('result', result);

        this.cargoService.storeData({
          shipmentId: result?.shipmentId ?? null,
          customerId: result?.customer?.customerId ?? null,
          masterQuoteId: result?.quotation?.masterQuoteId ?? null,
          logisticServiceId: result?.logisticService?.logisticServiceId ?? null,
          shippingServiceId: result?.shippingService?.shippingServiceId ?? null,
          shipmentContainers: this.getContainerData() ?? null,
          deletedShipmentContainerIds: this?.deletedShipmentContainerIds ?? [],
          shipmentRoutes: this.getRouteData() ?? null,
          deletedShipmentRouteIds: this?.deletedShipmentRouteIds ?? [],
        }).subscribe(
        {
          next: (res: any) => {
            this.saveSubmitted = false;

            if (res.success ?? false) {
              this.toastr.success(res.message, 'Operation');
              this.allowedEdit = false;
              this.notAllowEdit = false;
              this.saved = true;
              this.deletedShipmentRouteIds = [];
              this.deletedShipmentContainerIds = [];

              console.log('res.payload.shipmentId', res.payload.shipmentId);

              this.loadDetail(res.payload.shipmentId ?? null, this.operationStatus);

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

          // this.shipmentId = result?.shipmentId ?? null;
          // this.jobNumber = result?.jobNumber ?? null;
          // this.trackingNumber = result?.trackingNumber ?? null;
          // this.customer = result?.customer ?? {};
          // this.customerId = result?.customer?.customerId ?? null;
          // this.quotation = result?.quotation ?? null;
          // this.masterQuoteId = result?.quotation?.masterQuoteId ?? null;

          // const response = getQuotationById(result?.quotation?.masterQuoteId);

          // this.previewData(response.payload);

        });
      }

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipment());
    } catch {
      try {
        this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipment());
      } catch {
        console.log('already create tab');
      }
    }
  }

  // save the operation
  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVSHP"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLSHP"])) return;

    this.showValidation = false;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;
      // this.updateCustomerAddressesGrid();
    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.shipmentData);
    }




  }


  // agentTypeaheadFn = (term: string) => {
  //   console.log('agentTypeaheadFn called with:', term);
  //   return term.trim().length > 0
  //     ? this.agentService.loadModalDataTypeahead({search: term.trim()}, 1, 5)
  //     : of([]);
  // };

  onGridShipmentCheckPointReady(params: OneGridReadyEvent<any>): void {

    this.gridShipmentCheckPointApi = params.api;

    // setTimeout(() => this.loadShipmentCheckPointData(1));

  }

  onGridStatementReady(params: OneGridReadyEvent<any>): void {
    this.gridStatementApi = params.api;

  }

  updatedRouteGridRenderer() {

    if (!this.routeGridApi) return;

    this.routeGridApi.setRowData(this.rowRouteData);


  }

  getRouteData() {
    return this.rowRouteData.map((route: any) => ({

      shipmentRouteId: route?.shipmentRouteId ?? null,
      mblNumber: route?.mblNumber ?? null,
      hblNumber: route?.hblNumber ?? null,
      agentId: route?.agentId ?? null,
      originCountryId: route?.originCountryId ?? null,
      originProvinceId: route?.originProvinceId ?? null,
      originDistrictId: route?.originDistrictId ?? null,
      originCommuneId: route?.originCommuneId ?? null,
      originVillageId: route?.originVillageId ?? null,


      destinationCountryId: route?.destinationCountryId ?? null,
      destinationProvinceId: route?.destinationProvinceId ?? null,
      destinationDistrictId: route?.destinationDistrictId ?? null,
      destinationCommuneId: route?.destinationCommuneId ?? null,
      destinationVillageId: route?.destinationVillageId ?? null,

      carrierName: route?.carrierName ?? null,
      vesselName: route?.vesselName ?? null,
      voyageNumber: route?.voyageNumber ?? null,
      shippingMethodId: route?.shipmentMethodId ?? null,
      etdAt: this.datePipe.transform(route.etd, 'yyyy-MM-dd HH:mm:ss') ?? null,
      etaAt: this.datePipe.transform(route.eta, 'yyyy-MM-dd HH:mm:ss') ?? null,
    }))
  }

  getContainerData() {

    return this.rowData.map((container: any) => ({
      shipmentContainerId: container?.shipmentContainerId ?? null,
      containerNumber: container.containerNumber,
      containerSizeId: container.containerSizeId,
      containerSealNumber: container.sealNumber,
      // deletedShipmentContainerIds: this?.deletedShipmentContainerIds ?? [],
      shipmentItems: container?.shipmentItems
        ? container.shipmentItems.map((shipment: any) => ({
          shipmentItemId: shipment.shipmentItemId,
          commodityId: shipment.commodityId,
          commodityRemark: shipment.commodityRemark,
          hsCode: shipment.hsCode,
          packageAmount: parseInt(shipment.packageAmount, 10),
          pieceAmount: parseInt(shipment.pcs, 10),
          dimensionLength : parseFloat(shipment.dimensionLength),
          dimensionWidth : parseFloat(shipment.dimensionWidth),
          dimensionHeight : parseFloat(shipment.dimensionHeight),
          weightValue: parseFloat(shipment.weight),
          cbmValue: parseFloat(shipment.cbm),
        }))
        : null

    }))
  }

  paramsShipmentCheckPoint() {
    return {

      shipmentIds: [
        this.shipmentId ?? null
      ],
      requestFields: [
        "checkPoint",
        "branch",
        "site",
        "location",
        "destinationSite",
        "destinationLocation",
        "checkPointAt",
        "checkPointBy",
        "remarkDescription",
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
          status: 'asc'
        }
      ]
    };
  }

  paramsCargoStatement(){
    return {

      shipmentIds: [
        this.shipmentId ?? null
      ],
      showAllRecordStatus: 1,
      requestFields: [
        "currency",
        "companyPaymentMethod",
        "invoiceStatementType",
        "createdInfo",
      ],
      sorting: [
        {
          field: 'createdAt',
          status: 'asc'
        }
      ]
    };
  }



  params() {
    return {
      shipmentId: this.shipmentId ?? null,
      mblNumber: this?.mblNumber ?? null,
      hblNumber: this?.hblNumber ?? null,
      jobNumber: this?.jobNumber ?? null,
      blCode : this?.blCode ?? null,
      invoicePackingNumber: this?.invoicePackingNumber ?? null,
      customerId: this?.customer?.customerId ?? null,
      agentId: this?.agent?.agentId ?? null,
      shippingServiceId: this?.shippingService?.shippingServiceId ?? null,
      shippingTermStatusId: this?.shippingTerm.shippingTermStatusId ?? null,
      incotermId: this?.inCoTerm?.incotermId ?? null,
      shipper: this?.shipperDescription ?? null,

      shipperCountryId: this?.shipperLocationData?.country?.countryId ?? null,
      shipperProvinceId: this?.shipperLocationData?.province?.provinceId ?? null,
      shipperDistrictId: this?.shipperLocationData?.district?.districtId ?? null,
      shipperCommuneId: this?.shipperLocationData?.commune?.communeId ?? null,
      shipperVillageId: this?.shipperLocationData?.village?.villageId ?? null,

      consignee: this?.consigneeDescription ?? null,
      consigneeCountryId: this?.consigneeLocationData?.country?.countryId ?? null,
      consigneeProvinceId: this?.consigneeLocationData?.province?.provinceId ?? null,
      consigneeDistrictId: this?.consigneeLocationData?.district?.districtId ?? null,
      consigneeCommuneId: this?.consigneeLocationData?.commune?.communeId ?? null,
      consigneeVillageId: this?.consigneeLocationData?.village?.villageId ?? null,

      notifyParty: this?.notifyDescription ?? null,

      placeOfReceiptCountryId: this?.placeOfReceiptLocationData?.country?.countryId ?? null,
      placeOfReceiptProvinceId: this?.placeOfReceiptLocationData?.province?.provinceId ?? null,
      placeOfReceiptDistrictId: this?.placeOfReceiptLocationData?.district?.districtId ?? null,
      placeOfReceiptCommuneId: this?.placeOfReceiptLocationData?.commune?.communeId ?? null,
      placeOfReceiptVillageId: this?.placeOfReceiptLocationData?.village?.villageId ?? null,

      placeOfDeliveryCountryId: this?.placeOfDeliveryLocationData?.country?.countryId ?? null,
      placeOfDeliveryProvinceId: this?.placeOfDeliveryLocationData?.province?.provinceId ?? null,
      placeOfDeliveryDistrictId: this?.placeOfDeliveryLocationData?.district?.districtId ?? null,
      placeOfDeliveryCommuneId: this?.placeOfDeliveryLocationData?.commune?.communeId ?? null,
      placeOfDeliveryVillageId: this?.placeOfDeliveryLocationData?.village?.villageId ?? null,

      loadingSiteId: this?.portOfLoadingId ?? null,
      dischargeSiteId: this?.portOfDischargeId ?? null,

      preCarriageBy: this?.preCarriageBy ?? null,

      uomId: this?.uom?.uomId ?? null,

      freightCurrencyId: this?.companyCurrency?.currencyId ?? null,

      companyPaymentMethodId: this?.paymentMethod?.companyPaymentMethodId ?? null,

      // chargeableOptionId: this?.shipmentChargeable?.chargeableOptionId ?? null,

      issuedBillStatus: this?.issuedBillStatus ? 1 : 0,

      shippingMark: this?.shippingMark ?? null,

      shipmentRemark: this?.shipmentRemark ?? null,

      description: this?.shippingDescription ?? null,

      shipmentContainers: this.getContainerData() ?? null,
      deletedShipmentContainerIds: this?.deletedShipmentContainerIds ?? [],
      shipmentRoutes: this.getRouteData() ?? null,
      deletedShipmentRouteIds: this?.deletedShipmentRouteIds ?? [],

      enableStatus: this.enableStatus ? 1 : 0,
      activeAt: this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      expireAt: this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
    }
  }

  onSubmit(): void {
    this.submitted = true;

    // if (this.f.form.invalid) {

    //   this.toastr.error('Field(s) required!');
    //   return;
    // }

    // const sectionValidation = this.routeGridApi.validateAllRows(this.rowRouteData, this.columnRouteDefs);

    // if (sectionValidation?.invalid) {

    //   this.toastr.error('Route Section(s) required!');
    //   return;
    // }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.cargoService.storeData(this.params()).subscribe(
        {
          next: (res: any) => {
            this.saveSubmitted = false;

            if (res.success ?? false) {
              this.toastr.success(res.message, 'Operation');
              this.allowedEdit = false;
              this.notAllowEdit = false;
              this.saved = true;
              this.deletedShipmentRouteIds = [];
              this.deletedShipmentContainerIds = [];

              this.loadDetail(res.payload.shipmentId ?? null, this.operationStatus);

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

  generateReferenceId(): string {

    return `${Math.floor(100000 + Math.random() * 900000)}`;
  }

  updateShipmentCheckPointAction() {

    const shipmentData = this.shipmentData ?? null;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipmentCheckPoint("NEW_CHECKPOINT", shipmentData.shipmentTrackingNumber, {shipmentData}));
  }

  addAdvanceClearanceAction() {

    const shipmentData = this.shipmentData ?? null;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.advanceClearance("NEW_ADVANCE_CLEARANCE", shipmentData.shipmentTrackingNumber, {shipmentData}));
  }

  addShipmentRouteAction() {

    const shipmentData = this.shipmentData ?? null;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipmentRoute("NEW_SHIPPING_ROUTE", shipmentData.shipmentTrackingNumber, {shipmentData}));
  }

  updateStatementAmountAction() {

    const shipmentData = this.shipmentData ?? null;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.statementAmount("NEW_STATEMENT", shipmentData.shipmentTrackingNumber, {shipmentData}));
  }

  refreshShipmentCheckPointAction() {

    getCheckpointsByShipmentId(this.shipmentId);
  }

  refreshCargoStatementAction() {

    // this.loadCargoStatementData(this.shipmentId)
  }



  clearSelectedData() {
    if (this.isCustomerSelected && this.copyToConsignee) {
      // Simulate an event for the checkbox
      const event = {target: {checked: false}} as unknown as Event;
      this.onCheckboxClick('consignee', event);
    } else if (this.isCustomerSelected && this.copyToShipper) {
      const event = {target: {checked: false}} as unknown as Event;
      this.onCheckboxClick('shipper', event);
    }
  }

  onCheckboxClick(target: 'consignee' | 'shipper', event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;

    if (target === 'consignee') {
      this.copyToConsignee = isChecked;
      this.copyToShipper = false;

      if (isChecked) {
        this.consigneeDescription = [
          this.customer?.customerName || '',
          this.customer?.address || '',
          this.customer?.email ? 'Email: ' + this.customer.email : '',
          this.customer?.phoneNumber || this.customer?.faxNumber
            ? 'TEL: ' + (this.customer?.phoneNumber || '') + (this.customer?.faxNumber ? ', FAX: ' + this.customer.faxNumber : '')
            : ''
        ].filter(item => !!item).join('\n');
        this.consigneeLocationData = {
          village: this.customer?.village ?? {},
          commune: this.customer?.commune ?? {},
          district: this.customer?.district ?? {},
          province: this.customer?.province ?? {},
          country: this.customer?.country ?? {}
        };

      } else {
        this.consigneeDescription = '';
        this.consigneeLocationData = {
          village: {},
          commune: {},
          district: {},
          province: {},
          country: {}
        };
      }
    } else if (target === 'shipper') {
      this.copyToShipper = isChecked;
      this.copyToConsignee = false; // Uncheck the other checkbox

      if (isChecked) {
        this.shipperDescription = [
          this.customer?.customerName || '',
          this.customer?.address || '',
          this.customer?.email ? 'Email: ' + this.customer.email : '',
          this.customer?.phoneNumber || this.customer?.faxNumber
            ? 'TEL: ' + (this.customer?.phoneNumber || '') + (this.customer?.faxNumber ? ', FAX: ' + this.customer.faxNumber : '')
            : ''
        ].filter(item => !!item).join('\n');

        this.shipperLocationData = {
          village: this.customer?.village ?? {},
          commune: this.customer?.commune ?? {},
          district: this.customer?.district ?? {},
          province: this.customer?.province ?? {},
          country: this.customer?.country ?? {}
        };

      } else {
        this.shipperDescription = '';
        this.shipperLocationData = {
          village: {},
          commune: {},
          district: {},
          province: {},
          country: {}
        };
      }
    }
  }

  onNotifyPartyCheckboxClick(target: 'consignee' | 'shipper', event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    if (target === 'consignee') {
      this.notifyDescription = isChecked
        ? 'SAME AS CONSIGNEE'
        : '';
      this.copyFromShipper = false;
    } else if (target === 'shipper') {
      this.notifyDescription = isChecked
        ? this.shipperDescription
        : '';
      this.copyFromConsignee = false;
    }
  }

  onIssuedBillChange(event: Event): void {

    if(this.shipmentId && this.issuedBillStatus) return;

    if (
      this?.shippingService?.shippingServiceId === undefined ||
      this?.hblNumber === null ||
      this?.shippingTerm?.shippingTermStatusId === undefined ||
      this?.customer?.customerId === undefined ||
      this?.placeOfDeliveryLocationData?.country?.countryId === undefined ||
      this?.placeOfReceiptLocationData?.country?.countryId === undefined ||
      this?.portOfDischarge?.siteId === undefined ||
      this?.portOfLoading?.siteId === undefined ||
      this?.companyCurrency?.currencyId === undefined ||
      this?.paymentMethod?.paymentMethodTitle === undefined ||
      this?.rowContainerData?.length === 0 ||
      this?.rowRouteData?.length === 0 ||
      this?.consigneeLocationData?.country?.countryId === undefined ||
      this?.shipperLocationData?.country?.countryId === undefined
    ) {
      (event.target as HTMLInputElement).checked = false;
      setTimeout(() => {
        this.issuedBillStatus = false;
        this.showValidation = true;
        this.submitted = true;
        if (!this.validateAllFormControls()) {
          this.toastr.warning("Please check all the information again.", "Warning Issued Bill");
        }
        this.cdr.detectChanges();
      });
      return;
    }

    (event.target as HTMLInputElement).checked = false;
    setTimeout(() => {
      this.issuedBillStatus = false;
      this.cdr.detectChanges();
    });

    const modalRef = this.modalService.open(IssueBillConfirmModalComponent, {
      size: 'lg',
      backdrop: 'static'
    });

    modalRef.componentInstance.shipmentData = this.shipmentData;

    modalRef?.result?.then((result) => {
      if (result?.res?.success) {
        this.loadDetail(result?.res?.payload?.shipmentId ?? null, this.operationStatus);
        setTimeout(() => {
          this.showValidation = false;
          this.issuedBillStatus = true;
          this.allowedEdit = false;
          this.notAllowEdit = false;
          this.saved = true;
          this.cdr.detectChanges();
        });
      }
    });
  }

  onAuthorizationChange(event: Event): void {

    // if(this.shipmentId && this.issuedBillStatus) return;


    (event.target as HTMLInputElement).checked = false;
    setTimeout(() => {
      this.authorizationStatus = false;
      this.cdr.detectChanges();
    });

    const modalRef = this.modalService.open(AuthorizationModalComponent, {
      size: 'lg',
      backdrop: 'static'
    });

    modalRef.componentInstance.shipmentData = this.shipmentData;

    modalRef?.result?.then((result) => {
      if (result?.res?.success) {
        this.loadDetail(result?.res?.payload?.shipmentId ?? null, this.operationStatus);
        setTimeout(() => {
          this.authorizationStatus = true;
          this.allowedEdit = false;
          this.notAllowEdit = false;
          this.saved = true;
          this.cdr.detectChanges();
        });
      }
    });
  }

  agentTypeaheadFn = (term: string) => {
    return term.trim().length > 0
      ? this.agentService.loadModalDataTypeahead({search: term.trim()}, 1, 5)
      : of([]);
  }

  public columnRouteDefs: OneColumnDef[] = [
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 90,
      maxWidth: 90,
      cellRendererParams: { gotoDetailButtonStatus: 1},
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'mblNumber',
      headerName: 'MBL Number',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'MBL Number' }
    },
    {
      field: 'hblNumber',
      headerName: 'HBL Number',
      maxWidth:120,
      minWidth:120,
      editable:true,
      cellRendererParams: { inputType: 'text', placeholder: 'HBL Number' }
    },
    {
      field: 'agent',
      headerName: 'Agent',
      cellRendererComponent: AgentTypeAheadComponent,
      maxWidth:220,
      minWidth:220,
    },
    {
      field: 'origin',
      headerName: 'Origin',
      validationRules: [Validators.required("Origin is required")],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Origin',
        optionButtonStatus:1,

      },
      maxWidth:250,
      minWidth:250,
      valueGetter: (params) => {
        if(!params.data?.origin){
          return 'Origin';
        }else {
          return params.data?.origin;
        }
      }
    },
    {
      field: 'etd',
      headerName: 'ETD',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      validationRules: ValidationRules['datetime'],
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT },
      valueGetter: (params) => { return params?.data?.etd ? this.datePipe.transform(params.data.etd, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'destination',
      headerName: 'Destination',
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Destination',
        optionButtonStatus:1,
      },
      maxWidth:250,
      minWidth:250,
      valueGetter: (params) => {
        if(!params.data?.destination){
          return 'Destination';
        }else {
          return params.data?.destination;
        }
      }
    },
    {
      field: 'eta',
      headerName: 'ETA',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      validationRules: ValidationRules['datetime'],
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT },
      valueGetter: (params) => { return params?.data?.eta ? this.datePipe.transform(params.data.eta, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'carrierName',
      headerName: 'Carrier Name',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'Carrier Name' }
    },
    {
      field: 'vesselName',
      headerName: 'Vessel Name',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'Vessel Name' }
    },
    {
      field: 'voyageNumber',
      headerName: 'Voyage Number',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'Voyage Number' }
    },
    {
      field: 'shipmentMethod',
      headerName: 'Shipping Method',
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Shipping Method',
        optionButtonStatus: 1,
      },
      maxWidth:250,
      minWidth:250,
      valueGetter: (params) => {
        if(!params.data?.shipmentMethod){
          return 'Shipping Method';
        }else {
          return params.data?.shipmentMethod;
        }
      }
    },
  ]

  public columnAdvanceDefs: OneColumnDef[] = [
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 90,
      maxWidth: 90,
      cellRendererParams: { gotoDetailButtonStatus: 1},
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'cav_number',
      headerName: 'Cav Number',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'Cav Number' }
    },
    {
      field: 'advance_title',
      headerName: 'Advance Title',
      maxWidth:120,
      minWidth:120,
      editable:true,
      cellRendererParams: { inputType: 'text', placeholder: 'Advance Title' }
    },
    {
      field: 'amount',
      headerName: 'Amount',
      maxWidth:120,
      minWidth:120,
      editable:true,
      cellRendererParams: { inputType: 'text', placeholder: 'Amount' }
    },
    {
      field: 'customs_clearance_at',
      headerName: 'Customs Clearance At',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      validationRules: ValidationRules['datetime'],
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT },
      valueGetter: (params) => { return params?.data?.customs_clearance_at ? this.datePipe.transform(params.data.customs_clearance_at, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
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
      headerName: 'Created At',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      validationRules: ValidationRules['datetime'],
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT },
      valueGetter: (params) => { return params?.data?.createdAt ? this.datePipe.transform(params.data.createdAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
  ]

  public columnReceivePaymentDefs: OneColumnDef[] = [
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 90,
      maxWidth: 90,
      cellRendererParams: { gotoDetailButtonStatus: 1},
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'receipt_transaction_number',
      headerName: 'Receipt Transaction Number',
      maxWidth: 220,
      minWidth: 220,
      editable: true,
      cellRendererParams: { inputType: 'text', placeholder: 'Receipt Transaction Number' }
    },
    {
      field: 'transaction_ref_number',
      headerName: 'Transaction Ref Number',
      maxWidth: 180,
      minWidth: 180,
      editable: true,
      cellRendererParams: { inputType: 'text', placeholder: 'Transaction Ref Number' }
    },
    {
      field: 'transaction_ref_remark',
      headerName: 'Remark',
      maxWidth: 260,
      minWidth: 260,
      editable: true,
      cellRendererParams: { inputType: 'text', placeholder: 'Remark' }
    },
    {
      field: 'received_actual_amount',
      headerName: 'Received Actual Amount',
      maxWidth: 200,
      minWidth: 200,
      editable: true,
      cellRendererParams: { inputType: 'text', placeholder: 'Received Actual Amount' }
    },
    {
      field: 'received_amount',
      headerName: 'Received Amount',
      maxWidth: 140,
      minWidth: 140,
      editable: true,
      cellRendererParams: { inputType: 'text', placeholder: 'Received Amount' }
    },
    {
      field: 'received_at',
      headerName: 'Received At',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      validationRules: ValidationRules['datetime'],
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT },
      valueGetter: (params) => { return params?.data?.received_at ? this.datePipe.transform(params.data.received_at, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
  ]

  onModalSectionActionChange(event: any): void {


    const fieldData = event.data

    const {field} = event.column

    switch (field) {
      case 'agent':
        const modalRef = this.modalService.open(AgentModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });

        modalRef.result.then((result) => {
          const selectedAgent = result?.companyAgents ?? null;
          if (selectedAgent) {
            event.node.data[event.column.field] = selectedAgent.agentName;
            fieldData['agentId'] = selectedAgent.agentId;

            if(this.routeGridApi){
              this.routeGridApi.updateRowData(this.rowRouteData)
            }
          }
        });
        break;
      case 'origin':
        const originModal = this.modalService.open(LocationSelectModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });

        originModal.result.then((result) => {
          const selectedLocation = result?.location ?? null;
          if (selectedLocation) {
            const locationParts = [
              selectedLocation?.province?.provinceTitle,
              selectedLocation?.country?.countryTitle
            ].filter(Boolean);

            event.node.data[event.column.field] = locationParts.join(', ')?.toUpperCase();

            fieldData['originCountryId'] = selectedLocation?.country?.countryId ?? null;
            fieldData['originProvinceId'] = selectedLocation?.province?.provinceId ?? null;
            fieldData['originDistrictId'] = selectedLocation?.district?.districtId ?? null;
            fieldData['originCommuneId'] = selectedLocation?.commune?.communeId ?? null;
            fieldData['originVillageId'] = selectedLocation?.village?.villageId ?? null;

            if(this.routeGridApi){
              this.routeGridApi.updateRowData(this.rowRouteData)
            }
          }
        });

        break;
      case 'destination':
        const destinationModal = this.modalService.open(LocationSelectModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });

        destinationModal.result.then((result) => {
          const selectedLocation = result?.location ?? null;
          if (selectedLocation) {
            const locationParts = [
              selectedLocation?.province?.provinceTitle,
              selectedLocation?.country?.countryTitle
            ].filter(Boolean);

            event.node.data[event.column.field] = locationParts.join(', ')?.toUpperCase();

            fieldData['destinationCountryId'] = selectedLocation?.country?.countryId ?? null;
            fieldData['destinationProvinceId'] = selectedLocation?.province?.provinceId ?? null;
            fieldData['destinationDistrictId'] = selectedLocation?.district?.districtId ?? null;
            fieldData['destinationCommuneId'] = selectedLocation?.commune?.communeId ?? null;
            fieldData['destinationVillageId'] = selectedLocation?.village?.villageId ?? null;

            if(this.routeGridApi){
              this.routeGridApi.updateRowData(this.rowRouteData)
            }
          }
        });
        break;
      case 'shipmentMethod':
        const shipmentMethodModal = this.modalService.open(ShipmentMethodModalComponent, {
          windowClass: 'modal-holder',
          centered: false,
          backdrop: 'static',
          size: 'xl',
        });

        shipmentMethodModal.componentInstance.includeShipmentMethodIds = this.includeShipmentMethodIds;

        shipmentMethodModal.result.then((result) => {

          const selectedShipmentMethod = result?.shipmentMethods ?? null;
          if (selectedShipmentMethod) {
            event.node.data[event.column.field] = selectedShipmentMethod.shippingMethodTitle;
            fieldData['shipmentMethodId'] = selectedShipmentMethod.shippingMethodId;

            if(this.routeGridApi){
              this.routeGridApi.updateRowData(this.rowRouteData)
            }
          }
        });

        break;
      default:
        console.log('No action for this field');
        break;
    }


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

  getGrandTotalAmountInStatementAmount() {
    if (!this.rowStatementData) {
      this.grandTotal = 0;
      return 0;
    }
    this.grandTotal = this.rowStatementData.reduce((sum, row) => sum + (Number(row.grandTotalAmount) || 0), 0);
    return this.grandTotal;
  }

  getRowId(params: OneGridGetRowIdParams<any>) {

    const { shipmentRouteId, referenceId } = params.data;

    if (shipmentRouteId) {

      return shipmentRouteId;
    }

    return referenceId;
  }

  protected columnDefs: OneColumnDef[] = [
    {
      field: 'containerNumber',
      headerName: 'Container Number',
      maxWidth: 200,
      minWidth: 200,
      editable: true,
      cellRenderer: 'oneGroupCellRenderer',
      cellRendererParams: {deleteButtonStatus: 1, addNewButtonStatus: 1}
    },
    {
      field: 'containerSize',
      headerName: 'Container Size',
      maxWidth: 200,
      minWidth: 200,
      editable: false,
      updatable: false,
      cellRendererParams: {
        placeholder: 'Container Size',
        optionButtonStatus: 1,

      },
      valueGetter: (params) => {
        if(!params.data?.containerSize){
          return 'Container Size';
        }else {
          return params.data?.containerSize;
        }
      }
    },
    {
      field: 'sealNumber',
      headerName: 'Seal Number',
      maxWidth: 200,
      minWidth: 200,
      editable: true,
      cellRendererParams: {placeholder: 'Seal Number'},
    },
    {
      field: 'totalPackage',
      headerName: 'Total Packages',
      maxWidth: 200,
      minWidth: 200,
      editable: false,
      cellRendererParams: {placeholder: 'Total Packages'},
      valueGetter: (params) => {
        return params.data.shipmentItems?.reduce((acc, item) => acc + Number(item.packageAmount), 0)
      }
    },
    {
      field: 'totalPieceAmount',
      headerName: 'Total PCS',
      maxWidth: 200,
      minWidth: 200,
      editable: false,
      cellRendererParams: {placeholder: 'Total PCS'},
      valueGetter: (params) => {
        return params.data.shipmentItems?.reduce((acc, item) => acc + Number(item.pcs), 0)
      }
    },
    {
      field: 'totalWeight',
      headerName: 'Total Weight',
      maxWidth: 200,
      minWidth: 200,
      editable: false,
      cellRendererParams: {placeholder: 'Total Weight'},
      valueGetter: (params) => {
        return params.data.shipmentItems?.reduce((acc, item) => acc + Number(item.weight), 0)
      }
    },
    {
      field: 'totalCBM',
      headerName: 'Total CBM',
      maxWidth: 200,
      minWidth: 200,
      editable: false,
      cellRendererParams: {placeholder: 'Total CBM'},
      valueGetter: (params) => {
        return params.data.shipmentItems?.reduce((acc, item) => acc + Number(item.cbm), 0)
      }
    }
  ];

  detailColumnDefs: OneColumnDef[] = [
    {
      headerName: "#",
      field: "action",
      maxWidth: 50,
      minWidth: 50,
      cellRendererParams: {deleteButtonStatus: 1}
    },
    {
      headerName: "Commodity",
      field: "commodity",
      maxWidth: 200,
      minWidth: 200,
      editable: false,
      cellRendererParams: {placeholder: 'Commodity',
        optionButtonStatus: 1,
      },
      valueGetter: (params) => {
        if(!params.data?.commodity){
          return 'Please Select Commodity';
        }else {
          return params.data?.commodity;
        }
      }
    },
    {
      headerName: "Commodity Remark",
      field: "commodityRemark",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: 'Commodity Remark'},
    },
    {
      headerName: "HS Code",
      field: "hsCode",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: 'HS Code'},
    },
    {
      headerName: "Package Amount",
      field: "packageAmount",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: '0.00'},
    },
    {
      headerName: "PCS",
      field: "pcs",
      maxWidth: 200,
      minWidth: 200,
      editable: true,
      cellRendererParams: {placeholder: '000'},
    },
    {
      headerName: "Dimension Width",
      field: "dimensionWidth",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: '0.000'},
    },
    {
      headerName: "Dimension Height",
      field: "dimensionHeight",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: '0.000'},
    },
    {
      headerName: "Dimension Length",
      field: "dimensionLength",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: '0.000'},
    },
    {
      headerName: "Weight",
      field: "weight",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: '0.000'},
    },
    {
      headerName: "CBM",
      field: "cbm",
      editable: true,
      maxWidth: 200,
      minWidth: 200,
      cellRendererParams: {placeholder: '0.000'},
    }
  ];

  addContainerAction() {

    const newData = {
      referenceId: uuidv4(),
      shipmentContainerId: null,
      containerNumber: null,
      containerSize: null,
      sealNumber: null,
      totalPackage: null,
      totalPieceAmount: null,
      totalWeight: null,
      totalCBM: null,
      shipmentItems: []
    };

    this.rowData = [newData, ...this.rowData];
    this.gridApi.setRowData(this.rowData);
    this.gridApi.setExpandedById(newData.referenceId, true);

  }


  detailCellRendererParams: OneDetailCellRendererParams = {
    detailGridOptions: {
      defaultColumnDef: this.defaultColumnDef,
      columnDefs: this.detailColumnDefs
    },
    getDetailRowData: (params: OneGetDetailRowDataParams) => {

      params.successCallback(params.data.shipmentItems || []);
    }
  }

  private formatCurrencyPlain(amount: any): string {

    const num = Number(amount);

    if (isNaN(num)) return "$0.00";

    return "$" + num.toFixed(2);
  }

  private getTotal(data: any): string {

    if (!data) return "$0.00";

    const quantity = Number(data.quantity) || 0;
    const amount = Number(data.amount) || 0;
    const vatRate = Number(data.vatRate) || 0;
    const total = quantity * amount * (vatRate / 100) + (quantity * amount);

    return this.formatCurrencyPlain(total);
  }


  onGridReady(params: OneGridReadyEvent) {

    this.gridApi = params.api;
  }

  onExpansionChanged(event: ExpansionChangedEvent) {

    const {rowId = '', expanded = true} = event.node;

    this.gridApi.setExpandedById(rowId, !expanded);
  }

  searchChanged(event: any) {

    this.gridApi.setQuickFilter(event.target.value);
  }

  searchAction() {

    console.log(this.gridApi.getAllRowNodes());
  }

  onDeleteAction(event: any) {
    const referenceId = event?.data?.referenceId;
    if (!referenceId) return;

    // Remove from top-level rowData
    this.rowData = this.rowData.filter(data => data.referenceId !== referenceId);

    // Remove from shipmentItems of any parent
    this.rowData.forEach(parent => {
      if (parent.shipmentItems) {
        parent.shipmentItems = parent.shipmentItems.filter(child => child.referenceId !== referenceId);
      }
    });

    this.rowData = [...this.rowData];

    this.gridApi.setRowData(this.rowData);
  }


  onAddNewAction(event: any) {
    if (!event.node.expanded) this.gridApi.setExpandedById(event.node.rowId, true);

    const data = {
      shipmentItemId: null,
      commodity: null,
      commodityId: null,
      commodityRemark: null,
      hsCode: null,
      packageAmount: null,
      pcs: null,
      dimensionWidth: null,
      dimensionHeight: null,
      dimensionLength: null,
      weight: null,
      cbm: null,
      referenceId: uuidv4(),
      parentId: event.node.data.referenceId,
    }

    const parent = this.rowData.find(data => data.referenceId === event.node.data.referenceId);

    parent.shipmentItems?.unshift(data);

    const newShipment = _.clone(parent.shipmentItems);

    this.gridApi.setDetailRowData(event.node, newShipment);
  }


  onModalSelectionChanged(event: any) {

    const {field} = event?.column || {};
    const fieldData = event.data || {};

    if (field === 'containerSize') {

      const containerSizeModal = this.modalService.open(ContainerSizeModalComponent, {
        windowClass: 'modal-holder',
        centered: false,
        backdrop: 'static',
        size: 'xl',
      });

      containerSizeModal.result.then((result) => {
        const containerSize = result?.containerSize ?? null;
        if (containerSize) {
          fieldData['containerSize'] = containerSize.containerSizeTitle;
          fieldData['containerSizeId'] = containerSize.containerSizeId;
          if(this.gridApi){
            this.gridApi.updateRowData(this.rowData)
          }
        }
      });

    } else if (field === 'commodity') {

      const modalRef = this.modalService.open(CommodityModalComponent, {
        windowClass: 'modal-holder',
        centered: false,
        backdrop: 'static',
        size: 'xl',
      });

      modalRef.result.then((result) => {
        const commodity = result?.commodities ?? null;
        if (commodity) {
          fieldData['commodity'] = commodity.commodityTitle;
          fieldData['commodityId'] = commodity.commodityId;
          fieldData['commodityRemark'] = commodity.commodityTitle ?? null;

          if(this.gridApi){
            this.gridApi.setDetailRowData(event.masterNode,event.masterNode.data.shipmentItems);
          }
        }
      });
    }

  }

  typeaheadAgentChanged(event: any) {

    let index = this.rowRouteData.findIndex(row => row.referenceId === event.node.data.referenceId);

    if (index !== -1) {

      this.rowRouteData[index] = {
        ...this.rowRouteData[index],
        agent: event.agent.agentName,
        agentId: event.agent.agentId
      };
    }

    this.routeGridApi.setRowData(this.rowRouteData);
  }

  initializeJobNumberSuggestions(): void {
    // Extract all unique job numbers from mock data
    const suggestions = new Set<string>();

    // SHIPMENT_LIST_DATA.forEach(item => {
    //   if (item.payload.data.jobNumber) {
    //     suggestions.add(item.payload.data.jobNumber);
    //   }
    // });

    // Convert to array and sort alphabetically for better UX
    this.jobNumberSuggestions = Array.from(suggestions).sort();
  }

  searchDataAction(searchText: string) {

    if (!searchText || searchText.trim() === '') {
      // If search is empty, clear the grid or show a message
      this.toastr.info('Please enter a Job Number', 'Search');
      return;
    }

    this.loadDetail(searchText, 0);

  }

}
