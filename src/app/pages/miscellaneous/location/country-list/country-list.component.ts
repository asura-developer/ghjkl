import {Component, HostListener, TemplateRef} from '@angular/core';
import {NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {PermissionService} from 'src/app/data/services/permission.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {LocationService} from '../location.service';
import {ResponseError} from 'src/app/core/helpers/response-error';
import lodash from 'lodash';
import {
  OneColumnDef,
  OneGridApi,
  OneGridGetRowIdParams,
  OneGridReadyEvent,
  OnePageSizeOption,
  OnePaginationParams
} from "../../../../one-grid";

@Component({
  selector: 'app-country-list',
  templateUrl: './country-list.component.html',
  styleUrl: './country-list.component.scss'
})
export class CountryListComponent {

  private gridApi!: OneGridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';

  search?: string;
  countryCode?: string;
  countryCodes: string[] = [];
  countryShortCode?: string;
  countryShortCodes: string[] = [];
  countryTitle?: string;
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  activeStatus?: number = null;
  enableStatus?: number = null;

  notAllowEdit: boolean = false;
  isCollapsed = true;
  isMobileScreen: boolean = false;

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
      field: "countryCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "countryShortCode",
      headerName: 'Short Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "countryTitle",
      headerName: 'Title',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "countryTitleNative",
      headerName: 'Title Native',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "countryTitleGoogle",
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

  // #region CountryCodeTAG
  addCountryCodeTag(event: KeyboardEvent) {

    const data = this.countryCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.countryCodes.includes(data);

      if (!isDataExist) this.countryCodes.push(data.replace(',', ''));

      setTimeout(() => this.countryCode = "", 0);
    }
  }

  removeCountryCodeTag(countryCode: string) {

    lodash.remove(this.countryCodes, code => code === countryCode);
  }

  pasteCountryCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newCountryCodes = lodash.difference(splitedData, this.countryCodes);

      if (newCountryCodes && newCountryCodes.length > 0) this.countryCodes.push(...newCountryCodes);

      setTimeout(() => this.countryCode = "", 0);
    }
  }
  // #endregion CountryCodeTAG

  // #region CountryShortCodeTAG
  addCountryShortCodeTag(event: KeyboardEvent) {

    const data = this.countryShortCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.countryShortCodes.includes(data);

      if (!isDataExist) this.countryShortCodes.push(data.replace(',', ''));

      setTimeout(() => this.countryShortCode = "", 0);
    }
  }

  removeCountryShortCodeTag(countryShortCode: string) {

    lodash.remove(this.countryShortCodes, code => code === countryShortCode);
  }

  pasteCountryShortCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newCountryShortCodes = lodash.difference(splitedData, this.countryShortCodes);

      if (newCountryShortCodes && newCountryShortCodes.length > 0) this.countryShortCodes.push(...newCountryShortCodes);

      setTimeout(() => this.countryShortCode = "", 0);
    }
  }
  // #endregion CountryShortCodeTAG

  onCountrySelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

  onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

  onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
    this.countryTitle = null;
    this.countryCode = "";
    this.countryCodes = [];
    this.countryShortCode = "";
    this.countryShortCodes = [];
    this.activeStatus = null;
    this.enableStatus = null;
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTCTR"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWCTR"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.country());
  }

  exportAction(event: any) {

  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLCTR"])) return;

    if (row.data && row.data.countryId) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.country(row.data.countryId, row.data.countryTitle ?? row.data.countryCode, row.data));
    }
  }

  params() {

    return {

      search: this.search ?? null,
      countryTitle: this.countryTitle ?? null,
      countryCodes: this.countryCode ? [...this.countryCodes, this.countryCode] : this.countryCodes ?? [],
      countryShortCodes: this.countryShortCode ? [...this.countryShortCodes, this.countryShortCode] : this.countryShortCodes ?? [],
      activeStatus: this.activeStatus ? this.activeStatus : null,
      enableStatus: this.enableStatus ? this.enableStatus : null,
      requestFields: [
        "countryTitleNative",
        "countryTitleGoogle",
        "activeStatus",
        "enableStatus",
        "createdInfo",
        "updatedInfo"
      ],
      sorting: [
        {
          field: "countryCode",
          status: "asc"
        },
        {
          field: "countryShortCode",
          status: "asc"
        },
        {
          field: "countryTitle",
          status: "asc"
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.locationService.loadCountryData(this.params(), pageNum, pageSize).subscribe({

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
    return params.data.countryId;
  }
}
