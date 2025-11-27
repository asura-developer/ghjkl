import {Component, HostListener, TemplateRef} from '@angular/core';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {CountrySelection} from 'src/app/data/models/location.model';
import {LocationService} from '../location.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {CountryModalComponent} from '../country-modal/country-modal.component';
import lodash from 'lodash';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {
  OneColumnDef,
  OneGridApi,
  OneGridGetRowIdParams,
  OneGridReadyEvent,
  OnePageSizeOption,
  OnePaginationParams
} from "../../../../one-grid";

@Component({
  selector: 'app-province-list',
  templateUrl: './province-list.component.html',
  styleUrl: './province-list.component.scss'
})
export class ProvinceListComponent {

  private gridApi!: OneGridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';

  search?: string;
  provinceCode?: string;
  provinceCodes: string[] = [];
  provinceShortCode?: string;
  provinceShortCodes: string[] = [];
  provinceTitle?: string;
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  activeStatus?: number = null;
  enableStatus?: number = null;

  protected notAllowEdit: boolean = false;
  protected isCollapsed = true;
  protected isMobileScreen: boolean = false;

  countryId: string;
  country: CountrySelection = {};
  countryTypeaheadSearching = false;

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
      valueGetter(params) {
        return params.rowIndex + 1;
      },
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 62,
      minWidth: 62,
      cellRendererParams: {gotoDetailButtonStatus: 1},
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
      field: "provinceCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "provinceShortCode",
      headerName: 'Short Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "provinceTitle",
      headerName: 'Title',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "provinceTitleNative",
      headerName: 'Title Native',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "provinceTitleGoogle",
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

    } else {

      this.refillCountry();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion CountryTypeahead

  // #region ProvinceCodeTAG
  addProvinceCodeTag(event: KeyboardEvent) {

    const data = this.provinceCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.provinceCodes.includes(data);

      if (!isDataExist) this.provinceCodes.push(data.replace(',', ''));

      setTimeout(() => this.provinceCode = "", 0);
    }
  }

  removeProvinceCodeTag(provinceCode: string) {

    lodash.remove(this.provinceCodes, code => code === provinceCode);
  }

  pasteProvinceCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newProvinceCodes = lodash.difference(splitedData, this.provinceCodes);

      if (newProvinceCodes && newProvinceCodes.length > 0) this.provinceCodes.push(...newProvinceCodes);

      setTimeout(() => this.provinceCode = "", 0);
    }
  }
  // #endregion ProvinceCodeTAG

  // #region ProvinceShortCodeTAG
  addProvinceShortCodeTag(event: KeyboardEvent) {

    const data = this.provinceShortCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.provinceShortCodes.includes(data);

      if (!isDataExist) this.provinceShortCodes.push(data.replace(',', ''));

      setTimeout(() => this.provinceShortCode = "", 0);
    }
  }

  removeProvinceShortCodeTag(provinceShortCode: string) {

    lodash.remove(this.provinceShortCodes, code => code === provinceShortCode);
  }

  pasteProvinceShortCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newProvinceShortCodes = lodash.difference(splitedData, this.provinceShortCodes);

      if (newProvinceShortCodes && newProvinceShortCodes.length > 0) this.provinceShortCodes.push(...newProvinceShortCodes);

      setTimeout(() => this.provinceShortCode = "", 0);
    }
  }
  // #endregion ProvinceShortCodeTAG

  onProvinceSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

  onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

  onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
    this.provinceTitle = null;
    this.provinceCode = "";
    this.provinceCodes = [];
    this.provinceShortCode = "";
    this.provinceShortCodes = [];
    this.activeStatus = null;
    this.enableStatus = null;

    this.country = {};
    this.countryId = null;
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTPRV"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWPRV"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.province());
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLPRV"])) return;

    if (row.data && row.data.provinceId) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.province(row.data.provinceId, row.data.provinceTitle ?? row.data.provinceCode, row.data));
    }
  }

  params() {

    return {

      search: this.search ?? null,
      countryIds: this.country.countryId ? [this.country.countryId] : [],
      provinceTitle: this.provinceTitle ?? null,
      provinceCodes: this.provinceCode ? [...this.provinceCodes, this.provinceCode] : this.provinceCodes ?? [],
      provinceShortCodes: this.provinceShortCode ? [...this.provinceShortCodes, this.provinceShortCode] : this.provinceShortCodes ?? [],
      activeStatus: this.activeStatus ? this.activeStatus : null,
      enableStatus: this.enableStatus ? this.enableStatus : null,
      requestFields: [
        "country",
        "provinceTitleNative",
        "provinceTitleGoogle",
        "activeStatus",
        "enableStatus",
        "createdInfo",
        "updatedInfo"
      ],
      sorting: [
        {
          field: "provinceCode",
          status: "asc"
        },
        {
          field: "provinceShortCode",
          status: "asc"
        },
        {
          field: "provinceTitle",
          status: "asc"
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.locationService.loadProvinceData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.paginate.total = res.total;
        this.paginate.currentPage = res.currentPage;
        this.paginate.lastPage = res.lastPage;
        this.paginate.perPage = res.perPage;
        this.paginate.firstRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + ((data.length > 0) ? 1 : 0);
        this.paginate.lastRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + data.length;
        this.rowData = data.map(row => ({...row, allowedEdit: true}));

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
    return params.data.provinceId;
  }
}
