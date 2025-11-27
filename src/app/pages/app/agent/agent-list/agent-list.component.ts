import {Component, HostListener, TemplateRef} from '@angular/core';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {AgentService} from '../agent.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {
  CommuneSelection,
  CountrySelection,
  DistrictSelection,
  ProvinceSelection,
  VillageSelection
} from 'src/app/data/models/location.model';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {LocationService} from '../../location/location.service';
import {CountryModalComponent} from '../../location/country-modal/country-modal.component';
import {ProvinceModalComponent} from '../../location/province-modal/province-modal.component';
import {DistrictModalComponent} from '../../location/district-modal/district-modal.component';
import {CommuneModalComponent} from '../../location/commune-modal/commune-modal.component';
import {VillageModalComponent} from '../../location/village-modal/village-modal.component';
import lodash from 'lodash';
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";

@Component({
  selector: 'app-agent-list',
  templateUrl: './agent-list.component.html',
  styleUrl: './agent-list.component.scss'
})
export class AgentListComponent {

  private gridApi!: OneGridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;

  search?: string;
  agentCode?: string;
  agentCodes: string[] = [];
  agentName?: string;
  contactName?: string;
  contactPhone?: string;
  email?: string;
  faxNumber?: string;
  vatTin?: string;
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

  defaultColumnDef: OneColumnDef<any> = {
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

  public columnDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      editable: false,
      valueGetter(params) {
        return params.rowIndex + 1;
      },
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
      field: "agentCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "agentName",
      headerName: 'Agent Name',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: "vatTin",
      headerName: 'VAT TIN',
      minWidth: 60,
      maxWidth: 60,
    },
    {
      field: "country.countryTitle",
      headerName: 'Country',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: "province.provinceTitle",
      headerName: 'Province',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: "district.districtTitle",
      headerName: 'District',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: "commune.communeTitle",
      headerName: 'Commune',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: "village.villageTitle",
      headerName: 'Village',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'activeStatus',
      headerName: 'Active',
      maxWidth: 80,
      minWidth: 80,
    },
    {
      field: 'enableStatus',
      headerName: 'Enable',
      maxWidth: 80,
      minWidth: 80,
    },
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;

