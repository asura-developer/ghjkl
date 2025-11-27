import {Component, HostListener, Input, OnInit} from '@angular/core';
import {ComponentsModule} from "../../../../components/components.module";
import {FormsModule} from "@angular/forms";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ResponseError} from "../../../../core/helpers/response-error";
import {NgStyle} from "@angular/common";
import {AgentService} from "../agent.service";
import {CompanyAgentSelection} from "../../../../data/models/agent.model";
import {OneColumnDef, OneGridApi, OneGridModule, OneGridReadyEvent} from "../../../../one-grid";

@Component({
  selector: 'app-agent-modal',
  standalone: true,
  imports: [
    ComponentsModule,
    FormsModule,
    NgStyle,
    OneGridModule
  ],
  templateUrl: './agent-modal.component.html',
  styleUrl: './agent-modal.component.scss'
})
export class AgentModalComponent implements OnInit {

  height: string = (window.innerHeight - 400) + 'px';
  @Input() multipleSelected: boolean = false;
  search?: string;
  @Input() excludeCompanyAgentIds: string[] = [];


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
      field: "agentCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'agentName',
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
      field: "agentCode",
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'agentName',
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
    private agentService: AgentService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {
    this.context = {componentParent: this};
  }

  ngOnInit() {
    // Ensure properties are initialized before the template is rendered
    if (!this.excludeCompanyAgentIds) {
      this.excludeCompanyAgentIds = [];
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 400;
    if (grid_height <= 350) {
      grid_height = 350;
    }
    this.height = grid_height + 'px';
  }

  onGridReady(params: OneGridReadyEvent) {

    this.gridApi = params.api;
    this.loadData(1);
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
      this.modal.close({companyAgents: row.data});
    }
  }

  rowsActionSelected() {

    if (this.multipleSelected && this.rowDataSelected.length > 0) {

      let companyAgentData: CompanyAgentSelection[] = this.rowDataSelected;

      this.modal.close({companyAgents: companyAgentData});
    }
  }

  params() {

    return {

      search: this.search,
      excludeCompanyAgentIds: this.excludeCompanyAgentIds ?? [],
      activeStatus: 1,
      enableStatus: 1
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear All Data
    this.rowData = [];
    this.rowDataSelected = [];

    this.agentService.loadModalData(this.params(), pageNum, pageSize).subscribe({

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
