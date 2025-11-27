import { ColDef, GridApi, GridReadyEvent, ValueGetterParams } from '@ag-grid-community/core';
import { Component, HostListener, TemplateRef } from '@angular/core';
import { CellActiveStatusComponent } from 'src/app/components/cell-active-status/cell-active-status.component';
import { ActiveStatusOption, EnableStatusOption, PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { FreightCardService } from '../freight-card.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { NgbModal, NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import lodash from 'lodash';
import { CellEnableStatusComponent } from 'src/app/components/cell-enable-status/cell-enable-status.component';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { FreightCard } from 'src/app/data/models/freight-card';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationModalComponent } from 'src/app/pages/shared/confirmation-modal/confirmation-modal.component';
import { PermissionService } from 'src/app/data/services/permission.service';

@Component({
  selector: 'app-freight-card-list',
  templateUrl: './freight-card-list.component.html',
  styleUrl: './freight-card-list.component.scss'
})
export class FreightCardListComponent {

  private gridApi!: GridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  search?: string;
  freightCardCode?: string;
  freightCardCodes: string[] =[];
  freightCardTitle?: string;
  activeStatus?: number = null;
  enableStatus?: number = null;
  total: number = 0;
  currentPage: number = 1;
  lastPage: number = 1;
  perPage: number = 1;
  firstRowIndex: number = 1;
  lastRowIndex: number = 1;
  pageSize: number = PageSizeOption[0].value;
  notAllowEdit: boolean = false;
  isCollapsed = true;
  isMobileScreen: boolean = false;

  public defaultColDef: ColDef = {
    minWidth: 80,
    width: 200,
    editable: false,
    sortable: true,
    unSortIcon: false,
    resizable: true,
    suppressHeaderMenuButton: true
  };

