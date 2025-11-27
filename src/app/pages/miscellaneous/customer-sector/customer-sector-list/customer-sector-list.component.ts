import {Component, HostListener, TemplateRef} from '@angular/core';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {CustomerSectorService} from '../customer-sector.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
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
  selector: 'app-customer-sector-list',
  templateUrl: './customer-sector-list.component.html',
  styleUrl: './customer-sector-list.component.scss'
})
export class CustomerSectorListComponent {

  private gridApi!: OneGridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  search?: string;
  customerSectorCode?: string;
  customerSectorCodes: string[] = [];
  customerSectorTitle?: string;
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
      field: "customerSectorCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100
    },
    {
      field: "customerSectorTitle",
      headerName: 'Title',
      minWidth: 100,
      maxWidth: 100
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
    private customerSectorService: CustomerSectorService,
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

  // #region CustomerSectorCodeTAG
  addCustomerSectorCodeTag(event: KeyboardEvent) {
    const data = this.customerSectorCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {
      const isDataExist = this.customerSectorCodes.includes(data);

      if (!isDataExist) this.customerSectorCodes.push(data.replace(',', ''));

      setTimeout(() => this.customerSectorCode = "", 0);
    }
  }

  removeCustomerSectorCodeTag(customerSectorCode: string) {
    lodash.remove(this.customerSectorCodes, code => code === customerSectorCode);
  }

  pasteCustomerSectorCodeTag(event: ClipboardEvent) {
    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {
      const separator = data.includes(",") ? "," : "\n";
      const splittedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newCustomerSectorCodes = lodash.difference(splittedData, this.customerSectorCodes);

      if (newCustomerSectorCodes && newCustomerSectorCodes.length > 0) this.customerSectorCodes.push(...newCustomerSectorCodes);

      setTimeout(() => this.customerSectorCode = "", 0);
    }
  }
  // #endregion CustomerSectorCodeTAG

  onRoleSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

  onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

  onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

  searchKeyPressed(event: any) {
    if (event.keyCode == 13 && this.search && this.search.length > 0) {
      this.searchAction();
    }
  }

  resetAction() {
    this.search = null;
    this.customerSectorTitle = null;
    this.customerSectorCode = "";
    this.customerSectorCodes = [];
    this.activeStatus = null;
    this.enableStatus = null;
  }

  searchAction() {
    if (!this.permission.canPerformAction(["LSTCSE"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {
    if (!this.permission.canPerformAction(["NEWCSE"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerSector());
  }

  rowActionSelected(row: any) {
    if (!this.permission.canPerformAction(["DTLCSE"])) return;

    if (row.data.customerSectorId && row.data.customerSectorCode) {
      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerSector(row.data.customerSectorId, row.data.customerSectorTitle ?? row.data.customerSectorCode, row.data));
    }
  }

  params() {
    return {
      search: this.search ?? null,
      customerSectorTitle: this.customerSectorTitle ?? null,
      customerSectorCodes: this.customerSectorCode ? [...this.customerSectorCodes, this.customerSectorCode] : this.customerSectorCodes ?? [],
      activeStatus: this.activeStatus ? this.activeStatus : null,
      enableStatus: this.enableStatus ? this.enableStatus : null,
      requestFields: ["activeStatus", "enableStatus"],
      sorting: [
        {
          field: 'customerSectorTitle',
          status: 'asc'
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {
    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.customerSectorService.loadData(this.params(), pageNum, pageSize).subscribe({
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

  pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

  goToFirst(event: any) { this.loadData(1, this.pageSize); }

  goToPrevious(event: any) { this.loadData(this.paginate.currentPage - 1, this.pageSize); }

  goToNext(event: any) { this.loadData(this.paginate.currentPage + 1, this.pageSize); }

  goToLast(event: any) { this.loadData(this.paginate.lastPage, this.pageSize); }

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.customerSectorId; }

}
