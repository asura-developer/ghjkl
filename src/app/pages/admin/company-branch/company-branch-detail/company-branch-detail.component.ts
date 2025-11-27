import {Component, ViewChild} from '@angular/core';
import {FormGroupDirective} from '@angular/forms';
import {CompanyBranchService} from '../company-branch.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgbModal, NgbTypeaheadSelectItemEvent} from '@ng-bootstrap/ng-bootstrap';
import {SubCompanyModalComponent} from '../../sub-company/sub-company-modal/sub-company-modal.component';
import {ToastrService} from 'ngx-toastr';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {
  CompanyBranchTypeModalComponent
} from '../../company-branch-type/company-branch-type-modal/company-branch-type-modal.component';
import {NgxSpinnerService} from 'ngx-spinner';
import {dateTimeConversion} from 'src/app/core/helpers/app-helpers';
import {
  CompanyBranchCurrencyModalComponent
} from '../../company-branch-currency/company-branch-currency-modal/company-branch-currency-modal.component';
import {CompanyBranchTypeSelection, SubCompany} from 'src/app/data/models/company.model';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {SubCompanyService} from '../../sub-company/sub-company.service';
import {CompanyBranchTypeService} from '../../company-branch-type/company-branch-type.service';
import {
  CommuneSelection,
  CountrySelection,
  DistrictSelection,
  LocationSelection,
  ProvinceSelection,
  VillageSelection
} from 'src/app/data/models/location.model';
import {CommuneModalComponent} from 'src/app/pages/app/location/commune-modal/commune-modal.component';
import {DistrictModalComponent} from 'src/app/pages/app/location/district-modal/district-modal.component';
import {ProvinceModalComponent} from 'src/app/pages/app/location/province-modal/province-modal.component';
import {CountryModalComponent} from 'src/app/pages/app/location/country-modal/country-modal.component';
import {LocationService} from 'src/app/pages/app/location/location.service';
import {FileManager} from 'src/app/data/models/file-manager.model';
import {AspectRatio} from 'src/app/data/models/enums/aspect-ratio.enum';
import {NgxPhotoEditorService} from 'ngx-photo-editor';
import {TitleLanguageModalComponent} from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import {
  CompanyBranchPaymentMethodModalComponent
} from '../../company-branch-payment-method/company-branch-payment-method-modal/company-branch-payment-method-modal.component';
import {Branch} from 'src/app/data/models/branch.model';
import lodash from 'lodash';
import {
  CompanyBranchPaymentGatewayModalComponent
} from '../../company-branch-payment-gateway/company-branch-payment-gateway-modal/company-branch-payment-gateway-modal.component';
import {GmtTimezoneSelection} from 'src/app/data/models/timezone.model';
import {TimezoneService} from '../../timezone/timezone.service';
import {GmtTimezoneModalComponent} from '../../timezone/gmt-timezone-modal/gmt-timezone-modal.component';
import {
  MAX_CODE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_PHONE_LENGTH,
  MAX_TITLE_LENGTH
} from 'src/app/data/models/constants/app-default-value.const';
import {PermissionService} from 'src/app/data/services/permission.service';
import {VillageModalComponent} from 'src/app/pages/app/location/village-modal/village-modal.component';
import {
  LocationSelectModalComponent
} from 'src/app/pages/app/location/location-select-modal/location-select-modal.component';
import {OneColumnDef, OneGridApi, OneGridReadyEvent, OneRowNode} from "../../../../one-grid";

@Component({
  selector: 'app-company-branch-detail',
  templateUrl: './company-branch-detail.component.html',
  styleUrls: ['./company-branch-detail.component.scss']
})
export class CompanyBranchDetailComponent {

  @ViewChild('f') f: FormGroupDirective;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  operationStatus?: number;
  mainData?: any;
  branchData?: Branch;
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxPhoneLength = MAX_PHONE_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  company?: any = {};
  branchId?: string;
  branchCode?: string;
  branchTitle?: string;

  // Address
  branchImage?: FileManager;
  imageUploadRatio: AspectRatio = AspectRatio.RATIO_16_9;
  photoEditorConfig: any = {
    mask: true,
    autoCropArea: 1,
    viewMode: 1,
    aspectRatio: this.imageUploadRatio,
    imageQuality: 100,
    imageSmoothingQuality: 'high',
    hideModalHeader: false,
    applyBtnText: 'Submit',
    closeBtnText: 'Cancel'
  };

  checkPointContactPerson?: string;
  checkPointContactPhone?: string;
  branchAddress?: string;
  mapLocation?: string;
  postalCode?: string;

