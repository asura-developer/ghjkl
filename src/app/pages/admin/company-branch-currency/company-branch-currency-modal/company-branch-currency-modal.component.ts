import {Component, HostListener} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {CompanyBranchCurrencyService} from '../company-branch-currency.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {ResponseError} from '../../../../core/helpers/response-error';
import {ToastrService} from 'ngx-toastr';
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";
import {OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";

@Component({
  selector: 'app-company-branch-currency-modal',
  templateUrl: './company-branch-currency-modal.component.html',
  styleUrl: './company-branch-currency-modal.component.scss'
})
export class CompanyBranchCurrencyModalComponent {

  multipleSelected: boolean = false;
  excludeCurrencyIds: string[] = [];
  height: string = (window.innerHeight - 500) + 'px';
  search?: string;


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
      maxWidth: 38,
      minWidth: 38,
      cellRendererParams: { gotoDetailButtonStatus: 1 },
    },
    {
      field: "currencyCode",
      headerName: 'Code',
      maxWidth: 120,
      minWidth: 120
    },
    {
      field: 'currencySymbol',
      headerName: 'Sign',
      maxWidth: 180,
      minWidth: 180,
    },
    {
      field: 'currencyTitle',
      headerName: 'Title',
      maxWidth: 240,
      minWidth: 240,
      flex: 1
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
      field: "currencyCode",
      headerName: 'Code',
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: 'currencySymbol',
      headerName: 'Sign',
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: 'currencyTitle',
      headerName: 'Title',
      maxWidth: 240,
      minWidth: 240,
      flex: 1
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;
  public gridApi: OneGridApi<any>;

  constructor(
    public modal: NgbActiveModal,
    private companyBranchCurrencyService: CompanyBranchCurrencyService,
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

    this.rowDataSelected = this.gridApi.getRowDataSelected();

    if (this.multipleSelected && this.rowDataSelected && this.rowDataSelected?.length > 0) {

      this.modal.close({ currencies: this.rowDataSelected });
    }
  }

  params() {

    return {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      excludeCurrencyIds: this.excludeCurrencyIds ?? [],
      sorting: [
        {
          field: "currencyTitle",
          status: "asc"
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number){

    this.spinner.show();

    // Clear Data
    this.rowData = [];
    this.rowDataSelected = [];

    this.companyBranchCurrencyService.loadModalData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        this.rowData = res && res.data ? res.data : [];


        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Selection");
      }
    });
  }

}
