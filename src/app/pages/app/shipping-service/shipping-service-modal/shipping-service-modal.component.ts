import {Component, HostListener} from '@angular/core';
import {PageSizeOption} from "../../../../data/models/constants/title-status-option.const";
import {OneColumnDef, OneGridReadyEvent} from "../../../../one-grid";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {ShippingService} from "../shipping.service";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ShippingServiceSelection} from "../../../../data/models/shipping-service.modal";
import {ResponseError} from "../../../../core/helpers/response-error";

@Component({
  selector: 'app-shipping-service-modal',
  templateUrl: './shipping-service-modal.component.html',
  styleUrl: './shipping-service-modal.component.scss'
})
export class ShippingServiceModalComponent {

  height: string = (window.innerHeight - 400) + 'px';
  multipleSelected: boolean = false;
  search?: string;
  excludeShipmentServiceIds: string[] = [];
  total: number = 0;
  currentPage: number = 1;
  lastPage: number = 1;
  perPage: number = 1;
  firstRowIndex: number = 1;
  lastRowIndex: number = 1;
  pageSize: number = PageSizeOption[0].value;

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
      field: "shippingServiceCode",
      headerName: 'Code',
      maxWidth: 100,
      minWidth: 100,
      sortable: true,
    },
    {
      field: 'shippingServiceTitle',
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
      field: "shippingServiceCode",
      headerName: 'Code',
      maxWidth: 100,
      minWidth: 100,
      sortable: true,
    },
    {
      field: 'shippingServiceTitle',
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
    private logisticService: ShippingService,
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

    if (row.data) { this.modal.close({ shippingServices: row.data }); }
  }

  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected.length > 0) {

      let shippingServiceData: ShippingServiceSelection[] = this.rowDataSelected;

      this.modal.close({ shippingServices: shippingServiceData });
    }
  }

  params() {

    return {

      search: this.search,
      excludeShipmentServiceIds: this.excludeShipmentServiceIds ?? [],
      showOptionStatus: 1,
      activeStatus: 1,
      enableStatus: 1
    };
  }


  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear All Data
    this.rowData = [];
    this.rowDataSelected = [];

    this.logisticService.loadModalData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        this.rowData = res && res.data ? res.data : [];

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }

}
