import { ColDef, GridReadyEvent, ValueGetterParams } from '@ag-grid-community/core';
import { Component, HostListener } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { CompanySystemModuleService } from '../company-system-module.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-company-system-module-modal',
  templateUrl: './company-system-module-modal.component.html',
  styleUrls: ['./company-system-module-modal.component.scss']
})
export class CompanySystemModuleModalComponent {

  multipleSelected: boolean = false;
  excludeCompanySystemModuleIds: string[] = [];

  height: string = (window.innerHeight - 353) + 'px';
  search?: string;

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
      maxWidth: 50
    },
    {
      field: 'action',
      headerName: '#',
      cellClass: 'locked-col',
      lockPosition: 'left',
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: "systemModuleCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'moduleTitle',
      headerName: 'Title',
      width: 220,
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
      field: "systemModuleCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'moduleTitle',
      headerName: 'Title',
      width: 220,
      flex: 1
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;
  public gridApi: any;

  constructor(
    public modal: NgbActiveModal,
    private companySystemModuleService: CompanySystemModuleService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { this.context = { componentParent: this }; }


  ngOnInit(): void { }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 353;
    if (grid_height <= 350) { grid_height = 350; }
    this.height = grid_height + 'px';
  }

  onGridReady(params: GridReadyEvent<any>) {

    this.gridApi = params.api;
    this.gridApi.hideOverlay();

    if (this.multipleSelected) {

      this.gridApi.setGridOption('columnDefs', this.multipleSelectColumnDefs);
    }
    this.loadData();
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

    if (row.data) { this.modal.close({ companySystemModule: row.data }); }
  }

  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected.length > 0) {

      this.modal.close({ companySystemModules: this.rowDataSelected });
    }
  }

  params() {

    return {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      showAuthorityStatus: 1,
      excludeCompanySystemModuleIds: this.excludeCompanySystemModuleIds ?? [],
      sorting: [
        {
          field: "systemModuleCode",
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
    this.companySystemModuleService.loadModalData(this.params()).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];
        this.total = res.total;
        this.currentPage = res.currentPage;
        this.lastPage = res.lastPage;
        this.perPage = res.perPage;
        this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + 1;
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