  constructor(
    private agentService: AgentService,
    private tabMenuService: TabMenuService,
    private spinner: NgxSpinnerService,
    private modalService: NgbModal,
    private offcanvasService: NgbOffcanvas,
    private permission: PermissionService,
    private toastr: ToastrService,
    private locationService: LocationService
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
      const params = {search: term.trim(), excludeCountryIds: this.country.countryId ? [this.country.countryId] : []};

      return term.trim().length > 0 ? this.locationService.loadCountryTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.countryTypeaheadSearching = false),
  );

  selectItemCountryChanged(result: any) {

    const selectedCountry: CountrySelection = result?.item;

    this.setCountry(selectedCountry ?? {});

    this.countryId = selectedCountry && selectedCountry.countryId ? selectedCountry.countryId : undefined;
  }

  focusoutCountry() {
    this.refillCountry();
  }

  refillCountry() {

    let country = this.country ?? {};
    this.country = {};
    setTimeout(() => {
      this.country = country;
    });
  }

  buttonSelectCountryClicked() {

    const modalRef = this.modalService.open(CountryModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.excludeCountryIds = this.country.countryId ? [this.country.countryId] : [];
    modalRef.result.then((result) => {

      const country: CountrySelection = result?.country;
      const selectedCountry: CountrySelection = country;

      if (selectedCountry && selectedCountry.countryId) {

        this.setCountry(selectedCountry);

        this.countryId = selectedCountry.countryId;
      }

    }, () => {
    });
  }

  setCountry(country: CountrySelection) {

    if (country && this.country.countryId != country.countryId) {

      this.country = country ?? {};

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
      const params = {search: term.trim(), countryIds: this.country.countryId ? [this.country.countryId] : []};

      return term.trim().length > 0 ? this.locationService.loadProvinceTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.provinceTypeaheadSearching = false),
  );

  selectItemProvinceChanged(result: any) {

    const selectedProvince: ProvinceSelection = result?.item;

    this.setProvince(selectedProvince ?? {});

    this.provinceId = selectedProvince && selectedProvince.provinceId ? selectedProvince.provinceId : undefined;
  }

  focusoutProvince(): void {
    this.refillProvince();
  }

  refillProvince(): void {

    let province = this.province ?? {};
    this.province = {};
    setTimeout(() => {
      this.province = province;
    });
  }

  buttonSelectProvinceClicked(): void {

    const modalRef = this.modalService.open(ProvinceModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.countryIds = this.country?.countryId ? [this.country.countryId] : [];
    modalRef.componentInstance.excludeProvinceIds = this.province.provinceId ? [this.province.provinceId] : [];
    modalRef.result.then((result) => {

      const selectedProvince: ProvinceSelection = result?.province;

      if (selectedProvince && selectedProvince.provinceId) {

        this.setProvince(selectedProvince);

        this.provinceId = selectedProvince.provinceId;
      }

    }, () => {
    });
  }

  setProvince(province: ProvinceSelection): void {

    if (province && this.province.provinceId != province.provinceId) {

      this.province = province ?? {};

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
      const params = {search: term.trim(), provinceIds: this.province?.provinceId ? [this.province.provinceId] : []};

      return term.trim().length > 0 ? this.locationService.loadDistrictTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.districtTypeaheadSearching = false),
  );

  selectItemDistrictChanged(result: any) {

    const selectedDistrict: DistrictSelection = result?.item;

    this.setDistrict(selectedDistrict ?? {});

    this.districtId = selectedDistrict && selectedDistrict.districtId ? selectedDistrict.districtId : undefined;
  }

  focusoutDistrict(): void {
    this.refillDistrict();
  }

  refillDistrict(): void {

    let district = this.district ?? {};
    this.district = {};
    setTimeout(() => {
      this.district = district;
    });
  }

  buttonSelectDistrictClicked(): void {

    const modalRef = this.modalService.open(DistrictModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.provinceIds = this.province?.provinceId ? [this.province.provinceId] : [];
    modalRef.componentInstance.excludeDistrictIds = this.district.districtId ? [this.district.districtId] : [];
    modalRef.result.then((result) => {

      const selectedDistrict: DistrictSelection = result?.district;

      if (selectedDistrict && selectedDistrict.districtId) {

        this.setDistrict(selectedDistrict);

        this.districtId = selectedDistrict.districtId;
      }

    }, () => {
    });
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
      const params = {
        search: term.trim(),
        districtIds: this.district?.districtId ? [this.district.districtId] : [],
        excludeCommuneIds: this.commune.communeId ? [this.commune.communeId] : []
      };

      return term.trim().length > 0 ? this.locationService.loadCommuneTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.communeTypeaheadSearching = false),
  );

  selectItemCommuneChanged(result: any) {

    const selectedCommune: CommuneSelection = result?.item;

    this.setCommune(selectedCommune ?? {});

    this.communeId = selectedCommune && selectedCommune.communeId ? selectedCommune.communeId : undefined;
  }

  focusoutCommune(): void {
    this.refillCommune();
  }

  refillCommune(): void {

    const commune: CommuneSelection = this.commune ?? {};
    this.commune = {};
    setTimeout(() => {
      this.commune = commune;
    });
  }

  buttonSelectCommuneClicked(): void {

    const modalRef = this.modalService.open(CommuneModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.districtIds = this.district?.districtId ? [this.district.districtId] : [];
    modalRef.componentInstance.excludeCommuneIds = this.commune.communeId ? [this.commune.communeId] : [];
    modalRef.result.then((result) => {

      const selectedCommune: CommuneSelection = result?.commune;

      if (selectedCommune && selectedCommune.communeId) {

        this.setCommune(selectedCommune);

        this.communeId = selectedCommune.communeId;
      }

    }, () => {
    });
  }

  setCommune(commune: CommuneSelection): void {

    if (commune && this.commune.communeId != commune.communeId) {

      this.commune = commune ?? {};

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
      const params = {
        search: term.trim(),
        communeIds: this.commune?.communeId ? [this.commune.communeId] : [],
        excludeVillageIds: this.village.villageId ? [this.village.villageId] : []
      };

      return term.trim().length > 0 ? this.locationService.loadVillageTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.villageTypeaheadSearching = false),
  );

  selectItemVillageChanged(result: any) {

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
    setTimeout(() => {
      this.village = village;
    });
  }

  buttonSelectVillageClicked(): void {

    const modalRef = this.modalService.open(VillageModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.communeIds = this.commune?.communeId ? [this.commune.communeId] : [];
    modalRef.componentInstance.excludeVillageIds = this.village.villageId ? [this.village.villageId] : [];
    modalRef.result.then((result) => {

      const selectedVillage: VillageSelection = result?.village;

      if (selectedVillage && selectedVillage.villageId) {

        this.setVillage(selectedVillage);

        this.villageId = selectedVillage.villageId;
      }

    }, () => {
    });
  }

  setVillage(village: VillageSelection): void {

    if (village && this.village.villageId != village.villageId) {

      this.village = village ?? {};

    } else {

      this.refillVillage();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  // #endregion VillageTypeahead

  // #region AgentCodeTAG
  addAgentCodeTag(event: KeyboardEvent) {

    const data = this.agentCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.agentCodes.includes(data);

      if (!isDataExist) this.agentCodes.push(data.replace(',', ''));

      setTimeout(() => this.agentCode = "", 0);
    }
  }

  removeAgentCodeTag(agentCode: string) {

    lodash.remove(this.agentCodes, code => code === agentCode);
  }

  pasteAgentCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newAgentCodes = lodash.difference(splitedData, this.agentCodes);

      if (newAgentCodes && newAgentCodes.length > 0) this.agentCodes.push(...newAgentCodes);

      setTimeout(() => this.agentCode = "", 0);
    }
  }

  // #endregion AgentCodeTAG

  onCommoditySelectionChanged(event: any) {
    this.rowDataSelected = this.gridApi.getRowDataSelected();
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
    this.agentName = null;
    this.vatTin = null;
    this.agentCode = null;
    this.agentCodes = [];
    this.activeStatus = null;
    this.enableStatus = null;

    this.country = {};
    this.countryId = null;

    this.province = {};
    this.provinceId = null;

    this.district = {};
    this.districtId = null;

    this.commune = {};
    this.communeId = null;

    this.village = {};
    this.villageId = null;
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTSIT"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWAGN"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.agent());
  }

  exportAction(event: any) {
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLAGN"])) return;

    if (row.data && row.data.agentId) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.agent(row.data.agentId, row.data.agentName ?? row.data.agentCode, row.data));
    }
  }

  params() {

    return {

      search: this.search ?? null,
      agentName: this.agentName ?? null,
      vatTin: this.vatTin ?? null,
      agentCodes: this.agentCode ? [...this.agentCodes, this.agentCode] : this.agentCodes ?? [],
      countryIds: this.country.countryId ? [this.country.countryId] : [],
      provinceIds: this.province.provinceId ? [this.province.provinceId] : [],
      districtIds: this.district.districtId ? [this.district.districtId] : [],
      communeIds: this.commune.communeId ? [this.commune.communeId] : [],
      villageIds: this.village.villageId ? [this.village.villageId] : [],
      activeStatus: this.activeStatus ? this.activeStatus : null,
      enableStatus: this.enableStatus ? this.enableStatus : null,
      requestFields: [
        "vatTin",
        "location",
        "activeStatus",
        "enableStatus",
        "createdBy",
        "createdAt",
        "createdInfo",
        "updatedBy",
        "updatedAt",
        "updatedInfo"
      ],
      sorting: [
        {
          "field": "agentName",
          "status": "asc"
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.agentService.loadData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];

        this.paginate.total = res.total;
        this.paginate.currentPage = res.currentPage;
        this.paginate.lastPage = res.lastPage;
        this.paginate.perPage = res.perPage;
        this.paginate.firstRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + ((data.length > 0) ? 1 : 0);
        this.paginate.lastRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + data.length;
        this.paginate = {...this.paginate};
        this.rowData = data;

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

  pageSizeChanged(pageSize: number) {
    this.pageSize = pageSize;
  }

  goToFirst(event: any) {
    this.loadData(1, this.pageSize);
  }

  goToPrevious(event: any) {
    this.loadData(this.paginate.currentPage - 1, this.pageSize);
  }

  goToNext(event: any) {
    this.loadData(this.paginate.currentPage + 1, this.pageSize);
  }

  goToLast(event: any) {
    this.loadData(this.paginate.lastPage, this.pageSize);
  }

  getRowId(params: OneGridGetRowIdParams<any>) {
    return params.data.agentId;
  }
}
