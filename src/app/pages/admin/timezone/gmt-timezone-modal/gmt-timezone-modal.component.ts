import {Component, HostListener} from '@angular/core';
import {NgxSpinnerService} from 'ngx-spinner';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {TimezoneService} from '../timezone.service';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {ToastrService} from 'ngx-toastr';
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";

@Component({
  selector: 'app-gmt-timezone-modal',
  templateUrl: './gmt-timezone-modal.component.html',
  styleUrl: './gmt-timezone-modal.component.scss'
})
export class GmtTimezoneModalComponent {

  	multipleSelected: boolean = false;
	excludeGmtTimezoneIds: string[] = [];
  	districtIds: string[] = [];
	height: string = (window.innerHeight - 400) + 'px';
	search?: string;


  pageSize: number = OnePageSizeOption[0];
  paginate: OnePaginationParams = {
    total: 0,
    currentPage: 1,
    lastPage: 1,
    perPage: 1,
    firstRowIndex: 1,
    lastRowIndex: 1,
  };

  defaultColumnDef: OneColumnDef<any> = {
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
      maxWidth: 62,
      minWidth: 62,
      cellRendererParams: { gotoDetailButtonStatus: 1 },
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
		{
			field: "gmt",
			headerName: 'GMT',
			minWidth: 100,
			maxWidth: 100
		},
		{
			field: "timezone",
			headerName: 'Timezone',
			minWidth: 200
		},
		{
			field: "countryShortCode",
			headerName: 'Short Code',
			minWidth: 100,
			maxWidth: 100
		},
		{
			field: 'countryName',
			headerName: 'Country',
			minWidth: 200,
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
			field: "gmt",
			headerName: 'GMT',
			minWidth: 100,
			maxWidth: 100
		},
		{
			field: "timezone",
			headerName: 'Timezone',
			minWidth: 200
		},
		{
			field: "countryShortCode",
			headerName: 'Short Code',
			minWidth: 100,
			maxWidth: 100
		},
		{
			field: 'countryName',
			headerName: 'Country',
			minWidth: 200,
			flex: 1
		}
	];

	public rowDataSelected: any[] = [];
	public rowData: any[] = [];
	public context: any;
	public gridApi: OneGridApi<any>;

	constructor(
		public modal: NgbActiveModal,
		private timezoneService: TimezoneService,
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

		setTimeout(() => this.loadData(1, this.pageSize));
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

		this.loadData(1, this.pageSize);
	}

	rowActionSelected(row: any) {

		if (row.data) { this.modal.close({ gmtTimezone: row.data }); }
	}

	rowsActionSelected() {

    this.rowDataSelected = this.gridApi.getRowDataSelected();

		if (this.multipleSelected && this.rowDataSelected && this.rowDataSelected?.length > 0) {

		  this.modal.close({ gmtTimezones: this.rowDataSelected });
		}
	}

	params() {

		return {

			search: this.search,
			activeStatus: 1,
			enableStatus: 1,
			excludeGmtTimezoneIds: this.excludeGmtTimezoneIds ?? [],
			sorting: [
				{
					field: "timezone",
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

		this.timezoneService.loadGmtModalData(this.params(), pageNum, pageSize).subscribe({

			next: (res: any) => {

				const data = res && res.data ? res.data : [];
        this.paginate.total = res.total;
        this.paginate.currentPage = res.currentPage;
        this.paginate.lastPage = res.lastPage;
        this.paginate.perPage = res.perPage;
        this.paginate.firstRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + ((data.length > 0) ? 1 : 0);
        this.paginate.lastRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + data.length;
        this.paginate = { ...this.paginate };
				this.rowData = data;

				this.spinner.hide();
			},
			error: (err: ResponseError) => {

				this.spinner.hide();

				this.toastr.error(err.message, "Selection");
			}
		});
	}

    pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

    goToFirst(event: any) { this.loadData(1, this.pageSize); }

    goToPrevious(event: any) { this.loadData(this.paginate.currentPage - 1, this.pageSize); }

    goToNext(event: any) { this.loadData(this.paginate.currentPage + 1, this.pageSize); }

    goToLast(event: any) { this.loadData(this.paginate.lastPage, this.pageSize); }

    getRowId(params: OneGridGetRowIdParams<any>) { return params.data.gtmTimezoneId; }
}