  activeAt?: any;
  expireAt?: any;
  enableStatus?: number;
  createdBy?: any;

  // Typeahead
  companyBranchTypeId: string;
  companyBranchType: CompanyBranchTypeSelection = {};
  companyBranchTypeTypeaheadSearching: boolean =  false;

  subCompanyId: any;
  subCompany: SubCompany = {};
  subCompanyTypeaheadSearching =  false;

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

  gmtTimezoneId: string;
  gmtTimezone: GmtTimezoneSelection = {};
  gmtTimezoneTypeaheadSearching = false;

  // Tab Active
  isTabAddressActive: boolean = false;
  isTabCurrencyActive:boolean = false;
  isTabPaymentMethodActive: boolean = false;
  isTabPaymentGatewayActive: boolean = false;

  public context: any;
  private branchCurrencyGridApi: OneGridApi<any>;
  private branchPaymentMethodGridApi: OneGridApi<any>;
  private branchPaymentGatewayGridApi: OneGridApi<any>;

  rowBranchCurrencyData?: any[];
  rowBranchPaymentMethodData?: any[];
  rowBranchPaymentGatewayData?: any[];

  deletedBranchCurrencyIds?: string[];
  deletedBranchPaymentMethodIds?: string[];
  deletedBranchPaymentGatewayIds?: string[];

  searchBranchCurrency?: string;
  searchBranchPaymentMethod?: string;
  searchBranchPaymentGateway?: string;

  protected defaultColumnDef: OneColumnDef<any> = {
    sortable: false,
    editable: false,
    minWidth: 60,
    maxWidth: 220,
    alignContent: 'left',
    checkboxSelection: false,
    headerCheckboxSelection: false,
    suppressHeaderMenuButton: true,
  };