  public columnDefs: ColDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: 'Action',
      cellRendererParams: { deleted_status: 1, disabled_action_status: 1, copy_status: 1, goto_detail_status: 1},
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      minWidth: 150,
      maxWidth: 150,
    },
    {
      field: "freightCardCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "freightCardTitle",
      headerName: 'Title',
    },
    {
      field: 'activeStatus',
      headerName: 'Active',
      cellRenderer: CellActiveStatusComponent,
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'enableStatus',
      headerName: 'Enable',
      cellRenderer: CellEnableStatusComponent,
      minWidth: 100,
      maxWidth: 100,
    }
  ];

  public rowDataSelected!: FreightCard[];
  public rowData!: FreightCard[];
  public context: any;

  constructor(
    private freightCardService: FreightCardService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private offcanvasService: NgbOffcanvas,
    private toastr: ToastrService,
    private permission: PermissionService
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

  onGridReady(params: GridReadyEvent<any>) {

    this.gridApi = params.api;
    this.gridApi.hideOverlay();
  }

  openFilterContent(content: TemplateRef<any>) {

    if (this.isMobileScreen && content) {

      this.isCollapsed = true;
      
      this.offcanvasService.open(content, { position: 'end' });

    } else {

      this.isCollapsed = !this.isCollapsed;
    }
  }

  // #region freightCardCodeTAG
  addFreightCardCodeTag(event: KeyboardEvent) {

    const data = this.freightCardCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.freightCardCodes.includes(data);

      if (!isDataExist) this.freightCardCodes.push(data.replace(',', ''));

      setTimeout(() => this.freightCardCode = "", 0);
    }
  }

  removeFreightCardCodeTag(freightCardCode: string) {

    lodash.remove(this.freightCardCodes, code => code === freightCardCode);
  }

  pasteFreightCardCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splittedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newFreightCardCodes = lodash.difference(splittedData, this.freightCardCodes);

      if (newFreightCardCodes && newFreightCardCodes.length > 0) this.freightCardCodes.push(...newFreightCardCodes);

      setTimeout(() => this.freightCardCode = "", 0);
    }
  }
  // #endregion freightCardCodeTAG

  onFreightCardSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getSelectedRows(); }

  onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

  onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
    this.freightCardTitle = null;
    this.freightCardCode = "";
    this.freightCardCodes = [];
    this.activeStatus = null;
    this.enableStatus = null;
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTFRC"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWFRC"])) return;
    
    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCard());
  }

  exportAction(event: any) {

    if (!this.permission.canPerformAction(["EXPFRC"])) return;

    this.gridApi.exportDataAsExcel();
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLFRC"])) return;

    if(row.data.freightCardId && row.data.freightCardCode){

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCard(row.data.freightCardId, row.data.freightCardTitle ?? row.data.freightCardCode, row.data));
    }
  }

  rowActionCopy(row: any) {
    
    if (!this.permission.canPerformAction(["CPYFRC"])) return;

    if (row.data.freightCardId) {
      
      Object.assign(row.data, { copyStatus: 1, copyFreightCardId: row.data.freightCardId });
      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCard(undefined, undefined, row.data));
    }
  }

  rowActionDeleted(row: any) {
    
    if (!this.permission.canPerformAction(["DELFRC"])) return;

    if(row && row.data.freightCardId) {

      if (row.data.freightCardId) {

        const modalRef = this.modalService.open(ConfirmationModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'sm' });
        
        modalRef.componentInstance.title = 'Confirmation!';
        modalRef.componentInstance.deleteButtonText = 'Delete';
        modalRef.componentInstance.cancelButtonText = 'Cancel';
        modalRef.componentInstance.confirmRequired = true;
        modalRef.result.then((result) => {

          if (result === 2) { this.deleteData(row.data.freightCardId); }
        });
      }
    }
  }

  deleteData(freightCardId: string) {
    
    if(!freightCardId) return;
    this.spinner.show();

    this.freightCardService.deleteData({ freightCardId: freightCardId }).subscribe({
      
      next: (res: any) => {

        if ((res.success) ?? false) {

          this.toastr.success('Freight card deleted successfully!', 'Success');
          this.loadData(this.currentPage, this.pageSize);
          this.gridApi.refreshCells({ force: true });
        }

        this.spinner.hide();
      },

      error: (err: ResponseError) => {

        this.toastr.error(err.message, 'Operation');
        this.spinner.hide();
      }
    });
    
  }
  
  rowActionGotoDetail(row: any) {
    
    if (!this.permission.canPerformAction(["LSTFCZ"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCardZoneList(row.data.freightCardId, row.data.freightCardTitle ?? row.data.freightCardCode, row.data));
  }

  params() {

    return {

      search: this.search ?? null,
      freightCardCodes: this.freightCardCode ? [...this.freightCardCodes, this.freightCardCode] : this.freightCardCodes ?? [],
      freightCardTitle: this.freightCardTitle ?? null,
      activeStatus: this.activeStatus ? this.activeStatus : null,
      enableStatus: this.enableStatus ? this.enableStatus : null,
      requestFields: [
        "activeStatus",
        "enableStatus",
        "createdInfo",
        "updatedInfo"
      ],
      sorting: [
        {
          field: 'freightCardTitle',
          status: 'asc'
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.freightCardService.loadData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];

        this.total = res.total;
        this.currentPage = res.currentPage;
        this.lastPage = res.lastPage;
        this.perPage = res.perPage;
        this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0) ? 1 : 0);
        this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;
        this.rowData = data.map(row => ({ ...row, allowedEdit: true }));
        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

  pageSizeChanged(pageSize: number) { this.pageSize = pageSize;}

  goToFirst(event: any) { this.loadData(1, this.pageSize); }

  goToPrevious(event: any) { this.loadData(this.currentPage - 1, this.pageSize); }

  goToNext(event: any) { this.loadData(this.currentPage + 1, this.pageSize); }

  goToLast(event: any) { this.loadData(this.lastPage, this.pageSize); }
}
