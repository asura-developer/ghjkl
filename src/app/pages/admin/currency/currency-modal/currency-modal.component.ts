import {Component, HostListener} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {CurrencyService} from '../currency.service';
import {ToastrService} from 'ngx-toastr';
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";

@Component({
  selector: 'app-currency-modal',
  templateUrl: './currency-modal.component.html',
  styleUrl: './currency-modal.component.scss'
})
export class CurrencyModalComponent {

  multipleSelected: boolean = false;
  excludeCurrencyIds: string[] = [];
  height: string = (window.innerHeight - 400) + 'px';
  search?: string;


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
      field: "currencyCode",
      headerName: 'Code',
      width: 120
    },
    {
      field: 'currencySymbol',
      headerName: 'Sign',
      width: 120
    },
    {
      field: 'currencyTitle',
      headerName: 'Title',
      width: 240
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
      headerName: '#',
      maxWidth: 38,
      minWidth: 38,
      cellRendererParams: { gotoDetailButtonStatus: 1 },
    },
    {
      field: "currencyCode",
      headerName: 'Code',
      width: 120
    },
    {
      field: 'currencySymbol',
      headerName: 'Sign',
      width: 120
    },
    {
      field: 'currencyTitle',
      headerName: 'Title',
      width: 240
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;
  public gridApi: OneGridApi<any>;

  constructor(
    public modal: NgbActiveModal,
    private currencyService: CurrencyService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { this.context = { componentParent: this }; }


  ngOnInit(): void { }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 400;
    if (grid_height <= 350) { grid_height = 350; }
    this.height = grid_height + 'px';
  }

  onGridReady(params: OneGridReadyEvent<any>) {

    this.gridApi = params.api;

    setTimeout(() => this.loadData());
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

    this.loadData();
  }

  rowActionSelected(row: any) {

    if (row.data) { this.modal.close({ currency: row.data }); }
  }

  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected && this.rowDataSelected?.length > 0) {

      this.modal.close({ currencies: this.rowDataSelected });
    }
  }
  params() {

    return {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      sorting: [
        {
          field: "currencyCode",
          status: "asc"
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear All Data
    this.rowData = [];
    this.rowDataSelected = [];

    try {
      // Load static data
      this.rowData = this.getStaticData();

      this.spinner.hide();
    } catch (error) {
      this.spinner.hide();
      this.toastr.error("Failed to load static data", "Error");
    }
  }

  getStaticData() {
    return [
      {currencyId:"1", currencyCode: 'USD', currencySymbol: '$', currencyTitle: 'United States Dollar' },
      {currencyId:"2", currencyCode: 'EUR', currencySymbol: '€', currencyTitle: 'Euro' },
      {currencyId:"3", currencyCode: 'JPY', currencySymbol: '¥', currencyTitle: 'Japanese Yen' },
      {currencyId:"4", currencyCode: 'GBP', currencySymbol: '£', currencyTitle: 'British Pound Sterling' },
    ];
  }

  // loadData(pageNum: number = 1, pageSize?: number) {
  //
  //   this.spinner.show();
  //
  //   // Clear Data
  //   this.rowData = [];
  //   this.rowDataSelected = [];
  //
  //   this.currencyService.loadModalData(this.params(), pageNum, pageSize).subscribe({
  //
  //     next: (res: any) => {
  //
  //       const data = res && res.data ? res.data : [];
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
  //       this.toastr.error(err.message, "Selection");
  //     }
  //   });
  // }

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.currencyId; }


}
