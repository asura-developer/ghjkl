import {Component, HostListener, TemplateRef} from '@angular/core';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {CheckPointService} from '../check-point.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import lodash from 'lodash';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {CheckPoint} from 'src/app/data/models/check-point.model';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";

@Component({
  selector: 'app-check-point-list',
  templateUrl: './check-point-list.component.html',
  styleUrl: './check-point-list.component.scss'
})
export class CheckPointListComponent {

  private gridApi!: OneGridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  search?: string;
  checkPointCode?: string;
  checkPointCodes: string[] = [];
  checkPointTitle?: string;
  activeStatus?: number = null;
  enableStatus?: number = null;

  notAllowEdit: boolean = false;
  isCollapsed = true;
  isMobileScreen: boolean = false;
  disableNewFunction: boolean = true;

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
      field: "checkPointCode",
      headerName: 'Code',
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: "checkPointTitle",
      headerName: 'Title',
      maxWidth: 150,
      minWidth: 150,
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

  public rowDataSelected!: CheckPoint[];
  public rowData!: CheckPoint[];
  public context: any;

  constructor(
    private checkPointService: CheckPointService,
    private tabMenuService: TabMenuService,
    private spinner: NgxSpinnerService,
    private offcanvasService: NgbOffcanvas,
    private permission: PermissionService,
    private toastr: ToastrService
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

  // #region CheckPointCodeTAG
  addCheckPointCodeTag(event: KeyboardEvent) {

    const data = this.checkPointCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.checkPointCodes.includes(data);

      if (!isDataExist) this.checkPointCodes.push(data.replace(',', ''));

      setTimeout(() => this.checkPointCode = "", 0);
    }
  }

  removeCheckPointCodeTag(checkPointCode: string) {

    lodash.remove(this.checkPointCodes, code => code === checkPointCode);
  }

  pasteCheckPointCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splittedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newCheckPointCodes = lodash.difference(splittedData, this.checkPointCodes);

      if (newCheckPointCodes && newCheckPointCodes.length > 0) this.checkPointCodes.push(...newCheckPointCodes);

      setTimeout(() => this.checkPointCode = "", 0);
    }
  }

  // #endregion CheckPointCodeTAG

  onCheckPointSelectionChanged(event: any) {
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
    this.checkPointTitle = null;
    this.checkPointCode = "";
    this.checkPointCodes = [];
    this.activeStatus = null;
    this.enableStatus = null;
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTCHP"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWCHP"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.checkpoint());
  }


  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLCHP"])) return;

    if (row.data.checkPointId && row.data.checkPointCode) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.checkpoint(row.data.checkPointId, row.data.checkPointTitle ?? row.data.checkPointCode, row.data));
    }
  }

  params() {

    return {

      search: this.search ?? null,
      checkPointCodes: this.checkPointCode ? [...this.checkPointCodes, this.checkPointCode] : this.checkPointCodes ?? [],
      checkPointTitle: this.checkPointTitle ?? null,
      activeStatus: this.activeStatus ? this.activeStatus : null,
      enableStatus: this.enableStatus ? this.enableStatus : null,
      requestFields: [
        "activeStatus",
        "enableStatus",
        "createdInfo",
        "updatedInfo"
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.checkPointService.loadData(this.params(), pageNum, pageSize).subscribe({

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

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.checkPointId; }
}
