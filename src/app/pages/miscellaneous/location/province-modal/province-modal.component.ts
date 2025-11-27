import {Component, HostListener} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {LocationService} from '../location.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {OneColumnDef, OneGridApi, OneGridReadyEvent} from "../../../../one-grid";

@Component({
  selector: 'province-modal',
  templateUrl: './province-modal.component.html',
  styleUrl: './province-modal.component.scss'
})
export class ProvinceModalComponent {

  multipleSelected: boolean = false;
  excludeProvinceIds: string[] = [];
  countryIds: string[] = [];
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
      field: "provinceCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: "provinceShortCode",
      headerName: 'Short Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'provinceTitle',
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
      field: "provinceCode",
      headerName: 'Code',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: "provinceShortCode",
      headerName: 'Short Code',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'provinceTitle',
      headerName: 'Title',
      minWidth: 220,
      flex: 1
    }
  ];

  public rowDataSelected: any[] = [];
  public rowData: any[] = [];
  public context: any;
  public gridApi: OneGridApi<any>;

  constructor(
    public modal: NgbActiveModal,
    private locationService: LocationService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {

    this.context = { componentParent: this };
  }

  ngOnInit(): void { }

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

    if (row.data) { this.modal.close({ province: row.data }); }
  }

  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected && this.rowDataSelected?.length > 0) {

      this.modal.close({ provinces: this.rowDataSelected });
    }
  }

  params() {

    return {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      countryIds: this.countryIds ?? [],
      excludeProvinceIds: this.excludeProvinceIds ?? [],
      sorting: [
        {
          field: "provinceTitle",
          status: "asc"
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.locationService.loadProvinceModalData(this.params(), pageNum, pageSize).subscribe({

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
