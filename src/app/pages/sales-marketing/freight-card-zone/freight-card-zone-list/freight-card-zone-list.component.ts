import { Component, HostListener, TemplateRef } from '@angular/core';
import { ColDef, GridApi, GridReadyEvent, IRowNode, ValueGetterParams } from '@ag-grid-community/core';
import { CellActiveStatusComponent } from 'src/app/components/cell-active-status/cell-active-status.component';
import { CellEnableStatusComponent } from 'src/app/components/cell-enable-status/cell-enable-status.component';
import { ActiveStatusOption, EnableStatusOption, PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { NgbModal, NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import lodash from 'lodash';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { FreightCardZoneService } from '../freight-card-zone.service';
import { FreightCardZone } from 'src/app/data/models/freight-card-zone';
import { FreightCard } from 'src/app/data/models/freight-card';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationModalComponent } from 'src/app/pages/shared/confirmation-modal/confirmation-modal.component';
import { PermissionService } from 'src/app/data/services/permission.service';

@Component({
  selector: 'app-freight-card-zone-list',
  templateUrl: './freight-card-zone-list.component.html',
  styleUrl: './freight-card-zone-list.component.scss'
})
export class FreightCardZoneListComponent {

  private gridApi!: GridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';
  mainData?: any;
  freightCardData?: FreightCard;
  freightCardId?: string = null;
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  search?: string;
  freightCardZoneCode?: string;
  freightCardZoneCodes: string[] =[];
  freightCardZoneTitle?: string;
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
      cellRendererParams: { deleted_status: 1, copy_status: 1},
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      minWidth: 125,
      maxWidth: 125,
    },
    {
      field: "freightCardZoneCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "freightCardZoneTitle",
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

  public rowDataSelected!: FreightCardZone[];
  public rowData!: FreightCardZone[];
  public context: any;
  public rowLocationSelected!: any;
  
  constructor(
    private freightCardZoneService: FreightCardZoneService,
    private tabMenuService: TabMenuService,
    private toastr: ToastrService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private offcanvasService: NgbOffcanvas,
    private permission: PermissionService
  ) { 
    this.mainData = this;
    this.context = { componentParent: this };
    }

  ngOnInit(): void {

    this.gridFixedSize();

    if (this.mainData?.data?.freightCardId) {
        
      this.freightCardData = this.mainData.data;
      this.freightCardId = this.mainData.data.freightCardId;
    }
    this.loadData(1, this.pageSize);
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

  updateGridRenderer(){
      
    if(!this.gridApi) return;

    this.gridApi.setGridOption('rowData', this.rowData);
    this.gridApi.forEachNode((rowNode: IRowNode) => {

      rowNode.data.submitted = true;
      rowNode.data.allowedEdit = true;
      rowNode.data.notAllowEdit = false;
    });
  
    this.gridApi.refreshCells({ force: true });
  }

  openFilterContent(content: TemplateRef<any>) {

    if (this.isMobileScreen && content) {

      this.isCollapsed = true;

      this.offcanvasService.open(content, { position: 'end' });

    } else {

      this.isCollapsed = !this.isCollapsed;
    }
  }

  // #region freightCardZoneCodeTAG
  addFreightCardZoneCodeTag(event: KeyboardEvent) {

    const data = this.freightCardZoneCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.freightCardZoneCodes.includes(data);

      if (!isDataExist) this.freightCardZoneCodes.push(data.replace(',', ''));

      setTimeout(() => this.freightCardZoneCode = "", 0);
    }
  }

  removeFreightCardZoneCodeTag(freightCardZoneCode: string) {

    lodash.remove(this.freightCardZoneCodes, code => code === freightCardZoneCode);
  }

  pasteFreightCardZoneCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splittedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newFreightCardZoneCodes = lodash.difference(splittedData, this.freightCardZoneCodes);

      if (newFreightCardZoneCodes && newFreightCardZoneCodes.length > 0) this.freightCardZoneCodes.push(...newFreightCardZoneCodes);

      setTimeout(() => this.freightCardZoneCode = "", 0);
    }
  }
  // #endregion freightCardZoneCodeTAG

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
    this.freightCardZoneTitle = null;
    this.freightCardZoneCode = "";
    this.freightCardZoneCodes = [];
    this.activeStatus = null;
    this.enableStatus = null;
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTFCZ"])) return;
    
    this.loadData(1, this.pageSize);
    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWFCZ"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCardZoneCreate(undefined, undefined, { freightCard: this.freightCardData }));
  }

  exportAction(event: any) {

    if (!this.permission.canPerformAction(["EXPFCZ"])) return;

    this.gridApi.exportDataAsExcel();
  }

  rowActionCopy(row: any) {

    if (!this.permission.canPerformAction(["CPYFCZ"])) return;

    if (row.data.freightCardZoneId) {
      
      row.data.freightCard = this.freightCardData;
      row.data.copyStatus = 1;
      row.data.copyFreightCardZoneId = row.data.freightCardZoneId;

      const uniqueId = `${row.data.freightCardId}-${Date.now()}`;
      const copyCode = `REF-${row.data.freightCardZoneTitle || row.data.freightCardZoneCode}`;

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCardZoneCreate(uniqueId, copyCode, row.data));
    }
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLFCZ"])) return;

    if(row.data.freightCardZoneId && row.data.freightCardZoneCode){

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCardZoneDetail(row.data.freightCardZoneId, row.data.freightCardZoneTitle ?? row.data.freightCardZoneCode, row.data));
    }
  }

  rowActionDeleted(row: any) {

    if (!this.permission.canPerformAction(["DELFCZ"])) return;

    if(row && row.data.freightCardZoneId) {

      if (row.data.freightCardZoneId) {

        const modalRef = this.modalService.open(ConfirmationModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'sm' });
          modalRef.componentInstance.title = 'Confirmation!';
          modalRef.componentInstance.deleteButtonText = 'Delete';
          modalRef.componentInstance.cancelButtonText = 'Cancel';
          modalRef.componentInstance.confirmRequired = true;
          modalRef.result.then((result) => {

            if (result === 2) {
              this.deleteData(row.data.freightCardZoneId);
            }
          });
      }
    }
  }

  deleteData(freightCardZoneId: string) {
    
    if(!freightCardZoneId) return;
    this.spinner.show();

    this.freightCardZoneService.deleteData({ freightCardZoneId: freightCardZoneId }).subscribe({
      
      next: (res: any) => {
        if ((res.success) ?? false) {

          this.toastr.success('Freight card zone deleted successfully!', 'Success');
          this.loadData(this.currentPage, this.pageSize);
          this.gridApi.refreshCells({ force: true });
        }

        this.spinner.hide();
      },

      error: (err: ResponseError) => {

        this.toastr.error(err.message, 'Operation');
        this.spinner.hide();
      }
    })
  }

  params() {

    return {

      search: this.search ?? null,
      freightCardIds: this.freightCardId ? [this.freightCardId] : [],
      freightCardZoneCodes: this.freightCardZoneCode ? [...this.freightCardZoneCodes, this.freightCardZoneCode] : this.freightCardZoneCodes ?? [],
      freightCardZoneTitle: this.freightCardZoneTitle ?? null,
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
          field: 'freightCardZoneTitle',
          status: 'asc'
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.freightCardZoneService.loadData(this.params(), pageNum, pageSize).subscribe({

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
