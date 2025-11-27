import { Component, HostListener, TemplateRef } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { ActiveStatusOption, EnableStatusOption, PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { CellActiveStatusComponent } from 'src/app/components/cell-active-status/cell-active-status.component';
import { CellEnableStatusComponent } from 'src/app/components/cell-enable-status/cell-enable-status.component';
import { ShipmentChargeableService } from '../shipment-chargeable.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import lodash from 'lodash';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { ShipmentChargeable } from 'src/app/data/models/shipment-chargeable.model';
import { ColDef, GridApi, GridReadyEvent, ValueGetterParams } from '@ag-grid-community/core';
import { PermissionService } from 'src/app/data/services/permission.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-shipment-chargeable-list',
  templateUrl: './shipment-chargeable-list.component.html',
  styleUrl: './shipment-chargeable-list.component.scss'
})
export class ShipmentChargeableListComponent {

  private gridApi!: GridApi<any>;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;
  search?: string;
  shipmentChargeableCode?: string;
  shipmentChargeableCodes: string[] =[];
  shipmentChargeableTitle?: string;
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
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "shipmentChargeableCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "shipmentChargeableTitle",
      headerName: 'Title',
      width: 260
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

  public rowDataSelected!: ShipmentChargeable[];
  public rowData!: ShipmentChargeable[];
  public context: any;

  constructor(
    private shipmentChargeableService: ShipmentChargeableService,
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

  onGridReady(params: GridReadyEvent<any>) {

    this.gridApi = params.api;
    this.gridApi.hideOverlay();
  }

  openFilterContent(content: TemplateRef<any>) {

    if (this.isMobileScreen && content) {

      this.isCollapsed = false;
      this.offcanvasService.open(content, { position: 'end' });

    } else {

      this.isCollapsed = !this.isCollapsed;
    }
  }
  
  // #region shipmentChargeableCodeTAG
  addShipmentChargeableCodeTag(event: KeyboardEvent) {

    const data = this.shipmentChargeableCode?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.shipmentChargeableCodes.includes(data);

      if (!isDataExist) this.shipmentChargeableCodes.push(data.replace(',', ''));

      setTimeout(() => this.shipmentChargeableCode = "", 0);
    }
  }

  removeShipmentChargeableCodeTag(shipmentChargeableCode: string) {

    lodash.remove(this.shipmentChargeableCodes, code => code === shipmentChargeableCode);
  }

  pasteShipmentChargeableCodeTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splittedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newShipmentChargeableCodes = lodash.difference(splittedData, this.shipmentChargeableCodes);

      if (newShipmentChargeableCodes && newShipmentChargeableCodes.length > 0) this.shipmentChargeableCodes.push(...newShipmentChargeableCodes);

      setTimeout(() => this.shipmentChargeableCode = "", 0);
    }
  }
  // #endregion shipmentChargeableCodeTAG

  onShipmentChargeableSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getSelectedRows(); }

  onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

  onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
    this.shipmentChargeableTitle = null;
    this.shipmentChargeableCode = "";
    this.shipmentChargeableCodes = [];
    this.activeStatus = null;
    this.enableStatus = null;
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTSCHG"])) return;

    this.loadData(1, this.pageSize);
    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWSCHG"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipmentChargeable());
  }

  exportAction(event: any) {

    if (!this.permission.canPerformAction(["EXPSCHG"])) return;

    this.gridApi.exportDataAsExcel();
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLSCHG"])) return;

    if (row.data.shipmentChargeableId && row.data.shipmentChargeableCode) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.shipmentChargeable(row.data.shipmentChargeableId, row.data.shipmentChargeableTitle ?? row.data.shipmentChargeableCode, row.data));
    }
  }

  params() {

    return {

      search: this.search ?? null,
      shipmentChargeableCodes: this.shipmentChargeableCode ? [...this.shipmentChargeableCodes, this.shipmentChargeableCode] : this.shipmentChargeableCodes ?? [],
      shipmentChargeableTitle: this.shipmentChargeableTitle ?? null,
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
          field: 'shipmentChargeableTitle',
          status: 'asc'
        }
      ]
    };
  }
  
  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.shipmentChargeableService.loadData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];

        this.total = res.total;
        this.currentPage = res.currentPage;
        this.lastPage = res.lastPage;
        this.perPage = res.perPage;
        this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0) ? 1 : 0);
        this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;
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

  goToPrevious(event: any) { this.loadData(this.currentPage - 1, this.pageSize); }

  goToNext(event: any) { this.loadData(this.currentPage + 1, this.pageSize); }

  goToLast(event: any) { this.loadData(this.lastPage, this.pageSize); }
}
