import { DatePipe } from '@angular/common';
import { AfterViewChecked, ChangeDetectorRef, Component, HostListener, ViewChild } from '@angular/core';
import { FormControl, FormGroupDirective } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { CompanyCustomerPlatformSelection, CompanyCustomerTypeSelection, Customer, CustomerCategorySelection, CustomerSelection } from 'src/app/data/models/customer.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { CustomerService } from '../customer.service';
import { BranchSelection, CompanyBranch, SubCompanySelection } from 'src/app/data/models/company.model';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { CompanyBranchModalComponent } from 'src/app/pages/admin/company-branch/company-branch-modal/company-branch-modal.component';
import { CompanyBranchService } from 'src/app/pages/admin/company-branch/company-branch.service';
import { debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap } from 'rxjs';
import { CompanyCustomerTypeService } from '../../companyCustomerType/company-customer-type.service';
import { CompanyCustomerPlatformService } from '../../companyCustomerPlatform/company-customer-platform.service';
import { CompanyCustomerPlatformModalComponent } from '../../companyCustomerPlatform/company-customer-platform-modal/company-customer-platform-modal.component';
import { CompanyCustomerTypeModalComponent } from '../../companyCustomerType/company-customer-type-modal/company-customer-type-modal.component';
import { CommuneSelection, CountrySelection, DistrictSelection, LocationSelection, ProvinceSelection, VillageSelection } from 'src/app/data/models/location.model';
import { LocationService } from '../../location/location.service';
import { DistrictModalComponent } from '../../location/district-modal/district-modal.component';
import { CommuneModalComponent } from '../../location/commune-modal/commune-modal.component';
import { CountryModalComponent } from '../../location/country-modal/country-modal.component';
import { ProvinceModalComponent } from '../../location/province-modal/province-modal.component';
import { APP_DATETIME_FORMAT, CustomerStatusOption, GenderStatusOption, PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { SalesmanSelection } from 'src/app/data/models/salesman.modal';
import { CustomerModalComponent } from '../customer-modal/customer-modal.component';
import { ColDef, GridApi, GridReadyEvent, ValueGetterParams } from '@ag-grid-community/core';
import { SalesmanTeamSelection } from 'src/app/data/models/salesman-team.model';
import {
  MAX_BILL_NUMBER_LENGTH,
  MAX_CODE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_PHONE_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_URL_LENGTH
} from 'src/app/data/models/constants/app-default-value.const';
import { PermissionService } from 'src/app/data/services/permission.service';
import { hasRequiredAuthority } from 'src/app/core/helpers/authority.helper';
import { LocationSelectModalComponent } from '../../location/location-select-modal/location-select-modal.component';
import { VillageModalComponent } from '../../location/village-modal/village-modal.component';
import { checkValidFileViewerExtension, createLocationTitle } from 'src/app/core/helpers/common.helper';
import { CustomerAddressService } from '../../customer-address/customer-address.service';
import { CustomerFileManagerService } from '../../customer-file-manager/customer-file-manager.service';
import { ConfirmationModalComponent } from 'src/app/pages/shared/confirmation-modal/confirmation-modal.component';
import { SalesmanTeamService } from 'src/app/pages/sales-marketing/salesman-team/salesman-team.service';
import { SalesmanTeamModalComponent } from 'src/app/pages/sales-marketing/salesman-team/salesman-team-modal/salesman-team-modal.component';
import { FileViewerModalComponent } from 'src/app/pages/shared/file/file-viewer-modal/file-viewer-modal.component';
import { CustomerSectorSelection } from 'src/app/data/models/customer-sertor.model';
import { CustomerSectorService } from 'src/app/pages/miscellaneous/customer-sector/customer-sector.service';
import { CustomerSectorModalComponent } from 'src/app/pages/miscellaneous/customer-sector/customer-sector-modal/customer-sector-modal.component';
import { CustomerCategoryService } from '../../customer-category/customer-category.service';
import { CustomerCategoryModalComponent } from '../../customer-category/customer-category-modal/customer-category-modal.component';
import { CustomerApproachStatusService } from '../../customer-approach-status/customer-approach-status.service';
import {QuotationService} from "../../quotation/quotation.service";
import lodash from "lodash";
import {
  QuotationConfirmDeleteModalComponent
} from "../../quotation/quotation-confirm-delete-modal/quotation-confirm-delete-modal.component";
import { OneColumnDef, OneGridApi, OneGridReadyEvent } from 'src/app/one-grid';

@Component({
  selector: 'app-customer-detail',
  templateUrl: './customer-detail.component.html',
  styleUrl: './customer-detail.component.scss'
})
export class CustomerDetailComponent implements AfterViewChecked {

  @ViewChild('f') f!: FormGroupDirective;
  private gridCustomerAddressApi: OneGridApi<any>;
  private gridCustomerDocumentApi: OneGridApi<any>;
  private gridCustomerApproachStatusApi: OneGridApi<any>;
  private gridQuotationApi: OneGridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  operationStatus?: number;
  mainData?: any;
  customerData?: Customer;

  maxCodeLength = MAX_CODE_LENGTH;
  maxPhoneLength = MAX_PHONE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;
  maxUrlLength = MAX_URL_LENGTH;
  auth = SharedPreference.getUser();
  systemFunctions = SharedPreference.getSystemFunctions();

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  allowedListingAddress: boolean = false;
  allowedListingDocument: boolean = false;
  allowedAddParentCustomer: boolean = false;
  allowedAddSalesRef: boolean = false;
  allowedEditUsername: boolean = true;

  customerId?: string;
  autoGenerate?: boolean = true;
  lastNameFirst: boolean = false;
  accountNumber?: string;
  customerName?: string;
  email?: string;
  address?: string;
  phoneNumber?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  middleName?: string;
  faxNumber?: string;

  rowCustomerApproachStatusData: any[] = [];
  awardedRequiredStatus: boolean = false;
  customerStatusOption: { text: string; value?: number }[] = CustomerStatusOption;
  customerStatus: number = null;
  genderStatusOption: { text: string; value?: string }[] = GenderStatusOption;
  gender?: string = null;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;
  remarkDescription?: string;

  username?: string;
  password?: string;
  authPassword?: string;
  forceChangePassword?: boolean;
  allowChangePassword?: boolean;
  passwordNeverExpire?: boolean;
  passwordExpireInSecond?: number = null;
  passwordExpireInValue?: number = null;

  verifyEmail?: string;
  verifyEmailAt?: any;
  verifyPhoneNumber?: string;
  verifyPhoneNumberAt?: any;

  mapLocationControl?: FormControl;
  mapLocation?: string;
  postalCode?: string;

  countryId: string;
  country: CountrySelection = {};
  countryTypeaheadSearching = false;

  provinceId: string;
  province: ProvinceSelection = {};
  provinceTypeaheadSearching = false;

  districtId: string;
  district: DistrictSelection = {};
  districtTypeaheadSearching = false;

  communeId: string;
  commune: CommuneSelection = {};
  communeTypeaheadSearching = false;

  villageId: string;
  village: VillageSelection = {};
  villageTypeaheadSearching = false;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  // Declare Model Typeahead
  subCompanyId: string;
  subCompany: SubCompanySelection = {};
  subCompanyTypeaheadSearching = false;

  companyCustomerPlatformId: string;
  companyCustomerPlatform: CompanyCustomerPlatformSelection = {};
  companyCustomerPlatformTypeaheadSearching = false;

  companyCustomerTypeId: string;
  companyCustomerType: CompanyCustomerTypeSelection = {};
  companyCustomerTypeTypeaheadSearching = false;

  salesmanTeamId: string;
  salesmanTeam: SalesmanTeamSelection = {};
  salesmanTeamTypeaheadSearching = false;

  salesmanId: string;
  salesman: SalesmanSelection = {};
  salesmanTypeaheadSearching = false;

  parentCustomerId: string;
  parentCustomer: CustomerSelection = {};
  parentCustomerTypeaheadSearching = false;

  branchId: string;
  branch: BranchSelection = this.auth.branch ?? {};
  branchTypeaheadSearching = false;

  operationBranchId: any;
  operationBranch: CompanyBranch = {};
  operationBranchTypeaheadSearching = false;

  customerSectorId: string;
  customerSector: CustomerSectorSelection = {};
  customerSectorTypeaheadSearching = false;

  customerCategoryId: string;
  customerCategory: CustomerCategorySelection = {};
  customerCategoryTypeaheadSearching = false;

  rowQuotationData: any[] = [];

  // Active Tab
  isTabSecurityActive: boolean = false;
  isTabContactActive: boolean = false;
  isTabPaymentActive: boolean = false;
  isTabApproachActive: boolean = false;
  isTabPersonalityActive: boolean = false;

  countrySections?: any[] = [];
  provinceSections?: any[] = [];
  districtSections?: any[] = [];
  communeSections?: any[] = [];

  salesReferenceId?: string;
  defaultSalesmanTeam: SalesmanTeamSelection = {};
  rowCustomerAddressData: any[] = [];
  rowCustomerDocumentData: any[] = [];

  invoicingVatTin?: string;
  invoicingCustomerNameNative?: string;
  invoicingCustomerNameEn?: string;
  invoicingTelephone?: string;
  invoicingPhoneNumber?: string;
  invoicingEmail?: string;
  invoicingAddressNative?: string;
  invoicingAddressEn?: string;

  searchCustomerAddress?: string;
  totalCustomerAddress: number = 0;
  currentCustomerAddressPage: number = 1;
  lastCustomerAddressPage: number = 1;
  perCustomerAddressPage: number = 1;
  firstCustomerAddressRowIndex: number = 1;
  lastCustomerAddressRowIndex: number = 1;
  pageCustomerAddressSize: number = PageSizeOption[0].value;

  searchCustomerDocument?: string;
  totalCustomerDocument: number = 0;
  currentCustomerDocumentPage: number = 1;
  lastCustomerDocumentPage: number = 1;
  perCustomerDocumentPage: number = 1;
  firstCustomerDocumentRowIndex: number = 1;
  lastCustomerDocumentRowIndex: number = 1;
  pageCustomerDocumentSize: number = PageSizeOption[0].value;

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

  public columnCustomerAddressesDefs: OneColumnDef<any>[] = [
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
      // cellRendererParams: { disabled_action_status: 1, goto_detail_status: 1, primary_status: 1, deleted_status: 1 },
      cellRendererParams: { gotoDetailButtonStatus: 1, deleteButtonStatus: 1 },
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'addressTitle',
      headerName: 'Address Title',
      maxWidth:200,
      minWidth: 200,
    },
    {
      field: 'contactName',
      headerName: 'Contact Name',
      maxWidth:200,
      minWidth: 200,
    },
    {
      field: 'contactPhone',
      headerName: 'Contact Phone',
      maxWidth:200,
      minWidth: 200,
    },
    {
      field: 'contactEmail',
      headerName: 'Contact Email',
      maxWidth:200,
      minWidth: 200,
    },
    {
      field: "address",
      headerName: 'Address',
      maxWidth:320,
      minWidth: 320,
    },
    {
      field: "customerAddresses",
      headerName: 'Location',
      maxWidth:320,
      minWidth: 320,
      valueGetter: (params) => { return createLocationTitle(params.data); }
    }
  ];

  public columnCustomerDocumentDefs: OneColumnDef<any>[] = [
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
      // cellRendererParams: { disabled_action_status: 1, goto_detail_status: 1, deleted_status: 1, view_status: 1 },
      cellRendererParams: { gotoDetailButtonStatus: 1, deleteButtonStatus: 1, viewButtonStatus: 1 },
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'fileTitle',
      headerName: 'Title',
      maxWidth: 220,
      minWidth: 220
    },
    {
      field: 'fileDescription',
      headerName: 'Description',
      maxWidth: 400,
      minWidth: 400
    },
    {
      field: "fileManager.fileTitle",
      headerName: 'File',
      valueGetter: (params) => { return params.data.fileManager?.fileTitle + "." + params.data.fileManager?.fileExtension; },
      maxWidth: 220,
      minWidth: 220,
    }
  ];

  public columnCustomerApproachStatusDefs: OneColumnDef<any>[] = [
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
      cellRendererParams: { documentButtonStatus: 1 },
    },
    {
      field: 'approachStatus.approachStatusTitle',
      headerName: 'Approach',
      maxWidth: 220,
      minWidth: 220,
    },
    {
      field: 'createdBy.username',
      headerName: 'Created By',
      maxWidth: 220,
      minWidth: 220,
    },
    {
      field: "createdAt",
      headerName: 'Created At',
      maxWidth: 170,
        minWidth: 170,
        sortable: true,
        alignContent: 'center',
        valueGetter: (params) => { return params?.data?.createdAt ? this.datePipe.transform(params.data.createdAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
      }
  ];

  public context: any;

  constructor(
    private customerService: CustomerService,
    private companyBranchService: CompanyBranchService,
    private companyCustomerPlatformService: CompanyCustomerPlatformService,
    private companyCustomerTypeService: CompanyCustomerTypeService,
    private salesmanTeamService: SalesmanTeamService,
    private locationService: LocationService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService,
    private customerAddressService: CustomerAddressService,
    private customerFileManagerService: CustomerFileManagerService,
    private customerApproachStatusService: CustomerApproachStatusService,
    private customerSectorService: CustomerSectorService,
    private customerCategoryService: CustomerCategoryService,
    private cdr: ChangeDetectorRef,
    private quotationService: QuotationService,
  ) {

    this.mainData = this;
    this.context = { componentParent: this };
  }

  ngOnInit(): void {

    this.gridFixedSize();

    if (this.mainData && this.mainData.data) {  // OPERATION

      if (this.mainData.data.customerId ?? null) { // LOAD DETAIL

        this.operationStatus = 2;

        this.customerId = this.mainData.data.customerId ?? null;

        this.loadDetail(this.customerId ?? null);
      }

    } else { // NEW

      this.operationStatus = 1;

      this.allowedEdit = true;

      this.notAllowEdit = true;
    }

    this.allowedListingAddress = hasRequiredAuthority(["LSTCAD"]);

    this.allowedListingDocument = hasRequiredAuthority(["LSTCDC"]);

    this.allowedAddParentCustomer = hasRequiredAuthority(["APCCSM"]);

    this.allowedAddSalesRef = hasRequiredAuthority(["ACSCSM"]);

    this.loadSalesmanTeamSelection();
  }

  ngAfterViewChecked(): void {

    // Prevent error when awardedRequiredStatus value changed.
    this.cdr.detectChanges();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) { this.gridFixedSize() }

  gridFixedSize() {

    let grid_height = (window.innerHeight - 406 - 88);

    if (grid_height <= 350) { grid_height = 350; }

    this.height = grid_height + 'px';
  }

  onGridCustomerAddressReady(params: OneGridReadyEvent<any>): void {

    this.gridCustomerAddressApi = params.api;

  }

  onGridCustomerDocumentReady(params: OneGridReadyEvent<any>): void {

    this.gridCustomerDocumentApi = params.api;

  }

  onGridCustomerApproachStatusReady(params: OneGridReadyEvent<any>): void {

    this.gridCustomerApproachStatusApi = params.api;

  }

  onFullNameChanged(): void {

    if (!this.customerId && this.allowedEdit) this.lastNameFirstChanged();
  }

  lastNameFirstChanged() {

    const space = this.lastName?.trim()?.length > 0 && this.firstName?.trim()?.length > 0 ? ' ' : '';

    this.fullName = this.lastNameFirst ? `${this.lastName ?? ''}${space}${this.firstName ?? ''}` : `${this.firstName ?? ''}${space}${this.lastName ?? ''}`;
  }

  genderStatusSelectChanged(value: string) {

    this.gender = value;
  }

  customerStatusSelectChanged(value: any) {

    this.customerStatus = Number.parseInt(value);
  }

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
      // cellRendererParams: (params: any) => ({
      //   copy_new: 1,
      //   copy_replace:1,
      //   issued_status: params.data.issuedStatus,
      //   delete_by_code_status: this.permission.checkPermission(["DELQTT"]) ? 1 : 0,
      //   view_customer_sign: params.data.customerSignedStatus ? 1 : 0,
      // }),
      // cellRendererParams: { gotoDetailButtonStatus: 1 , awarded_status:1,deleteButtonStatus:1 },
      cellRendererParams: { gotoDetailButtonStatus: 1 ,deleteButtonStatus:1 },
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'masterQuotationNumber',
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
      field: 'shipmentService.shipmentServiceTitle',
      headerName: 'Shipment Service',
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

  onGridQuotationReady(params: OneGridReadyEvent<any>): void {

    this.gridQuotationApi = params.api;

  }

  //#region BranchTypeahead
  resetBranchSelection() {

    this.branchId = null;
    this.branch = {};
    this.selectItemBranchChanged(null);
  }

  typeaheadSetBranch: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.branchTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.branchTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyBranchService.loadModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.branchTypeaheadSearching = false),
  );

  selectItemBranchChanged(result: any) {

    const selectedCompanyBranch = result?.item;

    this.setBranch(selectedCompanyBranch ?? {});

    this.branchId = selectedCompanyBranch && selectedCompanyBranch.branchId ? selectedCompanyBranch.branchId : undefined;
  }

  focusoutCompanyBranch() { this.refillBranch(); }

  refillBranch() {

    let companyBranch = this.branch ?? {};
    this.branch = {};
    setTimeout(() => { this.branch = companyBranch; });
  }

  buttonSelectBranchClicked() {

    const modalRef = this.modalService.open(CompanyBranchModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedCompanyBranch = result?.branch;

      if (selectedCompanyBranch && selectedCompanyBranch.branchId) {

        this.setBranch(selectedCompanyBranch);
        this.branchId = selectedCompanyBranch.branchId;
      }

    }, () => { });
  }

  setBranch(companyBranch: CompanyBranch) {

    companyBranch && this.branch.branchId != companyBranch.branchId ? this.branch = companyBranch ?? {} : this.refillBranch();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion BranchTypeahead

  //#region OpsBranchTypeahead
  resetOperationBranchSelection() {

    this.operationBranchId = null;
    this.operationBranch = {};
    this.selectItemOperationBranchChanged(null);
  }

  typeAheadSetOperationBranch: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.operationBranchTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.operationBranchTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyBranchService.loadModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.operationBranchTypeaheadSearching = false),
  );

  selectItemOperationBranchChanged(result: any) {

    this.operationBranchTypeaheadSearching = false;
    const selectedOperationBranch = result?.item;
    this.setOperationBranch(selectedOperationBranch ?? {});
    this.operationBranchId = selectedOperationBranch && selectedOperationBranch.companyBranchId ? selectedOperationBranch.companyBranchId : undefined;
  }

  focusoutOperationBranch() { this.refillOperationBranch(); }

  refillOperationBranch() {

    let operationBranch = this.operationBranch ?? {};
    this.operationBranch = {};
    setTimeout(() => { this.operationBranch = operationBranch; });
  }

  buttonSelectOperationBranchClicked() {

    const modalRef = this.modalService.open(CompanyBranchModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedOperationBranch = result?.branch;

      if (selectedOperationBranch && selectedOperationBranch.branchId) {

        this.setOperationBranch(selectedOperationBranch);
        this.operationBranchId = selectedOperationBranch.branchId;
      }

    }, () => { });
  }

  setOperationBranch(operationBranch: CompanyBranch) {

    operationBranch && this.operationBranch.branchId != operationBranch.branchId ? this.operationBranch = operationBranch ?? {} : this.refillOperationBranch();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion OpsBranchTypeahead

  //#region CompanyCustomerPlatformTypeahead
  resetCompanyCustomerPlatformSelection() {

    this.companyCustomerPlatformId = null;
    this.companyCustomerPlatform = {};
    this.selectItemCompanyCustomerPlatformChanged(null);
  }

  selectItemCompanyCustomerPlatformChanged(result: any) {

    const selectedCompanyCustomerPlatform: CompanyCustomerPlatformSelection = result?.item;
    this.setCompanyCustomerPlatform(selectedCompanyCustomerPlatform ?? {});
    this.companyCustomerPlatformId = selectedCompanyCustomerPlatform && selectedCompanyCustomerPlatform.companyCustomerPlatformId ? selectedCompanyCustomerPlatform.companyCustomerPlatformId : undefined;
  }

  typeaheadSetCompanyCustomerPlatform: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companyCustomerPlatformTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.companyCustomerPlatformTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyCustomerPlatformService.loadModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.companyCustomerPlatformTypeaheadSearching = false),
  );

  focusoutCompanyCustomerPlatform() { this.refillCompanyCustomerPlatform(); }

  refillCompanyCustomerPlatform() {

    let companyCustomerPlatform = this.companyCustomerPlatform ?? {};
    this.companyCustomerPlatform = {};
    setTimeout(() => { this.companyCustomerPlatform = companyCustomerPlatform; });
  }

  buttonSelectCompanyCustomerPlatformClicked() {

    const modalRef = this.modalService.open(CompanyCustomerPlatformModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.companyCustomerPlatformId ? [this.companyCustomerPlatformId] : [];

      const selectedCompanyCustomerPlatform: CompanyCustomerPlatformSelection = result?.companyCustomerPlatform;

      if (selectedCompanyCustomerPlatform && selectedCompanyCustomerPlatform.companyCustomerPlatformId) {

        this.setCompanyCustomerPlatform(selectedCompanyCustomerPlatform);
        this.companyCustomerPlatformId = selectedCompanyCustomerPlatform.companyCustomerPlatformId;
      }

    }, () => { });

  }

  setCompanyCustomerPlatform(companyCustomerPlatform: CompanyCustomerPlatformSelection) {

    companyCustomerPlatform && this.companyCustomerPlatform.companyCustomerPlatformId != companyCustomerPlatform.companyCustomerPlatformId
      ? this.companyCustomerPlatform = companyCustomerPlatform ?? {}
      : this.refillCompanyCustomerPlatform();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion CompanyCustomerPlatformTypeahead

  //#region CompanyCustomerTypeTypeahead
  resetCompanyCustomerTypeSelection() {

    this.companyCustomerTypeId = null;
    this.companyCustomerType = {};
    this.selectItemCompanyCustomerTypeChanged(null);
  }

  selectItemCompanyCustomerTypeChanged(result: any) {

    const selectedCompanyCustomerType: CompanyCustomerTypeSelection = result?.item;
    this.setCompanyCustomerType(selectedCompanyCustomerType ?? {});
    this.companyCustomerTypeId = selectedCompanyCustomerType && selectedCompanyCustomerType.companyCustomerTypeId ? selectedCompanyCustomerType.companyCustomerTypeId : undefined;
  }

  typeaheadSetCompanyCustomerType: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companyCustomerTypeTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.companyCustomerTypeTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyCustomerTypeService.loadModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.companyCustomerTypeTypeaheadSearching = false),
  );

  focusoutCompanyCustomerType() { this.refillCompanyCustomerType(); }

  refillCompanyCustomerType() {

    let companyCustomerType = this.companyCustomerType ?? {};
    this.companyCustomerType = {};
    setTimeout(() => { this.companyCustomerType = companyCustomerType; });
  }

  buttonSelectCompanyCustomerTypeClicked() {

    const modalRef = this.modalService.open(CompanyCustomerTypeModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.companyCustomerTypeId ? [this.companyCustomerTypeId] : [];

      const selectedCompanyCustomerType: CompanyCustomerTypeSelection = result?.companyCustomerType;

      if (selectedCompanyCustomerType && selectedCompanyCustomerType.companyCustomerTypeId) {

        this.setCompanyCustomerType(selectedCompanyCustomerType);
        this.companyCustomerTypeId = selectedCompanyCustomerType.companyCustomerTypeId;
      }

    }, () => { });

  }

  setCompanyCustomerType(companyCustomerType: CompanyCustomerTypeSelection) {

    companyCustomerType && this.companyCustomerType.companyCustomerTypeId != companyCustomerType.companyCustomerTypeId
      ? this.companyCustomerType = companyCustomerType ?? {}
      : this.refillCompanyCustomerType();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion CompanyCustomerTypeTypeahead

  //#region salesmanTeamTypeahead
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

  typeaheadSetSalesmanTeam: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.salesmanTeamTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.salesmanTeamTypeaheadSearching = false;

        return of([]);
      }

      const params = { search: term.trim(), inAuthStatus: 0, showRelationStatus: 1, excludeSalesmanTeamIds: this.salesmanTeam?.salesmanTeamId ? [this.salesmanTeam.salesmanTeamId] : [] };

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
    modalRef.componentInstance.excludeSalesmanTeamIds = this.salesmanTeam?.salesmanTeamId ? [this.salesmanTeam.salesmanTeamId] : [];

    modalRef.result.then((result) => {

      let salesmanTeam: SalesmanTeamSelection = result?.salesmanTeam ?? null;

      if (salesmanTeam && salesmanTeam?.salesmanTeamId) {

        this.setSalesmanTeam(salesmanTeam);
        this.salesmanTeamId = salesmanTeam?.salesmanTeamId;
      }
    }, () => {});
  }

  setSalesmanTeam(salesmanTeam: SalesmanTeamSelection){

    if (salesmanTeam && this.salesmanTeam?.salesmanTeamId != salesmanTeam?.salesmanTeamId) {

      this.salesmanTeam = salesmanTeam ?? {};
      this.setSalesman(salesmanTeam.salesman);

    } else {

      this.refillSalesmanTeam();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion salesmanTeamTypeahead

  //#region SalesmanTypeahead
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
    setTimeout(() => { this.salesman = salesman; }, 15);
  }

  setSalesman(salesman: SalesmanSelection) {

    if (salesman && this.salesman.salesmanId != salesman.salesmanId) {
      this.salesman = salesman ?? {};
    } else {
      this.refillSalesman();
    }
  }
  //#endregion SalesmanTypeahead

  //#region ParentCustomerTypeahead
  resetParentCustomerSelection() {

    this.parentCustomerId = null;
    this.parentCustomer = {};
    this.selectItemParentCustomerChanged(null);
  }

  selectItemParentCustomerChanged(result: any) {

    if(!this.allowedAddParentCustomer) return;

    const selectedParentCustomer: CustomerSelection = result?.item;
    this.setParentCustomer(selectedParentCustomer ?? {});
    this.parentCustomerId = selectedParentCustomer && selectedParentCustomer.customerId ? selectedParentCustomer.customerId : undefined;
  }

  typeaheadSetParentCustomer: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.parentCustomerTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.parentCustomerTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.customerService.loadModalDataTypeahead({ search: term.trim(), parentCustomerStatus: 1, excludeCustomerIds: this.customerId ? [this.customerId] : [] }, 1, 5) : [];
    }),
    tap(() => this.parentCustomerTypeaheadSearching = false),
  );

  focusoutParentCustomer() { this.refillParentCustomer(); }

  refillParentCustomer() {

    let parentCustomer = this.parentCustomer ?? {};
    this.parentCustomer = {};
    setTimeout(() => { this.parentCustomer = parentCustomer; });
  }

  buttonSelectParentCustomerClicked() {

    const modalRef = this.modalService.open(CustomerModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.multipleSelected = false;
    modalRef.componentInstance.parentCustomerStatus = 1;
    modalRef.componentInstance.excludeCustomerIds = this.customerId ? [this.customerId] : [];

    modalRef.result.then((result) => {

      const selectedParentCustomer: CustomerSelection = result?.customer;

      if (selectedParentCustomer && selectedParentCustomer.customerId) {

        this.setParentCustomer(selectedParentCustomer);
        this.parentCustomerId = selectedParentCustomer.customerId;
      }

    }, () => { });
  }

  setParentCustomer(parentCustomer: CustomerSelection) {

    if(!this.allowedAddParentCustomer) return;

    parentCustomer && this.parentCustomer.customerId != parentCustomer.customerId ? this.parentCustomer = parentCustomer ?? {} : this.refillParentCustomer();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion ParentCustomerTypeahead

  // #region CountryTypeahead
  resetCountrySelection(): void {

    this.countryId = null;
    this.country = {};
    this.selectItemCountryChanged(null);
    this.resetProvinceSelection();
    this.resetDistrictSelection();
    this.resetCommuneSelection();
    this.resetVillageSelection();
  }

  typeaheadSetCountry: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.countryTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.countryTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), excludeCountryIds: this.country.countryId ? [this.country.countryId] : [] };

      return term.trim().length > 0 ? this.locationService.loadCountryTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.countryTypeaheadSearching = false),
  );

  selectItemCountryChanged(result: any) {

    const selectedCountry: CountrySelection = result?.item;

    this.setCountry(selectedCountry ?? {});

    this.countryId = selectedCountry && selectedCountry.countryId ? selectedCountry.countryId : undefined;
  }

  focusoutCountry() { this.refillCountry(); }

  refillCountry() {

    let country = this.country ?? {};
    this.country = {};
    setTimeout(() => { this.country = country; });
  }

  buttonSelectCountryClicked() {

    const modalRef = this.modalService.open(CountryModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.excludeCountryIds = this.country.countryId ? [this.country.countryId] : [];
    modalRef.result.then((result) => {

      const country: CountrySelection = result?.country;
      const selectedCountry: CountrySelection = country;

      if (selectedCountry && selectedCountry.countryId) {

        this.setCountry(selectedCountry);

        this.countryId = selectedCountry.countryId;
      }

    }, () => { });
  }

  setCountry(country: CountrySelection) {

    if (country && this.country.countryId != country.countryId) {

      this.country = country ?? {};

      this.resetProvinceSelection();

    } else {

      this.refillCountry();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion CountryTypeahead

  // #region ProvinceTypeahead
  resetProvinceSelection(): void {

    this.provinceId = null;
    this.province = {};
    this.selectItemProvinceChanged(null);
    this.resetDistrictSelection();
    this.resetCommuneSelection();
    this.resetVillageSelection();
  }

  typeaheadSetProvince: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.provinceTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.provinceTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), countryIds: this.country.countryId ? [this.country.countryId] : [] };

      return term.trim().length > 0 ? this.locationService.loadProvinceTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.provinceTypeaheadSearching = false),
  );

  selectItemProvinceChanged(result: any) {

    const selectedProvince: ProvinceSelection = result?.item;

    this.setProvince(selectedProvince ?? {});

    this.provinceId = selectedProvince && selectedProvince.provinceId ? selectedProvince.provinceId : undefined;
  }

  focusoutProvince(): void { this.refillProvince(); }

  refillProvince(): void {

    let province = this.province ?? {};
    this.province = {};
    setTimeout(() => { this.province = province; });
  }

  buttonSelectProvinceClicked(): void {

    const modalRef = this.modalService.open(ProvinceModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.countryIds = this.country?.countryId ? [this.country.countryId] : [];
    modalRef.componentInstance.excludeProvinceIds = this.province.provinceId ? [this.province.provinceId] : [];
    modalRef.result.then((result) => {

      const selectedProvince: ProvinceSelection = result?.province;

      if (selectedProvince && selectedProvince.provinceId) {

        this.setProvince(selectedProvince);

        this.provinceId = selectedProvince.provinceId;
      }

    }, () => { });
  }

  setProvince(province: ProvinceSelection): void {

    if (province && this.province.provinceId != province.provinceId) {

      this.province = province ?? {};

      this.resetDistrictSelection();

    } else {

      this.refillProvince();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion ProvinceTypeahead

  // #region DistrictTypeahead
  resetDistrictSelection(): void {

    this.districtId = null;
    this.district = {};

    this.selectItemDistrictChanged(null);
    this.resetCommuneSelection();
    this.resetVillageSelection();
  }

  typeaheadSetDistrict: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.districtTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.districtTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), provinceIds: this.province?.provinceId ? [this.province.provinceId] : [] };

      return term.trim().length > 0 ? this.locationService.loadDistrictTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.districtTypeaheadSearching = false),
  );

  selectItemDistrictChanged(result: any) {

    const selectedDistrict: DistrictSelection = result?.item;

    this.setDistrict(selectedDistrict ?? {});

    this.districtId = selectedDistrict && selectedDistrict.districtId ? selectedDistrict.districtId : undefined;
  }

  focusoutDistrict(): void { this.refillDistrict(); }

  refillDistrict(): void {

    let district = this.district ?? {};
    this.district = {};
    setTimeout(() => { this.district = district; });
  }

  buttonSelectDistrictClicked(): void {

    const modalRef = this.modalService.open(DistrictModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.provinceIds = this.province?.provinceId ? [this.province.provinceId] : [];
    modalRef.componentInstance.excludeDistrictIds = this.district.districtId ? [this.district.districtId] : [];
    modalRef.result.then((result) => {

      const selectedDistrict: DistrictSelection = result?.district;

      if (selectedDistrict && selectedDistrict.districtId) {

        this.setDistrict(selectedDistrict);

        this.districtId = selectedDistrict.districtId;
      }

    }, () => { });
  }

  setDistrict(district: DistrictSelection): void {

    if (district && this.district.districtId != district.districtId) {

      this.district = district ?? {};

      this.resetCommuneSelection();

    } else {

      this.refillDistrict();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion DistrictTypeahead

  // #region CommuneTypeahead
  resetCommuneSelection(): void {

    this.communeId = null;
    this.commune = {};
    this.selectItemCommuneChanged(null);
    this.resetVillageSelection();
  }

  typeaheadSetCommune: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.communeTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.communeTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), districtIds: this.district?.districtId ? [this.district.districtId] : [], excludeCommuneIds: this.commune.communeId ? [this.commune.communeId] : [] };

      return term.trim().length > 0 ? this.locationService.loadCommuneTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.communeTypeaheadSearching = false),
  );

  selectItemCommuneChanged(result: any) {

    const selectedCommune: CommuneSelection = result?.item;

    this.setCommune(selectedCommune ?? {});

    this.communeId = selectedCommune && selectedCommune.communeId ? selectedCommune.communeId : undefined;
  }

  focusoutCommune(): void { this.refillCommune(); }

  refillCommune(): void {

    const commune: CommuneSelection = this.commune ?? {};
    this.commune = {};
    setTimeout(() => { this.commune = commune; });
  }

  buttonSelectCommuneClicked(): void {

    const modalRef = this.modalService.open(CommuneModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.districtIds = this.district?.districtId ? [this.district.districtId] : [];
    modalRef.componentInstance.excludeCommuneIds = this.commune.communeId ? [this.commune.communeId] : [];
    modalRef.result.then((result) => {

      const selectedCommune: CommuneSelection = result?.commune;

      if (selectedCommune && selectedCommune.communeId) {

        this.setCommune(selectedCommune);

        this.communeId = selectedCommune.communeId;
      }

    }, () => { });
  }

  setCommune(commune: CommuneSelection): void {

    if (commune && this.commune.communeId != commune.communeId) {

      this.commune = commune ?? {};

      this.resetVillageSelection();

    } else {

      this.refillCommune();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion CommuneTypeahead

  // #region VillageTypeahead
  resetVillageSelection(): void {

    this.villageId = null;
    this.village = {};
    this.selectItemVillageChanged(null);
  }

  typeaheadSetVillage: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.villageTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.villageTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), communeIds: this.commune?.communeId ? [this.commune.communeId] : [], excludeVillageIds: this.village.villageId ? [this.village.villageId] : [] };

      return term.trim().length > 0 ? this.locationService.loadVillageTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.villageTypeaheadSearching = false),
  );

  selectItemVillageChanged(result: any): void {

    const selectedVillage: VillageSelection = result?.item;

    this.setVillage(selectedVillage ?? {});

    this.villageId = selectedVillage && selectedVillage.villageId ? selectedVillage.villageId : undefined;
  }

  focusoutVillage(): void { this.refillVillage(); }

  refillVillage(): void {

    const village: VillageSelection = this.village ?? {};
    this.village = {};
    setTimeout(() => { this.village = village; });
  }

  buttonSelectVillageClicked(): void {

    const modalRef = this.modalService.open(VillageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.communeIds = this.commune?.communeId ? [this.commune.communeId] : [];
    modalRef.componentInstance.excludeVillageIds = this.village.villageId ? [this.village.villageId] : [];
    modalRef.result.then((result) => {

      const selectedVillage: VillageSelection = result?.village;

      if (selectedVillage && selectedVillage.villageId) {

        this.setVillage(selectedVillage);

        this.villageId = selectedVillage.villageId;
      }

    }, () => { });
  }

  setVillage(village: VillageSelection): void {

    village && this.village.villageId !== village.villageId ? this.village = village ?? {} : this.refillVillage();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion VillageTypeahead

  //#region customerSectorTypeahead
  resetCustomerSectorSelection() {

    this.customerSector = {};
    this.customerSectorId = null;
    this.selectItemCustomerSectorChanged(null);
  }

  typeaheadSetCustomerSector: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.customerSectorTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.customerSectorTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.customerSectorService.loadModalDataTypeahead({ search: term.trim() }) : [];
    }),
    tap(() => this.customerSectorTypeaheadSearching = false),
  );

  selectItemCustomerSectorChanged(result:any) {

    const selectedCustomerSector: CustomerSectorSelection = result?.item;
    this.setCustomerSector(selectedCustomerSector ?? {});
    this.customerSectorId = selectedCustomerSector && selectedCustomerSector.customerSectorId ? selectedCustomerSector.customerSectorId : undefined;
  }

  focusoutCustomerSector() { this.refillCustomerSector(); }

  refillCustomerSector() {

    let customerSector = this.customerSector ??{};
    this.customerSector = {};
    setTimeout(() => { this.customerSector = customerSector;});
  }

  buttonSelectCustomerSectorClicked() {

    const modalRef = this.modalService.open(CustomerSectorModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedCustomerSector: CustomerSectorSelection = result?.customerSector;

      if (selectedCustomerSector && selectedCustomerSector.customerSectorId) {

        this.setCustomerSector(selectedCustomerSector);

        this.customerSectorId = selectedCustomerSector.customerSectorId;
      }

    }, () => {});
  }

  setCustomerSector(customerSector: CustomerSectorSelection) {

    customerSector && this.customerSector.customerSectorId != customerSector.customerSectorId ? this.customerSector = customerSector ?? {} : this.refillCustomerSector();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion customerSectorTypeahead

  //#region customerCategoryTypeahead
  resetCustomerCategorySelection() {

    this.customerCategory = {};
    this.customerCategoryId = null;
    this.selectItemCustomerCategoryChanged(null);
  }

  typeaheadSetCustomerCategory: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.customerCategoryTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.customerCategoryTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.customerCategoryService.loadModalDataTypeahead({ search: term.trim() }) : [];
    }),
    tap(() => this.customerCategoryTypeaheadSearching = false),
  );

  selectItemCustomerCategoryChanged(result: any) {

    const selectedCustomerCategory: CustomerCategorySelection = result?.item;
    this.setCustomerCategory(selectedCustomerCategory ?? {});
    this.customerCategoryId = selectedCustomerCategory && selectedCustomerCategory.customerCategoryId ? selectedCustomerCategory.customerCategoryId : undefined;
  }

  focusoutCustomerCategory() { this.refillCustomerCategory(); }

  refillCustomerCategory() {

    let customerCategory = this.customerCategory ?? {};
    this.customerCategory = {};
    setTimeout(() => { this.customerCategory = customerCategory; });
  }

  buttonSelectCustomerCategoryClicked() {

    const modalRef = this.modalService.open(CustomerCategoryModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedCustomerCategory: CustomerCategorySelection = result?.customerCategory;

      if (selectedCustomerCategory && selectedCustomerCategory.customerCategoryId) {

        this.setCustomerCategory(selectedCustomerCategory);

        this.customerCategoryId = selectedCustomerCategory.customerCategoryId;
      }

    }, () => {});
  }

  setCustomerCategory(customerCategory: CustomerCategorySelection) {

    customerCategory && this.customerCategory.customerCategoryId != customerCategory.customerCategoryId ? this.customerCategory = customerCategory ?? {} : this.refillCustomerCategory();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion customerSectorTypeahead

  setLocation(location: LocationSelection): void {

    this.country = location.country ?? {};
    this.province = location.province ?? {};
    this.district = location.district ?? {};
    this.commune = location.commune ?? {};
    this.village = location.village ?? {};

    this.countryId = this.country.countryId ?? null;
    this.provinceId = this.province.provinceId ?? null;
    this.districtId = this.district.districtId ?? null;
    this.communeId = this.commune.communeId ?? null;
    this.villageId = this.village.villageId ?? null;
  }

  buttonSelectLocationClicked(): void {

    const modalRef = this.modalService.open(LocationSelectModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const location = result?.location ?? {};

      this.setLocation(location);
    });
  }

  navItemIndexChanged(event: any) {

    this.isTabSecurityActive = event.nextId === 2;
    this.isTabContactActive = event.nextId === 3;
    this.isTabPaymentActive = event.nextId === 4;
    this.isTabApproachActive = event.nextId === 5;
    this.isTabPersonalityActive = event.nextId === 6;
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWCSM"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customer());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVCSM"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLCSM"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;
      // this.updateCustomerAddressesGrid();
    }
    else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.customerData);

    }
  }

  paramsQuotation() {
    return {
      customerIds: [
        this.customerId ?? null
      ],
      requestFields: [
        "customer",
        "shipmentService",
        "originLocation",
        "destinationLocation",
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
    }
  }

  params() {

    const mapLocation = this.mapLocation && this.mapLocation.includes(',') ? this.mapLocation.split(',') : [];
    const [latitude, longitude] = mapLocation && mapLocation.length === 2 ? [...mapLocation] : [];

    return {

      customerId: this.customerId ?? null,
      accountNumber: !this.customerId && !this.autoGenerate ? this.accountNumber : null,
      parentCustomerId: this.parentCustomer.customerId ?? null,
      companyCustomerPlatformId: this.companyCustomerPlatform?.companyCustomerPlatformId ?? null,
      companyCustomerTypeId: this.companyCustomerType?.companyCustomerTypeId ?? null,

      customerCategoryId: this.customerCategory?.customerCategoryId ?? null,
      customerSectorId: this.customerSector.customerSectorId ?? null,
      customerStatus: this.customerStatus ?? null,
      awardedRequiredStatus: this.awardedRequiredStatus ? 1 : 0,

      salesmanTeamId: this.salesmanTeam.salesmanTeamId ?? null,
      branchId: this.branch.branchId ?? null,
      customerName: this.customerName ?? null,
      phoneNumber: this.phoneNumber ?? null,
      faxNumber: this.faxNumber ?? null,
      email: this.email ?? null,
      address: this.address ?? null,
      firstName: this.firstName,
      lastName: this.lastName,
      middleName: this.middleName,
      fullName: this.fullName ?? null,
      gender: this.gender ?? null,
      remarkDescription: this.remarkDescription ?? null,
      enableStatus: this.enableStatus ? 1 : 0,
      activeAt: this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      expireAt: this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss') ?? null,

      // Invoicing info
      invoicingVatTin: this.invoicingVatTin ?? null,
      invoicingCustomerNameNative: this.invoicingCustomerNameNative ?? null,
      invoicingCustomerNameEn: this.invoicingCustomerNameEn ?? null,
      invoicingTelephone: this.invoicingTelephone ?? null,
      invoicingPhoneNumber: this.invoicingPhoneNumber ?? null,
      invoicingEmail: this.invoicingEmail ?? null,
      invoicingAddressNative: this.invoicingAddressNative ?? null,
      invoicingAddressEn: this.invoicingAddressEn ?? null,

      // Security Information
      username: this.username,
      password: this.password,
      authPassword: this.authPassword,
      forceChangePassword: this.forceChangePassword ? 1 : 0,
      allowChangePassword: this.allowChangePassword ? 1 : 0,
      passwordNeverExpire: this.passwordNeverExpire ? 1 : 0,
      passwordExpireInSecond: !this.passwordNeverExpire && this.passwordExpireInValue ? (this.passwordExpireInValue * 86400) : null,
      verifyEmail: this.verifyEmail,
      verifyPhoneNumber: this.verifyPhoneNumber,

      // Contact
      countryId: this.country?.countryId ?? null,
      provinceId: this.province?.provinceId ?? null,
      districtId: this.district?.districtId ?? null,
      communeId: this.commune?.communeId ?? null,
      mapLatitude: Number(latitude?.trim()) ?? null,
      mapLongitude: Number(longitude?.trim()) ?? null,
      postalCode: this.postalCode,
      operationBranchId: this.operationBranch.branchId ?? null,
    };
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

      this.customerService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');
            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.customerId ?? null, this.operationStatus);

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
      });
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

        if(this.defaultSalesmanTeam && this.operationStatus === 1) {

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


  loadQuotationData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // this.rowCustomerAddressData = [];

    this.quotationService.loadData(this.paramsQuotation(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];

        this.rowQuotationData = data.map(item => ({...item, allowedEdit: true}));

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

  loadDetail(customerId: string, status: number = 0) {

    if (customerId) {

      this.spinner.show();

      this.customerService.loadDetail({ customerId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.customerData = res.payload;

            this.passData(this.customerData);

            this.loadQuotationData();

            if (res.payload && res.payload.customerStatus === 1) this.loadCustomerApproachStatusData(1);

            if (status === 1 && this.customerData.customerId) {

              this.operationStatus = 2;

              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-CUSTOMER', this.tabMenuService.customer(this.customerId, this.customerName ?? this.accountNumber, this.customerData));

            } else {

              if (this.allowedListingAddress && this.customerId) this.loadCustomerAddressData(1, this.pageCustomerAddressSize);

              if (this.allowedListingDocument && this.customerId) this.loadCustomerDocumentData(1, this.pageCustomerDocumentSize);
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

  passData(res: any) {

    this.customerId = res.customerId ?? null;
    this.accountNumber = res.accountNumber ?? null;
    this.username = res.username ?? null;
    this.firstName = res.firstName ?? null;
    this.lastName = res.lastName ?? null;
    this.fullName = res.fullName ?? null;
    this.customerName = res?.customerName ?? null;
    this.phoneNumber = res?.phoneNumber ?? null;
    this.faxNumber = res?.faxNumber ?? null;
    this.email = res?.email ?? null;
    this.address = res?.address ?? null;
    this.gender = res?.gender ?? null;
    this.branch = res?.branch ?? {};
    this.parentCustomer = res.parentCustomer ?? {};
    this.companyCustomerPlatform = res.companyCustomerPlatform ?? {};
    this.companyCustomerType = res.companyCustomerType ?? {};
    this.allowedEditUsername = res.customerId && !(res.username);

    this.customerCategory = res.customerCategory ?? {};
    this.customerSector = res.customerSector ?? {};
    this.customerStatus = res.customerStatus ?? null,
      this.awardedRequiredStatus = res.awardedRequiredStatus ?? null,

      this.salesmanTeam = res.salesmanTeam ?? {};
    this.salesman = res.salesmanTeam?.salesman ?? {};
    this.remarkDescription = res.remarkDescription ?? null;

    this.invoicingVatTin = res.invoicingVatTin ?? null;
    this.invoicingCustomerNameNative = res.invoicingCustomerNameNative ?? null;
    this.invoicingCustomerNameEn = res.invoicingCustomerNameEn ?? null;
    this.invoicingTelephone = res.invoicingTelephone ?? null;
    this.invoicingPhoneNumber = res.invoicingPhoneNumber ?? null;
    this.invoicingEmail = res.invoicingEmail ?? null;
    this.invoicingAddressNative = res.invoicingAddressNative ?? null;
    this.invoicingAddressEn = res.invoicingAddressEn ?? null;

    const resPassword = this.customerId ? '$2y$10$/' + Math.random().toString(36).substring(0, 20) + 'CoxQOilp' + Math.random().toString(36).substring(0, 20) + 'Orum5DG2ToEaBTSYHa123' : null;
    this.password = this.username !== null ? resPassword : null;
    this.authPassword = this.username !== null ? resPassword : null;
    this.forceChangePassword = res.forceChangePassword === 1 ? true : false;
    this.allowChangePassword = res.allowChangePassword === 1 ? true : false;
    this.passwordNeverExpire = res.passwordNeverExpire === 1 ? true : false;
    this.passwordExpireInValue = !res.passwordNeverExpire ? parseFloat(Number(res.passwordExpireInSecond / 86400).toFixed(2)) : null,
      this.verifyEmail = res.verifyEmail ?? null;
    this.verifyEmailAt = res.verifyEmailAt ? this.datePipe.transform(res.verifyEmailAt, "yyyy-MM-dd HH:mm:ss") : null;
    this.verifyPhoneNumber = res.verifyPhoneNumber ?? null;
    this.verifyPhoneNumberAt = res.verifyPhoneNumberAt ? this.datePipe.transform(res.verifyPhoneNumberAt, "yyyy-MM-dd HH:mm:ss") : null;
    this.country = res.country ?? {};
    this.province = res.province ?? {};
    this.district = res.district ?? {};
    this.commune = res.commune ?? {};
    this.mapLocation = res.mapLatitude && res.mapLongitude ? `${res.mapLatitude}, ${res.mapLongitude}` : null;
    this.postalCode = res.postalCode;
    this.operationBranch = res.operationBranch ?? {},

      this.enableStatus = res.enableStatus === 1 ? true : false;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;

    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.saved = false;
  }

  validateRequiredFields(location: any): boolean {

    const missingFields = [];

    if (!location.country) missingFields.push('Country');
    if (!location.province) missingFields.push('Province');
    if (!location.district) missingFields.push('District');

    if (missingFields.length > 0) {
      this.toastr.error(`Missing required fields: ${missingFields.join(', ')} !`, 'Validation');
      return false;
    }

    return true;
  }

  removeFormControls() {

    Object.keys(this.f.form.controls).forEach(key => {

      if (key.length > 4 && (key.substring(0, 4) == 'cell')) {

        this.f.form.removeControl(key);
      }
    });
  }

  formControlSetValue(control: string = null, value: any = null) {

    if (control) {

      Object.keys(this.f.form.controls).forEach(key => {

        if (key == control) {
          // Set value to form control
          this.f.form.controls[control].setValue(value);

          return;
        }
      });
    }
  }

  removeCellAndLastIndex(input: string): string {

    let result = input.replace('cell', '');

    result = result.replace(/\d+/g, '');

    return result;
  }

  rowActionSetPrimary(row: any) {

    if (row.data.primaryStatus || !this.permission.canPerformAction(["DELCAD"])) return;

    if(row && row.data.customerAddressId) {

      if (row.data.customerAddressId) {

        const modalRef = this.modalService.open(ConfirmationModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'sm' });

        modalRef.componentInstance.title = 'Confirmation!';
        modalRef.componentInstance.message = `Do you want to set primary?`;
        modalRef.componentInstance.cancelButtonText = 'Cancel';
        modalRef.componentInstance.confirmButtomText = 'Confirm';

        modalRef.result.then((result) => {

          if (result === 1) this.setPrimaryData(row.data.customerAddressId);
        });
      }
    }
  }

  rowActionGotoDetail(row: any) {

    const { customerAddressId, customerFileManagerId } = row.data;

    if (row.rowIndex >= 0 && customerAddressId) {

      if (!this.permission.canPerformAction(["DTLCAD"])) return;

      if (row.data.customerAddressId) {

        const customer: CustomerSelection = {

          customerId: this.customerId,
          username: this.username,
          accountNumber: this.accountNumber,
          fullName: this.fullName,
          customerName: this.customerName
        }

        row.data.customer = customer;

        this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerAddress(customerAddressId, row.data.addressTitle ?? customer.username, row.data));
      }
    }
    else if (row.rowIndex >= 0 && customerFileManagerId) {

      if (!this.permission.canPerformAction(["DTLCDC"])) return;

      if (customerFileManagerId) {

        const customer: CustomerSelection = {

          customerId: this.customerId,
          username: this.username,
          accountNumber: this.accountNumber,
          fullName: this.fullName,
          customerName: this.customerName
        }

        row.data.customer = customer;

        this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerDocumentOperation(customerFileManagerId, row.data.fileTitle ?? customer.accountNumber, row.data));
      }
    }
  }

  rowActionDeleted(row: any) {

    const { customerAddressId, customerFileManagerId,masterQuoteId } = row.data;

    if (row.rowIndex >= 0 && customerAddressId) {

      if (!this.permission.canPerformAction(["DELCAD"])) return;

      const modalRef = this.modalService.open(ConfirmationModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'sm' });

      modalRef.componentInstance.title = 'Confirmation!';
      modalRef.componentInstance.cancelButtonText = 'Cancel';
      modalRef.componentInstance.deleteButtonText = 'Delete';
      modalRef.componentInstance.confirmRequired = true;
      modalRef.result.then((result) => { if (result === 2) this.deleteCustomerAddressData(customerAddressId); });
    }
    else if (row.rowIndex >= 0 && customerFileManagerId) {

      if (!this.permission.canPerformAction(["DELCDC"])) return;

      const modalRef = this.modalService.open(ConfirmationModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'sm' });

      modalRef.componentInstance.title = 'Confirmation!';
      modalRef.componentInstance.cancelButtonText = 'Cancel';
      modalRef.componentInstance.deleteButtonText = 'Delete';
      modalRef.componentInstance.confirmRequired = true;
      modalRef.result.then((result) => { if (result === 2) this.deleteCustomerDocumentData(customerFileManagerId); });
    } else if( row.rowIndex >= 0 && masterQuoteId) {
      const modalRef = this.modalService.open(QuotationConfirmDeleteModalComponent, {
        size: 'lg',
        backdrop: 'static'
      });

      modalRef.componentInstance.masterQuoteId = row?.data?.masterQuoteId;

      modalRef?.result?.then((result) => {
        if(result?.res?.success) {
          this.loadQuotationData();
        }
      });
    }
  }

  rowActionDocument(row: any) {

    const { customerApproachStatusId, approachStatus } = row.data ;

    // if (!this.permission.canPerformAction(["DTLCDC"])) return;

    if (customerApproachStatusId) {

      const customer: CustomerSelection = {

        customerId: this.customerId,
        username: this.username,
        accountNumber: this.accountNumber,
        fullName: this.fullName,
        customerName: this.customerName
      }

      row.data.customer = customer;

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerApproachStatusFileManagerList(customerApproachStatusId, approachStatus.approachStatusTitle ?? approachStatus.approachStatusCode, row.data));
    }
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLQTT"])) return;

    if (row.data && row.data.masterQuotationNumber && row.data.masterQuotationId) {
      // change to shipment back
      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.quotation(row.data.masterQuotationId, row.data.masterQuotationNumber ?? row.data.masterQuotationNumber, row.data));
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

  refreshCustomerApproachStatusAction() {

    // if (!this.permission.canPerformAction(["LSTCDC"])) return;

    this.loadCustomerApproachStatusData(1);
  }

  updateCustomerApproachStatusAction() {

    // if (!this.permission.canPerformAction(["NEWCDC"])) return;

    const customer: CustomerSelection = {

      customerId: this.customerData.customerId,
      username: this.customerData.username,
      accountNumber: this.customerData.accountNumber,
      fullName: this.customerData.fullName,
      customerName: this.customerData.customerName,
    }

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerApproachStatus(customer.customerName, customer.customerName ?? customer.accountNumber, { customer }));
  }

  paramsCustomerApproachStatus() {

    return {

      customerId: this.customerId ?? null,
      activeStatus: 1,
      enableStatus: 1,
      requestFields: ["approachStatus", "createdAt", "createdBy"],
      sorting: [
        {
          field: 'createdAt',
          status: 'asc'
        }
      ]
    };
  }

  loadCustomerApproachStatusData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    this.rowCustomerAddressData = [];

    this.customerApproachStatusService.loadData(this.paramsCustomerApproachStatus(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];

        this.rowCustomerApproachStatusData = data.map(item => ({ ...item, allowedEdit: true }));

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

  setPrimaryData(customerAddressId: string) {

    if(!customerAddressId) return;

    this.spinner.show();

    this.customerAddressService.setPrimaryData({ customerAddressId }).subscribe({

      next: (res: any) => {

        if ((res.success) ?? false) {

          this.toastr.success('Primary address has been set!', 'Success');

          this.loadCustomerAddressData(1, this.pageCustomerAddressSize);
        }

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.toastr.error(err.message, 'Operation');

        this.spinner.hide();
      }
    });
  }

  // #region CustomerDocumentListing
  rowActionView(row: any) {

    const fileManager = row.data.fileManager;

    if (!this.permission.canPerformAction(["VIWCDC"])) return;

    if (fileManager && fileManager.fileManagerId) {

      if (!checkValidFileViewerExtension(row.data.fileManager.fileExtension)) {

        this.toastr.warning('File viwer not support this file type.', 'View File');

        return;
      }

      const modalRef = this.modalService.open(FileViewerModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
      modalRef.componentInstance.allowedDownload = hasRequiredAuthority(["DOWCDC"]);
      modalRef.componentInstance.file = fileManager;
    }
  }

  deleteCustomerDocumentData(customerFileManagerId: string) {

    if(!customerFileManagerId || !this.customerId) return;

    this.spinner.show();

    this.customerFileManagerService.deleteData({ customerFileManagerIds: [customerFileManagerId] }).subscribe({

      next: (res: any) => {

        if ((res.success) ?? false) {

          this.toastr.success('File has been delete successfully!', 'Success');

          this.loadCustomerDocumentData(1, this.pageCustomerDocumentSize);
        }

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.toastr.error(err.message, 'Operation');

        this.spinner.hide();
      }
    });
  }

  newCustomerDocumentAction() {

    if (!this.permission.canPerformAction(["NEWCDC"])) return;

    const customer: CustomerSelection = {

      customerId: this.customerData.customerId,
      username: this.customerData.username,
      accountNumber: this.customerData.accountNumber,
      fullName: this.customerData.fullName,
      customerName: this.customerData.customerName,
    }

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerDocument(customer.accountNumber, customer.customerName ?? customer.accountNumber, { customer }));
  }

  searchCustomerDocumentAction() {

    if (!this.permission.canPerformAction(["LSTCDC"])) return;

    this.loadCustomerDocumentData(1, this.pageCustomerDocumentSize);
  }

  paramsCustomerDocument() {

    return {

      search: this.searchCustomerDocument?.trim() ?? null,
      customerId: this.customerId ?? null,
      activeStatus: 1,
      enableStatus: 1,
      requestFields: ["activeStatus", "enableStatus", "fileDescription", "fileManager"],
      sorting: [
        {
          field: 'createdAt',
          status: 'asc'
        }
      ]
    };
  }

  loadCustomerDocumentData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowCustomerDocumentData = [];

    this.customerFileManagerService.loadData(this.paramsCustomerDocument(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.totalCustomerDocument = res.total;
        this.currentCustomerDocumentPage = res.currentPage;
        this.lastCustomerDocumentPage = res.lastPage;
        this.perCustomerDocumentPage = res.perPage;
        this.firstCustomerDocumentRowIndex = ((this.currentCustomerDocumentPage - 1) * this.perCustomerDocumentPage) + ((data.length > 0) ? 1 : 0);
        this.lastCustomerDocumentRowIndex = ((this.currentCustomerDocumentPage - 1) * this.perCustomerDocumentPage) + data.length;
        this.rowCustomerDocumentData = data.map(item => ({ ...item, allowedEdit: true }));

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

  pageCustomerDocumentSizeChanged(pageSize: number) { this.pageCustomerDocumentSize = pageSize; }

  goToFirstCustomerDocument(event: any) { this.loadCustomerDocumentData(1, this.pageCustomerDocumentSize); }

  goToPreviousCustomerDocument(event: any) { this.loadCustomerDocumentData(this.currentCustomerDocumentPage - 1, this.pageCustomerDocumentSize); }

  goToNextCustomerDocument(event: any) { this.loadCustomerDocumentData(this.currentCustomerDocumentPage + 1, this.pageCustomerDocumentSize); }

  goToLastCustomerDocument(event: any) { this.loadCustomerDocumentData(this.lastCustomerDocumentPage, this.pageCustomerDocumentSize); }
  // #endregion CustomerDocumentListing

  // #region CustomerAddressListing
  deleteCustomerAddressData(customerAdddressId: string) {

    if(!customerAdddressId || !this.customerId) return;

    this.spinner.show();

    this.customerAddressService.deleteData({ customerId: this.mainData.data.customerId, customerAddressIds: [customerAdddressId] }).subscribe({

      next: (res: any) => {

        if ((res.success) ?? false) {

          this.toastr.success('Customer address deleted successfully!', 'Success');

          this.loadCustomerAddressData(1, this.pageCustomerAddressSize);
        }

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, 'Operation');
      }
    });
  }

  newCustomerAddressAction() {

    if (!this.permission.canPerformAction(["NEWCAD"])) return;

    const customer: CustomerSelection = {

      customerId: this.customerData.customerId,
      username: this.customerData.username,
      accountNumber: this.customerData.accountNumber,
      fullName: this.customerData.fullName,
      customerName: this.customerData.customerName,
    }

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerAddress(customer.username, customer.customerName ?? customer.username, { customer }));
  }

  refreshQuotationAction() {

    this.loadQuotationData(1);
  }

  newQuotationAction() {

    if (!this.permission.canPerformAction(["NEWQTT"])) return;


    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.quotation());
  }

  searchCustomerAddressAction() {

    if (!this.permission.canPerformAction(["LSTCAD"])) return;

    this.loadCustomerAddressData(1, this.pageCustomerAddressSize);
  }

  paramsCustomerAddress() {

    return {

      search: this.searchCustomerAddress?.trim() ?? null,
      customerId: this.customerId ?? null,
      activeStatus: 1,
      enableStatus: 1,
      requestFields: ["activeStatus", "enableStatus"],
      sorting: [
        {
          field: 'createdAt',
          status: 'asc'
        }
      ]
    };
  }

  loadCustomerAddressData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowCustomerAddressData = [];

    this.customerAddressService.loadData(this.paramsCustomerAddress(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.totalCustomerAddress = res.total;
        this.currentCustomerAddressPage = res.currentPage;
        this.lastCustomerAddressPage = res.lastPage;
        this.perCustomerAddressPage = res.perPage;
        this.firstCustomerAddressRowIndex = ((this.currentCustomerAddressPage - 1) * this.perCustomerAddressPage) + ((data.length > 0) ? 1 : 0);
        this.lastCustomerAddressRowIndex = ((this.currentCustomerAddressPage - 1) * this.perCustomerAddressPage) + data.length;
        this.rowCustomerAddressData = data.map(item => ({ ...item, allowedEdit: true }));

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

  pageCustomerAddressSizeChanged(pageSize: number) { this.pageCustomerAddressSize = pageSize; }

  goToFirstCustomerAddress(event: any) { this.loadCustomerAddressData(1, this.pageCustomerAddressSize); }

  goToPreviousCustomerAddress(event: any) { this.loadCustomerAddressData(this.currentCustomerAddressPage - 1, this.pageCustomerAddressSize); }

  goToNextCustomerAddress(event: any) { this.loadCustomerAddressData(this.currentCustomerAddressPage + 1, this.pageCustomerAddressSize); }

  goToLastCustomerAddress(event: any) { this.loadCustomerAddressData(this.lastCustomerAddressPage, this.pageCustomerAddressSize); }
  // #endregion CustomerAddressListing
  protected readonly maxBillNumberLength = MAX_BILL_NUMBER_LENGTH;
}
