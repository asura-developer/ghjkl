import { Component, HostListener, OnInit } from '@angular/core';
import { ColDef, GridApi, GridReadyEvent, ValueGetterParams } from '@ag-grid-community/core';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { SubCompanyService } from '../sub-company.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';

@Component({
	selector: 'app-sub-company-list',
	templateUrl: './sub-company-list.component.html',
	styleUrls: ['./sub-company-list.component.scss']
})

export class SubCompanyListComponent implements OnInit{

	private gridApi!: GridApi<any>;
	height: string = (window.innerHeight - 406 - 48) + 'px';
	search?: string
	total: number = 0;
	currentPage: number = 1;
	lastPage: number = 1;
	perPage: number = 1;
	firstRowIndex: number = 1;
	lastRowIndex: number = 1;
	public isCollapsed = true;

	public defaultColDef: ColDef = {
		minWidth: 80,
		width: 120,
		editable: false,
		sortable: true,
		unSortIcon: false,
		resizable: true,
		suppressHeaderMenuButton: true,
	};

	public columnDefs: ColDef[] = [
		{
			field: 'rowNumber',
			headerName: 'Nº',
			valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
			cellClass: 'locked-col',
			lockPosition: 'left',
			sortable: false,
			maxWidth: 60,
		},
		{
			field: 'action',
			headerName: 'Action',
			cellClass: 'locked-col',
			lockPosition: 'left',
			sortable: false,
			maxWidth: 120,
			checkboxSelection: true,
			headerCheckboxSelection: true,
		},
		{
			field: "sub_company_code",
			headerName: 'Sub-Company Code',
			width: 140
		},
		{
			field: "company.company_title",
			headerName: 'Company',
			width: 240
		},
		{
			field: 'sub_company_title',
			headerName: 'Sub-Company Title',
			width: 240
		},
		{
			field: 'active_at',
			headerName: 'Active Date',
			width: 160
		},
		{
			field: 'expire_at',
			headerName: 'Expire Date',
			width: 160
		}
	];

	public rowDataSelected!: any[];
	public rowData!: any[];
	public context: any;

	constructor(
		private subCompanyService: SubCompanyService,
		private tabMenuService: TabMenuService,
		private spinner: NgxSpinnerService,
		private toastr: ToastrService
	) {
		this.context = { componentParent: this };
	}

	ngOnInit(): void {

		this.gridFixedSize();
	}

	@HostListener('window:resize', ['$event'])
	onResize(event: any) { this.gridFixedSize() }

	gridFixedSize(){

		let grid_height = window.innerHeight - 406 - 48;
		if(grid_height <= 350){ grid_height = 350; }
		this.height = grid_height + 'px';
	}

	onGridReady(params: GridReadyEvent<any>) {

		this.gridApi = params.api;
		this.gridApi.hideOverlay();
	}

	onSelectionChanged(event: any) {

		this.rowDataSelected = this.gridApi.getSelectedRows();
	}

	searchKeyPressed(event: any){

		if(event.keyCode == 13 && this.search && this.search.length > 0){

			this.searchAction();
		}
	}

	resetAction(){

		this.search = null;
	}

	searchAction(){

		this.loadData();
	}

	newAction(event:any){

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.subCompany());
	}

	rowActionSelected(row: any) {

		if(row.data.sub_company_id && row.data.sub_company_code){

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.subCompany(row.data.sub_company_id, row.data.sub_company_code, row.data));
		}
	}

	params(){

		return {
			'search': this.search,
			'paginate': 10
		};
	}

	loadData(page: number = 1){

		this.spinner.show();

		// Clear Data
		this.rowData = [];
		this.rowDataSelected = [];

		this.subCompanyService.loadData(this.params(), page).subscribe({

			next: (res: any) => {

				const data = res && res.data ? res.data : [];
				this.total = res.total;
				this.currentPage = res.currentPage;
				this.lastPage = res.lastPage;
				this.perPage = res.perPage;
				this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0 ) ? 1 : 0);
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

	goToFirst(event:any){ this.loadData(1); }
	goToPrevious(event:any){ this.loadData(this.currentPage - 1); }
	goToNext(event:any) { this.loadData(this.currentPage + 1); }
	goToLast(event:any) { this.loadData(this.lastPage); }
}


