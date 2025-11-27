import {Component, HostListener, TemplateRef} from '@angular/core';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {CountrySelection, ProvinceSelection} from 'src/app/data/models/location.model';
import {LocationService} from '../location.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {CountryModalComponent} from '../country-modal/country-modal.component';
import lodash from 'lodash';
import {ProvinceModalComponent} from '../province-modal/province-modal.component';
import {
  OneColumnDef,
  OneGridApi,
  OneGridGetRowIdParams,
  OneGridReadyEvent,
  OnePageSizeOption,
  OnePaginationParams
} from "../../../../one-grid";

@Component({
  selector: 'app-district-list',
  templateUrl: './district-list.component.html',
  styleUrl: './district-list.component.scss'
})
export class DistrictListComponent {

  private gridApi!: OneGridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';

  search?: string;
  districtCode?: string;
  districtCodes: string[] = [];
  districtShortCode?: string;
  districtShortCodes: string[] = [];
  districtTitle?: string;
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  activeStatus?: number = null;
  enableStatus?: number = null;


  notAllowEdit: boolean = false;
  isCollapsed = true;
  isMobileScreen: boolean = false;

  countryId: string;
  country: CountrySelection = {};
  countryTypeaheadSearching = false;

  provinceId: string;
  province: ProvinceSelection = {};
  provinceTypeaheadSearching = false;

  protected pageSize: number = OnePageSizeOption[0];
  protected paginate: OnePaginationParams = {
    total: 0,
    currentPage: 1,
    lastPage: 1,
    perPage: 1,
    firstRowIndex: 1,
    lastRowIndex: 1,
  };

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

  public columnDefs: OneColumnDef<any>[] = [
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
      maxWidth: 62,
      minWidth: 62,
      cellRendererParams: { gotoDetailButtonStatus: 1 },
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: "country.countryTitle",
      headerName: 'Country',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "province.provinceTitle",
      headerName: 'Province',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "districtCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "districtShortCode",
      headerName: 'Short Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "districtTitle",
      headerName: 'Title',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "districtTitleNative",
      headerName: 'Title Native',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "districtTitleGoogle",
      headerName: 'Title Google',
      minWidth: 100,
      maxWidth: 100,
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

  public context: any;
  public rowData!: any[];
  public rowDataSelected!: any[];

  constructor(
    private locationService: LocationService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private offcanvasService: NgbOffcanvas,
    private permission: PermissionService,
    private toastr: ToastrService
  ) { this.context = { componentParent: this }; }

  ngOnInit(): void {

    this.gridFixedSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) { this.gridFixedSize() }

  gridFixedSize() {

    let grid_height = window.innerHeight - 406 - 48;
    this.isMobileScreen = window.innerWidth <= 576 ? true : false;

    if (grid_height <= 350) { grid_height = 350; }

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

      this.offcanvasService.open(content, { position: 'end' });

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

    } else {

      this.refillProvince();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion ProvinceTypeahead

  // #region DistrictCodeTAG
  addDistrictCodeTag(event: KeyboardEvent) {

    const data = this.districtCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.districtCodes.includes(data);

      if (!isDataExist) this.districtCodes.push(data.replace(',', ''));

      setTimeout(() => this.districtCode = "", 0);
    }
  }

  removeDistrictCodeTag(districtCode: string) {

    lodash.remove(this.districtCodes, code => code === districtCode);
  }

  pasteDistrictCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newDistrictCodes = lodash.difference(splitedData, this.districtCodes);

      if (newDistrictCodes && newDistrictCodes.length > 0) this.districtCodes.push(...newDistrictCodes);

      setTimeout(() => this.districtCode = "", 0);
    }
  }
  // #endregion DistrictCodeTAG

  // #region DistrictShortCodeTAG
  addDistrictShortCodeTag(event: KeyboardEvent) {

    const data = this.districtShortCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.districtShortCodes.includes(data);

      if (!isDataExist) this.districtShortCodes.push(data.replace(',', ''));

      setTimeout(() => this.districtShortCode = "", 0);
    }
  }

  removeProvinceShortCodeTag(districtShortCode: string) {

    lodash.remove(this.districtShortCodes, code => code === districtShortCode);
  }

  pasteDistrictShortCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newDistrictShortCodes = lodash.difference(splitedData, this.districtShortCodes);

      if (newDistrictShortCodes && newDistrictShortCodes.length > 0) this.districtShortCodes.push(...newDistrictShortCodes);

      setTimeout(() => this.districtShortCode = "", 0);
    }
  }
  // #endregion DistrictShortCodeTAG

  onDistrictSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

  onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

  onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
    this.districtTitle = null;
    this.districtCode = "";
    this.districtCodes = [];
    this.districtShortCode = "";
    this.districtShortCodes = [];
    this.activeStatus = null;
    this.enableStatus = null;

    this.country = {};
    this.countryId = null;
    this.province = {};
    this.provinceId = null;
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTDST"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWDST"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.district());
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLDST"])) return;

    if (row.data && row.data.districtId) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.district(row.data.districtId, row.data.districtTitle ?? row.data.districtCode, row.data));
    }
  }

  params() {

    return {

      search: this.search ?? null,
      countryIds: this.country.countryId ? [this.country.countryId] : [],
      provinceIds: this.province.provinceId ? [this.province.provinceId] : [],
      districtTitle: this.districtTitle ?? null,
      districtCodes: this.districtCode ? [...this.districtCodes, this.districtCode] : this.districtCodes ?? [],
      districtShortCodes: this.districtShortCode ? [...this.districtShortCodes, this.districtShortCode] : this.districtShortCodes ?? [],
      activeStatus: this.activeStatus ? this.activeStatus : null,
      enableStatus: this.enableStatus ? this.enableStatus : null,
      requestFields: [
        "country",
        "province",
        "districtTitleNative",
        "districtTitleGoogle",
        "activeStatus",
        "enableStatus",
        "createdInfo",
        "updatedInfo"
      ],
      sorting: [
        {
          field: "districtCode",
          status: "asc"
        },
        {
          field: "districtShortCode",
          status: "asc"
        },
        {
          field: "districtTitle",
          status: "asc"
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.locationService.loadDistrictData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.paginate.total = res.total;
        this.paginate.currentPage = res.currentPage;
        this.paginate.lastPage = res.lastPage;
        this.paginate.perPage = res.perPage;
        this.paginate.firstRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + ((data.length > 0) ? 1 : 0);
        this.paginate.lastRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + data.length;
        this.rowData = data.map(row => ({ ...row, allowedEdit: true }));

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

  getRowId(params: OneGridGetRowIdParams<any>) {
    return params.data.districtId;
  }
}
