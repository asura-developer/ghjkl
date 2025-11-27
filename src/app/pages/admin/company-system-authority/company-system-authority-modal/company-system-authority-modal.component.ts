import {Component, HostListener} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {CompanySystemAuthorityService} from '../company-system-authority.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {ResponseError} from 'src/app/core/helpers/response-error';
import lodash from 'lodash';
import {DatePipe} from '@angular/common';
import {ToastrService} from 'ngx-toastr';
import {OneColumnDef} from 'src/app/one-grid/core/models/one-column-def-types.model';
import {OneGridApi} from 'src/app/one-grid/core/instants/one-grid-api.class';
import {OneGridReadyEvent} from 'src/app/one-grid/core/models/one-grid-types.model';

@Component({
  selector: 'app-company-system-authority-modal',
  templateUrl: './company-system-authority-modal.component.html',
  styleUrl: './company-system-authority-modal.component.scss'
})
export class CompanySystemAuthorityModalComponent {

  height: string = (window.innerHeight - 353) + 'px';
  multipleSelected: boolean = false;
  excludeCompanySystemAuthorityIds: string[];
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
      field: 'systemAuthorityCode',
      headerName: 'Code',
      maxWidth: 100,
      minWidth: 100,
      alignContent: 'center',
      sortable: true,
    },
    {
      field: 'authorityTitle',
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
      field: 'systemAuthorityCode',
      headerName: 'Code',
      maxWidth: 100,
      minWidth: 100,
      sortable: true,
    },
    {
      field: 'authorityTitle',
      headerName: 'Title',
      maxWidth: 400,
      minWidth: 400,
      sortable: true,
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;
  public gridApi: OneGridApi<any>;

  constructor(
    public modal: NgbActiveModal,
    private companySystemAuthorityService: CompanySystemAuthorityService,
    private spinner: NgxSpinnerService,
    private datePipe: DatePipe,
    private toastr: ToastrService
  ) { this.context = { componentParent: this }; }


  ngOnInit(): void { }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 353;
    if (grid_height <= 350) { grid_height = 350; }
    this.height = grid_height + 'px';
  }

  onGridReady(params: OneGridReadyEvent<any>) {

    this.gridApi = params.api;

    setTimeout(() => this.loadData(1));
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

    if (row.data) { this.modal.close({ companySystemAuthority: row.data }); }
  }

  rowsActionSelected() {

    this.rowDataSelected = this.gridApi.getRowDataSelected();

    if (this.multipleSelected && this.rowDataSelected && this.rowDataSelected.length > 0) {

      let companySystemAuthorityData = [];

      this.rowDataSelected.forEach(func => {

        if (func.companySystemAuthorityId) {

          companySystemAuthorityData.push({

            companySystemAuthorityId: func.companySystemAuthorityId,
            systemAuthorityCode: func.systemAuthorityCode,
            authorityTitle: func.authorityTitle,
            selected: 0,
            activeAt: this.datePipe.transform(new Date(), "yyyy-MM-dd HH:mm:ss"),
            expireAt: null
          });
        }
      });

      this.modal.close({ companySystemAuthorities: companySystemAuthorityData });
    }
  }

  params() {

    return {
      search: this.search,
      excludeCompanySystemAuthorityIds: this.excludeCompanySystemAuthorityIds ?? [],
      activeStatus: 1,
      enableStatus: 1
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.companySystemAuthorityService.loadModalData(this.params()).subscribe({

      next: (res: any) => {

        const data = res && res.data ? res.data : [];

        // Remove Existing Company System Authority By companySystemAuthorityId
        this.rowData = lodash.filter(data, authority => {

          return !lodash.includes(this.excludeCompanySystemAuthorityIds, authority.companySystemAuthorityId);
        });

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Selection");
      }
    });
  }
}
