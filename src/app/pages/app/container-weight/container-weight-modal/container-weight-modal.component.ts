import {Component, HostListener} from '@angular/core';
import {AgGridAngular} from "@ag-grid-community/angular";
import {ComponentsModule} from "../../../../components/components.module";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NgStyle} from "@angular/common";
import {PageSizeOption} from "../../../../data/models/constants/title-status-option.const";
import {ColDef, GridReadyEvent, ValueGetterParams} from "@ag-grid-community/core";
import {RowActionComponent} from "../../../../components/row-action/row-action.component";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ShippingTermSelection} from "../../../../data/models/shipping-term.model";
import {ContainerWeightService} from "../container-weight.service";
import {ContainerWeightSelection} from "../../../../data/models/container-weight.model";

@Component({
  selector: 'app-container-weight-modal',
  standalone: true,
  imports: [
    AgGridAngular,
    ComponentsModule,
    ReactiveFormsModule,
    NgStyle,
    FormsModule
  ],
  templateUrl: './container-weight-modal.component.html',
  styleUrl: './container-weight-modal.component.scss'
})
export class ContainerWeightModalComponent {

  height: string = (window.innerHeight - 400) + 'px';
  multipleSelected: boolean = false;
  search?: string;
  excludeContainerWeightIds: string[] = [];
  total: number = 0;
  currentPage: number = 1;
  lastPage: number = 1;
  perPage: number = 1;
  firstRowIndex: number = 1;
  lastRowIndex: number = 1;
  pageSize: number = PageSizeOption[0].value;

  public defaultColDef: ColDef = {
    minWidth: 80,
    width: 120,
    editable: false,
    sortable: false,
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
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: '#',
      cellRenderer: RowActionComponent,
      cellClass: 'locked-col',
      lockPosition: 'left',
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: "containerWeightCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'containerWeightTitle',
      headerName: 'Title',
      minWidth: 220,
      flex: 1
    }
  ];

  public multipleSelectColumnDefs: ColDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: '',
      cellClass: 'locked-col',
      lockPosition: 'left',
      minWidth: 50,
      maxWidth: 50,
      headerCheckboxSelection: true,
      checkboxSelection: true,
    },
    {
      field: "containerWeightCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'containerWeightTitle',
      headerName: 'Title',
      minWidth: 220,
      flex: 1
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;
  public gridApi: any;

  constructor(
    public modal: NgbActiveModal,
    private containerWeightService: ContainerWeightService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { this.context = { componentParent: this }; }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 400;
    if (grid_height <= 350) { grid_height = 350; }
    this.height = grid_height + 'px';
  }

  onGridReady(params: GridReadyEvent<any>) {

    this.gridApi = params.api;
    this.gridApi.hideOverlay();

    if (this.multipleSelected) {

      this.gridApi.setGridOption('columnDefs', this.multipleSelectColumnDefs);
    }

    this.loadData(1, this.pageSize);
  }

  onSelectionChanged(event: any) {

    this.rowDataSelected = this.gridApi.getSelectedRows();
  }

  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
  }

  searchAction() {

    this.loadData(1, this.pageSize);
  }

  rowActionSelected(row: any) {

    if (row.data) { this.modal.close({ containerWeight: row.data }); }
  }

  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected.length > 0) {

      let containerWeightData: ContainerWeightSelection[] = this.rowDataSelected;

      this.modal.close({ containerWeight: containerWeightData });
    }
  }

  params() {

    return {

      search: this.search,
      excludeContainerWeightIds: this.excludeContainerWeightIds ?? [],
      activeStatus: 1,
      enableStatus: 1
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear All Data
    this.rowData = [];
    this.rowDataSelected = [];

    try {
      // Load static data
      const data = this.getStaticData();

      this.total = data.length;
      this.currentPage = pageNum;
      this.lastPage = Math.ceil(data.length / (pageSize || this.pageSize));
      this.perPage = pageSize || this.pageSize;
      this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + 1;
      this.lastRowIndex = Math.min(this.firstRowIndex + this.perPage - 1, data.length);
      this.rowData = data.slice(this.firstRowIndex - 1, this.lastRowIndex);

      this.spinner.hide();
    } catch (error) {
      this.spinner.hide();
      this.toastr.error("Failed to load static data", "Error");
    }
  }

  // loadData(pageNum: number = 1, pageSize?: number) {
  //
  //   this.spinner.show();
  //
  //   // Clear All Data
  //   this.rowData = [];
  //   this.rowDataSelected = [];
  //
  //   this.shipmentMethodService.loadModalData(this.params(), pageNum, pageSize).subscribe({
  //
  //     next: (res: any) => {
  //
  //       const data = res && res.data ? res.data : [];
  //
  //       this.total = res.total;
  //       this.currentPage = res.currentPage;
  //       this.lastPage = res.lastPage;
  //       this.perPage = res.perPage;
  //       this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + 1;
  //       this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;
  //       this.rowData = data;
  //
  //       this.spinner.hide();
  //     },
  //     error: (err: ResponseError) => {
  //
  //       this.spinner.hide();
  //
  //       this.toastr.error(err.message, "Listing");
  //     }
  //   });
  // }

  private getStaticData(): any[] {
    return [
      { containerWeightId: '1', containerWeightCode: 'CWC001', containerWeightTitle: 'Container Weight 1' },
      { containerWeightId: '2', containerWeightCode: 'CWC002', containerWeightTitle: 'Container Weight 2' },
      { containerWeightId: '3', containerWeightCode: 'CWC003', containerWeightTitle: 'Container Weight 3' },
      { containerWeightId: '4', containerWeightCode: 'CWC004', containerWeightTitle: 'Container Weight 4' },
      { containerWeightId: '5', containerWeightCode: 'CWC005', containerWeightTitle: 'Container Weight 5' }
    ];
  }

  pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

  goToFirst(event: any) { this.loadData(1, this.pageSize); }

  goToPrevious(event: any) { this.loadData(this.currentPage - 1, this.pageSize); }

  goToNext(event: any) { this.loadData(this.currentPage + 1, this.pageSize); }

  goToLast(event: any) { this.loadData(this.lastPage, this.pageSize); }


}
