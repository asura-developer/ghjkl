import {Component, HostListener} from '@angular/core';
import {PageSizeOption} from "../../../../data/models/constants/title-status-option.const";
import {OneColumnDef, OneGridGetRowIdParams, OneGridReadyEvent, OnePageSizeOption, OnePaginationParams} from "../../../../one-grid";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {ItemChargeService} from "../item-charge.service";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ResponseError} from "../../../../core/helpers/response-error";
import {ItemChargeSelection} from "../../../../data/models/item-charge.model";

@Component({
  selector: 'app-item-charge-modal',
  templateUrl: './item-charge-modal.component.html',
  styleUrl: './item-charge-modal.component.scss'
})
export class ItemChargeModalComponent {

  height: string = (window.innerHeight - 400) + 'px';
  multipleSelected: boolean = false;
  search?: string;
  excludeItemChargeIds: string[] = [];
  
  pageSize: number = OnePageSizeOption[0];
  paginate: OnePaginationParams = {
    total: 0,
    currentPage: 1,
    lastPage: 1,
    perPage: 1,
    firstRowIndex: 1,
    lastRowIndex: 1,
  };

  public defaultColumnDef: OneColumnDef<any> = {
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
      maxWidth: 38,
      minWidth: 38,
      cellRendererParams: { gotoDetailButtonStatus: 1 },
    },
    {
      field: "itemChargeCode",
      headerName: 'Code',
      maxWidth: 100,
      minWidth: 100,
      sortable: true,
    },
    {
      field: 'itemChargeTitle',
      headerName: 'Title',
      maxWidth: 400,
      minWidth: 400,
      sortable: true,
    }
  ];

  public multipleSelectColumnDefs: OneColumnDef<any>[] = [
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
      headerName: '',
      maxWidth: 38,
      minWidth: 38,
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: "itemChargeCode",
      headerName: 'Code',
      maxWidth: 100,
      minWidth: 100,
      sortable: true,
    },
    {
      field: 'itemChargeTitle',
      headerName: 'Title',
      maxWidth: 400,
      minWidth: 400,
      sortable: true,
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;
  public gridApi: any;

  constructor(
    public modal: NgbActiveModal,
    private itemChargeSvc: ItemChargeService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { this.context = { componentParent: this }; }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 400;
    if (grid_height <= 350) { grid_height = 350; }
    this.height = grid_height + 'px';
  }

  onGridReady(params: OneGridReadyEvent<any>) {

    this.gridApi = params.api;

    setTimeout(() => this.loadData(1));
  }

  onSelectionChanged(event: any) {

    this.rowDataSelected = this.gridApi.getRowDataSelected();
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

    if (row.data) { this.modal.close({ itemCharges: row.data }); }
  }

  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected.length > 0) {

      let itemChargeData: ItemChargeSelection[] = this.rowDataSelected;

      this.modal.close({ itemCharges: itemChargeData });
    }
  }

  params() {

    return {

      search: this.search,
      excludeItemChargeIds: this.excludeItemChargeIds ?? [],
      activeStatus: 1,
      enableStatus: 1

    };
  }


  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear All Data
    this.rowData = [];
    this.rowDataSelected = [];

    this.itemChargeSvc.loadModalData(this.params(), pageNum, pageSize).subscribe({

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

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.itemChargeId; }

}
