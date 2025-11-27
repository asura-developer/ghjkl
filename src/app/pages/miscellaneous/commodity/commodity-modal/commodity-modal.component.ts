import {Component, HostListener} from '@angular/core';
import {ComponentsModule} from "../../../../components/components.module";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NgStyle} from "@angular/common";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {CommodityService} from "../commodity.service";
import {CommoditySelection} from "../../../../data/models/commodity.model";
import {ResponseError} from "../../../../core/helpers/response-error";
import {OneGridModule} from "../../../../one-grid/one-grid.module";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";

@Component({
  selector: 'app-commodity-modal',
  standalone: true,
  imports: [
    ComponentsModule,
    ReactiveFormsModule,
    FormsModule,
    NgStyle,
    OneGridModule
  ],
  templateUrl: './commodity-modal.component.html',
  styleUrl: './commodity-modal.component.scss'
})
export class CommodityModalComponent {

  height: string = (window.innerHeight - 400) + 'px';
  multipleSelected: boolean = false;
  search?: string;
  excludeCommodityIds: string[] = [];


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
      field: "commodityCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'commodityTitle',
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
      field: "commodityCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'commodityTitle',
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
    private commodityService: CommodityService,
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

    this.loadData(1);
  }

  rowActionSelected(row: any) {

    if (row.data) { this.modal.close({ commodities: row.data }); }
  }

  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected.length > 0) {

      let commodityData: CommoditySelection[] = this.rowDataSelected;

      this.modal.close({ commodities: commodityData });
    }
  }

  params() {

    return {

      search: this.search,
      excludeCommodityIds: this.excludeCommodityIds ?? [],
      activeStatus: 1,
      enableStatus: 1
    };
  }


  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear All Data
    this.rowData = [];
    this.rowDataSelected = [];

    this.commodityService.loadModalData(this.params(), pageNum, pageSize).subscribe({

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

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.commodityTypeId; }

}
