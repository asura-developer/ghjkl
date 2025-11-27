import {Component, HostListener} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {CompanySiteTypeService} from '../company-site-type.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {ToastrService} from 'ngx-toastr';
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";

@Component({
  selector: 'app-company-site-type-modal',
  templateUrl: './company-site-type-modal.component.html',
  styleUrl: './company-site-type-modal.component.scss'
})
export class CompanySiteTypeModalComponent {

  multipleSelected: boolean = false;
  excludeCompanySiteTypeIds: string[] = [];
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
      field: "systemSiteTypeCode",
      headerName: 'Code',
      maxWidth: 100
    },
    {
      field: 'siteTypeTitle',
      headerName: 'Title',
      width: 220,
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
      field: "systemSiteTypeCode",
      headerName: 'Code',
      maxWidth: 100
    },
    {
      field: 'siteTypeTitle',
      headerName: 'Title',
      width: 220,
      flex: 1
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;
  public gridApi: OneGridApi<any>;

  constructor(
    public modal: NgbActiveModal,
    private companySiteTypeService: CompanySiteTypeService,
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

    this.loadData(1);
  }

  rowActionSelected(row: any) {

    if (row.data) { this.modal.close({ companySiteType: row.data }); }
  }
  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected && this.rowDataSelected?.length > 0) {

      this.modal.close({ companySiteTypes: this.rowDataSelected });
    }
  }
  params() {

    return {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      excludeCompanySiteTypeIds: this.excludeCompanySiteTypeIds ?? [],
      sorting: [
        {
          field: "companySiteTypeCode",
          status: "asc"
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear Data
    this.rowData = [];
    this.rowDataSelected = [];

    this.companySiteTypeService.loadModalData(this.params(), pageNum, pageSize).subscribe({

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
  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.companySiteTypeId; }
}
