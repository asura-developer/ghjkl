import {Component, HostListener, Input} from '@angular/core';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {QuotationService} from "../quotation.service";
import {QuotationSelection} from "../../../../data/models/quotation.model";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";
import {OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import { ResponseError } from 'src/app/core/helpers/response-error';

@Component({
  selector: 'app-quotation-modal',
  templateUrl: './quotation-modal.component.html',
  styleUrl: './quotation-modal.component.scss'
})
export class QuotationModalComponent {
  height: string = (window.innerHeight - 400) + 'px';
  multipleSelected: boolean = false;
  search?: string;
  @Input() customerId?: string;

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
      field: "masterQuoteNumber",
      headerName: 'Quotation Number',
      minWidth: 200,
      maxWidth: 200,
    },
    {
      field: 'quoteNumber',
      headerName: 'Title',
      minWidth: 220,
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
      headerName: '#',
      maxWidth: 38,
      minWidth: 38,
      cellRendererParams: { gotoDetailButtonStatus: 1 },
    },
    {
      field: "masterQuoteNumber",
      headerName: 'Code',
      minWidth: 200,
      maxWidth: 200,
    },
    {
      field: 'quoteNumber',
      headerName: 'Title',
      minWidth: 220,
      flex: 1
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;
  public gridApi: OneGridApi<any>;

  constructor(
    public modal: NgbActiveModal,
    private quotationService: QuotationService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {
    this.context = {componentParent: this};
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 400;
    if (grid_height <= 350) {
      grid_height = 350;
    }
    this.height = grid_height + 'px';
  }

  onGridReady(params: OneGridReadyEvent<any>) {

    this.gridApi = params.api;


    setTimeout(() => this.loadData(1))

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

    this.loadData(1);
  }

  rowActionSelected(row: any) {

    if (row.data) {
      this.modal.close({quotation: row.data});
    }
  }

  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected.length > 0) {

      let QuotationData: QuotationSelection[] = this.rowDataSelected;

      this.modal.close({quotation: QuotationData});
    }
  }

  params() {

    return {
      customerIds: this.customerId ? [this.customerId] : [],
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {
  
    this.spinner.show();
  
    // Clear All Data
    this.rowData = [];
    this.rowDataSelected = [];
  
    this.quotationService.loadData(this.params()).subscribe({
  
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