  public columnBranchCurrencyDefs: OneColumnDef<any>[] = [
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
      headerName: 'Primary',
      maxWidth: 62,
      minWidth: 62,
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'currencyCode',
      headerName: 'Code',
      minWidth: 80,
      maxWidth: 80,
    },
    {
      field: 'currencySymbol',
      headerName: 'Symbol',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'rateBuyIn',
      headerName: 'Rate Buy In',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'rateCrossBuyIn',
      headerName: 'Rate Cross Buy In',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'rateCrossSaleOut',
      headerName: 'Rate Cross Sale Out',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'rateExchange',
      headerName: 'Rate Exchange',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'rateSaleOut',
      headerName: 'Rate Sale Out',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 88,
      minWidth: 88,
      cellRendererParams: { deleteButtonStatus: 1 },
    },
  ];

  public columnBranchPaymentMethodDefs: OneColumnDef<any>[] = [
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
      headerName: 'Primary',
      maxWidth: 100,
      minWidth: 100,
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'systemPaymentMethodCode',
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'paymentMethodTitle',
      headerName: 'Title',
      minWidth: 360,
      maxWidth: 360,
    },
    {
      field: 'action',
      headerName: 'Action',
      maxWidth: 88,
      minWidth: 88,
      cellRendererParams: { deleteButtonStatus: 1 },
    },
  ];

  public columnBranchPaymentGatewayDefs: OneColumnDef<any>[] = [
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
      headerName: 'Primary',
      maxWidth: 100,
      minWidth: 100,
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'systemPaymentGatewayCode',
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'paymentGatewayTitle',
      headerName: 'Title',
      minWidth: 360,
      maxWidth: 360,
    },
    {
      field: 'action',
      headerName: 'Action',
      maxWidth: 88,
      minWidth: 88,
      cellRendererParams: { deleteButtonStatus: 1 },
    },
  ];

  constructor(
    private companyBranchService: CompanyBranchService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private subCompanyService: SubCompanyService,
    private companyBranchTypeService: CompanyBranchTypeService,
    private locationService: LocationService,
    private photoEditorService: NgxPhotoEditorService,
    private timezoneService: TimezoneService,
    private permission: PermissionService
  ){
    this.mainData = this;
    this.context = { componentParent: this };
  }

  ngOnInit(): void {

    if (this.mainData && this.mainData.data) { // OPERATION

      if(this.mainData.data.branchId ?? null) { // LOAD DETAIL
        //
        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.branchId ?? null);
      }
    }
    else { // NEW

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  onBranchCurrencyGridReady(params: OneGridReadyEvent<any>) {

    this.branchCurrencyGridApi = params.api;
  }

  onBranchPaymentMethodGridReady(params: OneGridReadyEvent<any>) {

    this.branchPaymentMethodGridApi = params.api;
  }

  onBranchPaymentGatewayGridReady(params: OneGridReadyEvent<any>) {

    this.branchPaymentGatewayGridApi = params.api;
  }

  updatedAllGridRenderer() {

    // this.updatedBranchCurrencyGridRenderer();
    // this.updatedBranchPaymentMethodGridRenderer();
    /*// this.updatedBranchPaymentGatewayGridRenderer();*/
  }

  updatedBranchCurrencyGridRenderer(): void {

    this.branchCurrencyGridApi.setRowData(this.rowBranchCurrencyData);

    this.branchCurrencyGridApi.forEachNode((rowNode: OneRowNode) => {
      rowNode.setSelected(rowNode.data.primaryStatus === 1 ? true : false);
    });

  }

  updatedBranchPaymentMethodGridRenderer(): void {
    if (!this.branchPaymentMethodGridApi) return;

    this.branchPaymentMethodGridApi.setRowData(this.rowBranchPaymentMethodData);

    this.branchPaymentMethodGridApi.forEachNode((rowNode: OneRowNode) => {
      rowNode.setSelected(rowNode.data.primaryStatus === 1 ? true : false);
    });

  }

  updatedBranchPaymentGatewayGridRenderer(): void {

    this.branchPaymentGatewayGridApi.setRowData(this.rowBranchPaymentGatewayData);

    this.branchPaymentGatewayGridApi.forEachNode((rowNode: OneRowNode) => {

      rowNode.setSelected(rowNode.data.primaryStatus === 1 ? true : false);
    });

  }

  onBranchCurrencySelectionChanged(event: any) {

    const selectedBranchCurrency = this.branchCurrencyGridApi.getRowDataSelected();

    if (selectedBranchCurrency && selectedBranchCurrency.length === 1) {

      const { currencyId } = selectedBranchCurrency[0];

      this.rowBranchCurrencyData.forEach(row => row.primaryStatus = row.currencyId === currencyId ? 1 : 0);
    }
  }

  onBranchPaymentMethodSelectionChanged(event: any) {

    const selectedBranchPaymentMethod = this.branchPaymentMethodGridApi.getRowDataSelected();

    if (selectedBranchPaymentMethod && selectedBranchPaymentMethod.length === 1) {

      const { companyPaymentMethodId } = selectedBranchPaymentMethod[0];

      this.rowBranchPaymentMethodData.forEach(row => row.primaryStatus = row.companyPaymentMethodId === companyPaymentMethodId ? 1 : 0);
    }
  }

  onBranchPaymentGatewaySelectionChanged(event: any) {

    const selectedBranchPaymentGateway = this.branchPaymentGatewayGridApi.getRowDataSelected();

    if (selectedBranchPaymentGateway && selectedBranchPaymentGateway.length === 1) {

      const { companyPaymentGatewayId } = selectedBranchPaymentGateway[0];

      this.rowBranchPaymentGatewayData.forEach(row => row.primaryStatus = row.companyPaymentGatewayId === companyPaymentGatewayId ? 1 : 0);
    }
  }

  onFilterSearchBranchCurrencyChanged() {


    this.branchCurrencyGridApi.setQuickFilter(this.searchBranchCurrency);
  }

  onFilterSearchBranchPaymentMethodChanged() {


    this.branchPaymentMethodGridApi.setQuickFilter(this.searchBranchPaymentMethod);
  }

  onFilterSearchBranchPaymentGatewayChanged() {
    this.branchPaymentGatewayGridApi.setQuickFilter(this.searchBranchPaymentGateway);
  }

  selectBranchCurrency() {

    const modalRef = this.modalService.open(CompanyBranchCurrencyModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.multipleSelected = true;
    modalRef.componentInstance.excludeCurrencyIds = this.rowBranchCurrencyData && this.rowBranchCurrencyData.length > 0
      ? this.rowBranchCurrencyData.map(ccy => ccy.currencyId) : [];

    modalRef.result.then((result) => {

      if (this.rowBranchCurrencyData && this.rowBranchCurrencyData.length > 0) {

        const exsitPrimaryStatus = this.rowBranchCurrencyData.some(row => row.primaryStatus === 1);

        let newCompanyBranchCurrencies: any[] = lodash.differenceBy((result.currencies ?? []).map(item => ({ ...item, branchCurrencyId: null, primaryStatus: 0 })), this.rowBranchCurrencyData, 'currencyId');

        if (newCompanyBranchCurrencies && newCompanyBranchCurrencies.length > 0) {

          this.rowBranchCurrencyData = lodash.concat(this.rowBranchCurrencyData, newCompanyBranchCurrencies);

          if (!exsitPrimaryStatus) this.rowBranchCurrencyData[0].primaryStatus = 1;
        }
      } else {

        this.rowBranchCurrencyData = (result.currencies ?? []).map(item => ({ ...item, branchCurrencyId: null, primaryStatus: 0 }));

        if (this.rowBranchCurrencyData && this.rowBranchCurrencyData.length > 0) this.rowBranchCurrencyData[0].primaryStatus = 1;

      }
      this.updatedAllGridRenderer();

      setTimeout(() => this.updatedBranchCurrencyGridRenderer());

    }, () => { });
  }

  selectBranchPaymentMethod() {

    const modalRef = this.modalService.open(CompanyBranchPaymentMethodModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.multipleSelected = true;
    modalRef.componentInstance.excludeCompanyPaymentMethodIds = this.rowBranchPaymentMethodData && this.rowBranchPaymentMethodData.length > 0
      ? this.rowBranchPaymentMethodData.map(row => row.companyPaymentMethodId) : [];

    modalRef.result.then((result) => {

      if (this.rowBranchPaymentMethodData && this.rowBranchPaymentMethodData.length > 0) {

        const existPrimaryStatus = this.rowBranchPaymentMethodData.some(row => row.primaryStatus === 1);

        let newBranchPaymentMethods: any[] = lodash.differenceBy((result.branchPaymentMethods ?? []).map(item => ({ ...item, branchPaymentMethodId: null, primaryStatus: 0 })), this.rowBranchPaymentMethodData, 'companyPaymentMethodId');

        if (newBranchPaymentMethods && newBranchPaymentMethods.length > 0) {

          this.rowBranchPaymentMethodData = lodash.concat(this.rowBranchPaymentMethodData, newBranchPaymentMethods);

          if (!existPrimaryStatus) this.rowBranchPaymentMethodData[0].primaryStatus = 1;

        }
      } else {

        this.rowBranchPaymentMethodData = (result.branchPaymentMethods ?? []).map(item => ({ ...item, branchPaymentMethodId: null, primaryStatus: 0 }));

        if (this.rowBranchPaymentMethodData && this.rowBranchPaymentMethodData.length > 0) this.rowBranchPaymentMethodData[0].primaryStatus = 1;
      }
      this.updatedAllGridRenderer();

      setTimeout(() => this.updatedBranchPaymentMethodGridRenderer());

    }, () => { });
  }

  selectBranchPaymentGateway() {

    const modalRef = this.modalService.open(CompanyBranchPaymentGatewayModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.multipleSelected = true;
    modalRef.componentInstance.excludeCompanyPaymentGatewayIds = this.rowBranchPaymentGatewayData && this.rowBranchPaymentGatewayData.length > 0
      ? this.rowBranchPaymentGatewayData.map(row => row.companyPaymentGatewayId) : [];

    modalRef.result.then((result) => {

      if (this.rowBranchPaymentGatewayData && this.rowBranchPaymentGatewayData.length > 0) {

        const existPrimaryStatus = this.rowBranchPaymentGatewayData.some(row => row.primaryStatus === 1);

        let newBranchPaymentGateways: any[] = lodash.differenceBy((result.branchPaymentGateways ?? []).map(item => ({ ...item, branchPaymentGatewayId: null, primaryStatus: 0 })), this.rowBranchPaymentGatewayData, 'companyPaymentGatewayId');

        if (newBranchPaymentGateways && newBranchPaymentGateways.length > 0) {

          this.rowBranchPaymentGatewayData = lodash.concat(this.rowBranchPaymentGatewayData, newBranchPaymentGateways);

          if (!existPrimaryStatus) this.rowBranchPaymentGatewayData[0].primaryStatus = 1;
        }
      } else {

        this.rowBranchPaymentGatewayData = (result.branchPaymentGateways ?? []).map(item => ({ ...item, barnchPaymentGatewayId: null, primaryStatus: 0 }));

        if (this.rowBranchPaymentGatewayData && this.rowBranchPaymentGatewayData.length > 0) this.rowBranchPaymentGatewayData[0].primaryStatus = 1;
      }
      this.updatedAllGridRenderer();

      setTimeout(() => this.updatedBranchPaymentGatewayGridRenderer());

    }, () => { });
  }

  //#region companyBranchTypeTypeahead
  resetCompanyBranchTypeSelection() {

    this.companyBranchType = {};
    this.companyBranchTypeId = null;
    this.selectItemCompanyBranchTypeChanged(null);
  }

  selectItemCompanyBranchTypeChanged(result: NgbTypeaheadSelectItemEvent) {

    const selectedCompanyBranchType: CompanyBranchTypeSelection = result?.item;
    this.setCompanyBranchType(selectedCompanyBranchType ?? {});
    this.companyBranchTypeId = selectedCompanyBranchType && selectedCompanyBranchType.companyBranchTypeId ? selectedCompanyBranchType.companyBranchTypeId : undefined;
  }

  typeaheadSetCompanyBranchType: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => (this.companyBranchTypeTypeaheadSearching = true)),
    switchMap((term) => {

      if(term.trim() === '') {

        this.companyBranchTypeTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyBranchTypeService.loadModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.companyBranchTypeTypeaheadSearching = false),
  );

  focusoutCompanyBranchType() { this.refillCompanyBranchType(); }

  refillCompanyBranchType() {

    let companyBranchType = this.companyBranchType ?? {};
    this.companyBranchType = {};

    setTimeout(() => { this.companyBranchType = companyBranchType; });
  }

  buttonSelectCompanyBranchTypeClicked() {

    const modalRef = this.modalService.open(CompanyBranchTypeModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedCompanyBranchType: CompanyBranchTypeSelection = result?.companyBranchType;

      if (selectedCompanyBranchType && selectedCompanyBranchType.companyBranchTypeId) {

        this.setCompanyBranchType(selectedCompanyBranchType);
        this.companyBranchTypeId = selectedCompanyBranchType.companyBranchTypeId;
      }
    }, () => {});

  }

  setCompanyBranchType(companyBranchType: CompanyBranchTypeSelection){

    if (companyBranchType && this.companyBranchType.companyBranchTypeId != companyBranchType.companyBranchTypeId) {

      this.companyBranchType = companyBranchType ?? {};

    } else {

      this.refillCompanyBranchType();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion companyBranchTypeTypeahead

  //#region subCompanyTypeahead
  resetSubCompanySelection() {

    this.subCompany = {};
    this.subCompanyId = null;
    this.selectItemSubCompanyChanged(null);
  }

  selectItemSubCompanyChanged(result: NgbTypeaheadSelectItemEvent) {

    const selectedSubCompany = result?.item;
    this.setSubCompany(selectedSubCompany ?? {});
    this.subCompanyId = selectedSubCompany && selectedSubCompany.subCompanyId ? selectedSubCompany.subCompanyId : undefined;
  }

  typeAheadSetSubCompany: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.subCompanyTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.subCompanyTypeaheadSearching = false;

        return of([]);
      }
      return term.trim().length > 0 ? this.subCompanyService.loadModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.subCompanyTypeaheadSearching = false),
  );

  focusoutSubCompany() {this.refillSubCompany(); }

  refillSubCompany() {

    let subCompany = this.subCompany ?? {};

    this.subCompany = {};

    setTimeout(() => { this.subCompany = subCompany; });
  }

  buttonSelectSubCompanyClicked() {

    const modalRef = this.modalService.open(SubCompanyModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedSubCompany = result?.subCompany;

      if (selectedSubCompany && selectedSubCompany.subCompanyId) {

        this.setSubCompany(selectedSubCompany);

        this.subCompanyId = selectedSubCompany.subCompanyId;
      }
    }, () => {});

  }

  setSubCompany(subCompany: SubCompany){

    if (subCompany && this.subCompany.subCompanyId != subCompany.subCompanyId) {

      this.subCompany = subCompany ?? {};

    } else {

      this.refillSubCompany();
    }
    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion subCompanyTypeahead

  // #region CountryTypeahead
  resetCountrySelection(): void {

    this.countryId = null;
    this.country = {};
    this.selectItemCountryChanged(null);
    this.resetProvinceSelection();
    this.resetDistrictSelection();
    this.resetCommuneSelection();
  }

  typeaheadSetCountry: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.countryTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.countryTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), excludeCountryIds: this.context.countryId ? [this.context.countryId] : [] };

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

    }, () => {});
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
  }

  typeaheadSetProvince: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.provinceTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.provinceTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), countryIds: this.country.countryId ? [this.country.countryId] : [], excludeProvinceIds: this.province.provinceId ? [this.province.provinceId] : [] };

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

    }, () => {});
  }

  setProvince(province: ProvinceSelection): void {

    if (province && this.province.provinceId !== province.provinceId) {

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
  }

  typeaheadSetDistrict: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.districtTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.districtTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), provinceIds: this.province.provinceId ? [this.province.provinceId]: [], excludeDistrictIds: this.district.districtId ? [this.district.districtId] : [] };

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

    modalRef.componentInstance.provinceIds = this.province.provinceId ? [this.province.provinceId] : [];
    modalRef.componentInstance.excludeDistrictIds = this.district.districtId ? [this.district.districtId] : [];
    modalRef.result.then((result) => {

      const selectedDistrict: DistrictSelection = result?.district;

      if (selectedDistrict && selectedDistrict.districtId) {

        this.setDistrict(selectedDistrict);

        this.districtId = selectedDistrict.districtId;
      }

    }, () => {});
  }

  setDistrict(district: DistrictSelection): void {

    if (district && this.district.districtId !== district.districtId) {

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
  }

  typeaheadSetCommune: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.communeTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.communeTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), districtIds: this.district.districtId ? [this.district.districtId] : [], excludeCommuneIds: this.commune.communeId ? [this.commune.communeId] : [] };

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

    modalRef.componentInstance.districtIds = this.district?.districtId ? [this.district?.districtId] : [];
    modalRef.componentInstance.excludeCommuneIds = this.commune.communeId ? [this.commune.communeId] : [];
    modalRef.result.then((result) => {

      const selectedCommune: CommuneSelection = result?.commune;

      if (selectedCommune && selectedCommune.communeId) {

        this.setCommune(selectedCommune);

        this.communeId = selectedCommune.communeId;
      }

    }, () => {});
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
      const params = { search: term.trim(), communeIds: this.commune.communeId ? [this.commune.communeId] : [], excludeVillageIds: this.village.villageId ? [this.village.villageId] : [] };

      return term.trim().length > 0 ? this.locationService.loadVillageTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.villageTypeaheadSearching = false),
  );

  selectItemVillageChanged(result: any): void {

    const selectedVillage: VillageSelection = result?.item;

    this.setVillage(selectedVillage ?? {});

    this.villageId = selectedVillage && selectedVillage.villageId ? selectedVillage.villageId : undefined;
  }

  focusoutVillage(): void {

    this.refillVillage();
  }

  refillVillage(): void {

    const village: VillageSelection = this.village ?? {};
    this.village = {};
    setTimeout(() => { this.village = village; });
  }

  buttonSelectVillageClicked(): void {

    const modalRef = this.modalService.open(VillageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.communeIds = this.commune.communeId ? [this.commune.communeId] : [];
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

  // #region GmtTimezoneTypeahead
  resetGmtTimezoneSelection(): void {

    this.gmtTimezoneId = null;
    this.gmtTimezone = {};
    this.selectItemGmtTimezoneChanged(null);
  }

  typeaheadSetGmtTimezone: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.gmtTimezoneTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.gmtTimezoneTypeaheadSearching = false;

        return of([]);
      }
      return term.trim().length > 0 ? this.timezoneService.loadGmtModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.gmtTimezoneTypeaheadSearching = false),
  );

  selectItemGmtTimezoneChanged(result: any) {

    const selectedGmtTimezone: GmtTimezoneSelection = result?.item;
    this.setGmtTimezone(selectedGmtTimezone ?? {});
    this.gmtTimezoneId = selectedGmtTimezone && selectedGmtTimezone.gmtTimezoneId ? selectedGmtTimezone.gmtTimezoneId : undefined;
  }

  focusoutGmtTimezone(): void { this.refillGmtTimezone(); }

  refillGmtTimezone(): void {

    const gmtTimezone: GmtTimezoneSelection = this.gmtTimezone ?? {};
    this.gmtTimezone = {};
    setTimeout(() => { this.gmtTimezone = gmtTimezone; });
  }

  buttonSelectGmtTimezoneClicked(): void {

    const modalRef = this.modalService.open(GmtTimezoneModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedGmtTimezone: GmtTimezoneSelection = result?.gmtTimezone;

      if (selectedGmtTimezone && selectedGmtTimezone.gmtTimezoneId) {

        this.setGmtTimezone(selectedGmtTimezone);

        this.gmtTimezoneId = selectedGmtTimezone.gmtTimezoneId;
      }
    }, () => {});
  }

  setGmtTimezone(gmtTimezone: GmtTimezoneSelection): void {

    gmtTimezone && this.gmtTimezone?.gmtTimezoneId != gmtTimezone?.gmtTimezoneId ? this.gmtTimezone = gmtTimezone ?? {} : this.refillGmtTimezone();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion GmtTimezoneTypeahead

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

    this.isTabAddressActive = event.nextId === 2;
    this.isTabCurrencyActive = event.nextId === 3;
    this.isTabPaymentMethodActive = event.nextId === 4;
    this.isTabPaymentGatewayActive = event.nextId === 5;
  }

  rowActionDeleted(row: any) {

    const rowIndex = row.rowIndex;

    const isRemovedRowActive = row.data.primaryStatus === 1 ? true : false;

    const { currencyId, companyPaymentMethodId, companyPaymentGatewayId } = row.data;

    if (rowIndex >= 0 && currencyId && this.isTabCurrencyActive) {

      const branchCurrencyId = this.rowBranchCurrencyData[rowIndex]?.branchCurrencyId ?? null;

      if (branchCurrencyId) this.deletedBranchCurrencyIds.push(branchCurrencyId);

      this.rowBranchCurrencyData.splice(rowIndex, 1);

      if (this.rowBranchCurrencyData.length === 1 || isRemovedRowActive) {

        if (this.rowBranchCurrencyData.length > 0) this.rowBranchCurrencyData[0].primaryStatus = 1;
      }

      this.updatedBranchCurrencyGridRenderer();

    } else if(rowIndex >= 0 && companyPaymentMethodId && this.isTabPaymentMethodActive) {

      const branchPaymentMethodId = this.rowBranchPaymentMethodData[rowIndex]?.branchPaymentMethodId ?? null;

      if (branchPaymentMethodId) this.deletedBranchPaymentMethodIds.push(branchPaymentMethodId);

      this.rowBranchPaymentMethodData.splice(rowIndex, 1);

      if (this.rowBranchPaymentMethodData.length === 1 || isRemovedRowActive) {

        if (this.rowBranchPaymentMethodData.length > 0) this.rowBranchPaymentMethodData[0].primaryStatus = 1;
      }

      this.updatedBranchPaymentMethodGridRenderer();

    } else if (rowIndex >= 0 && companyPaymentGatewayId && this.isTabPaymentGatewayActive) {

      const branchPaymentGatewayId = this.rowBranchPaymentGatewayData[rowIndex]?.branchPaymentGatewayId ?? null;

      if (branchPaymentGatewayId) this.deletedBranchPaymentGatewayIds.push(branchPaymentGatewayId);

      this.rowBranchPaymentGatewayData.splice(rowIndex, 1);

      if (this.rowBranchPaymentGatewayData.length === 1 || isRemovedRowActive) {

        if (this.rowBranchPaymentGatewayData.length > 0) this.rowBranchPaymentGatewayData[0].primaryStatus = 1;
      }

      this.updatedBranchPaymentGatewayGridRenderer();
    }
  }

  addTitleLanguageAction() {

    if (!this.branchId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.branchId;

    modalRef.componentInstance.moduleEndpoint = 'branch/branch-title';
  }

  newAction(event: any): void {

    if (!this.permission.canPerformAction(["NEWBRN"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyBranch());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVBRN"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLBRN"])) return;

    if (event.update) {

      this.allowedEdit  = true;
      this.notAllowEdit  = false;

    } else {

      this.allowedEdit  = false;
      this.notAllowEdit  = false;

      this.loadDetail(this.mainData.data.branchId ?? null, 0);
    }

    this.updatedAllGridRenderer();

    this.updatedBranchCurrencyGridRenderer();
    this.updatedBranchPaymentMethodGridRenderer();
    this.updatedBranchPaymentGatewayGridRenderer();
  }

  params() {

    const [latitude, longitude] = this.mapLocation?.split(',') || [];

    return {

      branchId: this.branchId ?? null,
      subCompanyId: this.subCompany?.subCompanyId ?? null,
      companyBranchTypeId: this.companyBranchType?.companyBranchTypeId ?? null,
      branchImageId: this.branchImage?.fileManagerId ?? null,
      countryId: this.country?.countryId ?? null,
      provinceId: this.province?.provinceId ?? null,
      districtId: this.district?.districtId ?? null,
      communeId: this.commune?.communeId ?? null,
      branchCode: this.branchCode ?? null,
      branchTitle: this.branchTitle ?? null,

      postalCode: this.postalCode ?? null,
      timezone: this.gmtTimezone.timezone ?? null,
      checkPointContactPerson: this.checkPointContactPerson ?? null,
      checkPointContactPhone: this.checkPointContactPhone ?? null,
      latitude:  Number(latitude?.trim()) || null,
      longitude: Number(longitude?.trim()) || null,
      branchAddress: this.branchAddress,

      activeAt: dateTimeConversion(this.activeAt, "00"),
      expireAt: this.expireAt? dateTimeConversion(this.expireAt, "59") : null,
      enableStatus: this.enableStatus ? 1 : 0,
      branchCurrencyStatus: this.isTabCurrencyActive,

      branchCurrencies: this.getBranchCurrencies(),
      branchPaymentMethods: this.getBranchPaymentMethods(),
      branchPaymentGateways: this.getBranchPaymentGateways(),
      deletedBranchCurrencyIds: this.deletedBranchCurrencyIds ? this.deletedBranchCurrencyIds : [],
      deletedBranchPaymentMethodIds: this.deletedBranchPaymentMethodIds  ? this.deletedBranchPaymentMethodIds : [],
      deletedBranchPaymentGatewayIds: this.deletedBranchPaymentGatewayIds ? this.deletedBranchPaymentGatewayIds : []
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
      this.companyBranchService.storeData(this.params()).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');
            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload?.branchId ?? null, this.operationStatus);

          } else {

            this.spinner.hide();
            this.toastr.error(res.message, 'Operation');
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

  loadDetail(branchId, status: number = 0) {

    if(branchId) {

      this.spinner.show();

      this.companyBranchService.loadDetail({ branchId }).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.branchData = res.payload;

            this.passData(this.branchData);

            if(status == 1 && this.branchCode){

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-BRANCH', this.tabMenuService.companyBranch(this.branchId, this.branchTitle ?? this.branchCode , this.branchData));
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

  branchImageChanged(file: File) {

    this.photoEditorService.open(file, this.photoEditorConfig).subscribe(data => {

      if (file && data?.file) {

        this.uploadFileImage(data.file);
      }
    });
  }

  uploadFileImage(file: File): void {

    if (file) {

      let form = new FormData();
      form.append('file', file, file.name);

      this.spinner.show();

      this.companyBranchService.uploadSingleImageForm(form).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            const data = res.payload;
            this.branchImage = data;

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

  passData(res: Branch) {

    this.subCompany = res?.subCompany ?? {};
    this.companyBranchType = res?.companyBranchType ?? {};
    this.branchImage = res?.branchImage ?? {};
    this.country = res?.country ?? {};
    this.province = res?.province ?? {};
    this.district = res?.district ?? {};
    this.commune = res?.commune ?? {};

    this.branchId = res?.branchId ?? null;
    this.branchCode = res?.branchCode ?? null;
    this.branchTitle = res?.branchTitle ?? null;
    this.postalCode = res?.postalCode ?? null;

    this.gmtTimezone = res?.gmtTimezone ?? null;
    this.checkPointContactPerson = res?.checkPointContactPerson ?? null;
    this.checkPointContactPhone = res?.checkPointContactPhone ?? null;
    this.mapLocation = res?.latitude && res?.longitude ? `${res?.latitude}, ${res?.longitude}` : null;
    this.branchAddress = res?.branchAddress ?? null;

    this.activeAt = res?.activeAt ?? null;
    this.expireAt = res?.expireAt ?? null;
    this.createdBy = res?.createdBy ?? null;
    this.enableStatus = res?.enableStatus ?? null;

    this.rowBranchCurrencyData = res?.branchCurrencies?.map(item => ({

      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      ...item
    })) ?? [];

    this.rowBranchPaymentMethodData = res?.branchPaymentMethods?.map(item => ({

      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      ...item
    })) ?? [];

    this.rowBranchPaymentGatewayData = res?.branchPaymentGateways?.map(item => ({

      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      ...item
    })) ?? [];

    this.deletedBranchCurrencyIds = [];
    this.deletedBranchPaymentMethodIds = [];
    this.deletedBranchPaymentGatewayIds = [];

    this.updatedAllGridRenderer()
    this.saved = false;
  }

  getBranchCurrencies() {

    return this.rowBranchCurrencyData?.map(row => ({

      branchCurrencyId: row.branchCurrencyId,
      currencyId: row.currencyId,
      primaryStatus: row.primaryStatus
    })) ?? [];
  }

  getBranchPaymentMethods() {

    return this.rowBranchPaymentMethodData?.map(row => ({

      branchPaymentMethodId: row.branchPaymentMethodId,
      companyPaymentMethodId: row.companyPaymentMethodId,
      primaryStatus: row.primaryStatus
    })) ?? [];
  }

  getBranchPaymentGateways() {

    return this.rowBranchPaymentGatewayData?.map(row => ({

      branchPaymentGatewayId: row.branchPaymentGatewayId,
      companyPaymentGatewayId: row.companyPaymentGatewayId,
      primaryStatus: row.primaryStatus
    })) ?? [];
  }
}
