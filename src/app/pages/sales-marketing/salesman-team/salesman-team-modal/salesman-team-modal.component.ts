import {Component, HostListener} from "@angular/core";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {SalesmanTeamService} from "../salesman-team.service";
import {NgxSpinnerService} from "ngx-spinner";
import {ResponseError} from "src/app/core/helpers/response-error";
import {ToastrService} from "ngx-toastr";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";


@Component({
  selector: 'app-salesman-team-modal',
  templateUrl: './salesman-team-modal.component.html',
  styleUrl: './salesman-team-modal.component.scss'
})
export class SalesmanTeamModalComponent {

  multipleSelected: boolean = false;
  excludeSalesmanTeamIds: string[] = [];
  inAuthStatus: number = 0;
  showRelationStatus: number = 0;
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
      field: "salesReferenceId",
      headerName: 'Sales Ref',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'salesTeam.salesGroup.salesGroupTitle',
      headerName: 'Group',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'salesTeam.salesTeamTitle',
      headerName: 'Team',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'salesman.userAuth.fullName',
      headerName: 'Salesman',
      minWidth: 120,
      maxWidth: 120,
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
      field: "salesReferenceId",
      headerName: 'Sales Ref. ID',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'salesTeam.salesGroup.salesGroupTitle',
      headerName: 'Group',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'salesTeam.salesTeamTitle',
      headerName: 'Team',
      minWidth: 120,
      maxWidth: 120,
    },
    {
      field: 'salesman.fullName',
      headerName: 'Salesman',
      minWidth: 120,
      maxWidth: 120,
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;
  public gridApi: OneGridApi<any>;

  constructor(
    public modal: NgbActiveModal,
    private salesmanTeamService: SalesmanTeamService,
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

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {

    if (event.shiftKey && event.code === 'Enter') {

      this.searchAction();
    }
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

    if (row.data) { this.modal.close({ salesmanTeam: row.data }); }
  }

  rowsActionSelected() {

      if (this.multipleSelected && this.rowDataSelected && this.rowDataSelected?.length > 0) {

      this.modal.close({ salesmanTeams: this.rowDataSelected });
    }
  }

  params() {

    return {
      search: this.search,
      activeStatus: 1,
      enableStatus: 1,
      inAuthStatus: this.inAuthStatus ? 1 : 0,
      showRelationStatus: this.showRelationStatus ? 1 : 0,
      excludeSalesmanTeamIds: this.excludeSalesmanTeamIds ?? [],
      sorting: []
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear Data
    this.rowData = [];
    this.rowDataSelected = [];

    this.salesmanTeamService.loadModalData(this.params(), pageNum, pageSize).subscribe({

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

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.salesManTeamId; }

}
