import { ColDef, GridReadyEvent, ValueGetterParams } from '@ag-grid-community/core';
import { Component, HostListener } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CompanyCurrencyService } from '../company-currency.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-company-currency-modal',
  templateUrl: './company-currency-modal.component.html',
  styleUrl: './company-currency-modal.component.scss'
})
export class CompanyCurrencyModalComponent {

  	multipleSelected: boolean = false;
	excludeCurrencyIds: string[] = [];
	height: string = (window.innerHeight - 400) + 'px';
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
		suppressHeaderMenuButton: true,
	};

	public columnDefs: ColDef[] = [
		{
			field: 'rowNumber',
			headerName: 'Nº',
			valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
			cellClass: 'locked-col',
			lockPosition: 'left',
			minWidth: 60,
			maxWidth: 60,
		},
		{
			field: 'action',
			headerName: 'Action',
			cellClass: 'locked-col',
			lockPosition: 'left',
			minWidth: 80,
			maxWidth: 80,
		},
		{
			field: "currencyCode",
			headerName: 'Code',
			minWidth: 120,
			maxWidth: 120,
		},
		{
			field: 'currencyTitle',
			headerName: 'Title',
			minWidth: 360,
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
			maxWidth: 50
		},
		{
			field: 'action',
			headerName: '',
			cellClass: 'locked-col',
			lockPosition: 'left',
			minWidth: 50,
			maxWidth: 50,
			headerCheckboxSelection: true,
			checkboxSelection: true
		},
		{
			field: "currencyCode",
			headerName: 'Code',
			minWidth: 120,
			maxWidth: 120,
		},
		{
			field: 'currencyTitle',
			headerName: 'Title',
			minWidth: 360,
			flex: 1
		}
	];

	public rowDataSelected!: any[];
	public rowData!: any[];
	public context: any;
	public gridApi: any;

	constructor(
		public modal: NgbActiveModal,
		private companyCurrencyService: CompanyCurrencyService,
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

		this.loadData();
	}

	rowActionSelected(row: any) {

		if (row.data) { this.modal.close({ companyCurrency: row.data }); }
	}

	rowsActionSelected() {

		if (this.multipleSelected && this.rowDataSelected && this.rowDataSelected?.length > 0) {

		this.modal.close({ companyCurrencies: this.rowDataSelected });
		}
	}

	params() {

		return {
			search: this.search,
			activeStatus: 1,
			enableStatus: 1,
			sorting: [
				{
					field: "currencyCode",
					status: "asc"
				}
			]
		};
	}

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear All Data
    this.rowData = [];
    this.rowDataSelected = [];

    try {
      // Load static data
      const data = this.getStaticData();

      this.total = data.length;
      this.currentPage = pageNum;
      this.lastPage = Math.ceil(data.length / (pageSize || this.pageSize));
      this.perPage = pageSize || this.pageSize;
      this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + 1;
      this.lastRowIndex = Math.min(this.firstRowIndex + this.perPage - 1, data.length);
      this.rowData = data.slice(this.firstRowIndex - 1, this.lastRowIndex);

      this.spinner.hide();
    } catch (error) {
      this.spinner.hide();
      this.toastr.error("Failed to load static data", "Error");
    }
  }

  getStaticData() {
    return [
      {currencyId:"1", currencyCode: 'USD', currencySymbol: '$', currencyTitle: 'United States Dollar' },
      {currencyId:"2", currencyCode: 'EUR', currencySymbol: '€', currencyTitle: 'Euro' },
      {currencyId:"3", currencyCode: 'JPY', currencySymbol: '¥', currencyTitle: 'Japanese Yen' },
      {currencyId:"4", currencyCode: 'GBP', currencySymbol: '£', currencyTitle: 'British Pound Sterling' },
    ];
  }

	// loadData(pageNum: number = 1, pageSize?: number) {
  //
	// 	this.spinner.show();
  //
	// 	// Clear Data
	// 	this.rowData = [];
	// 	this.rowDataSelected = [];
  //
	// 	this.companyCurrencyService.loadModalData(this.params(), pageNum, pageSize).subscribe({
  //
	// 		next: (res: any) => {
  //
	// 			const data = res && res.data ? res.data : [];
	// 			this.total = res.total;
	// 			this.currentPage = res.currentPage;
	// 			this.lastPage = res.lastPage;
	// 			this.perPage = res.perPage;
	// 			this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + 1;
	// 			this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;
	// 			this.rowData = data;
  //
	// 			this.spinner.hide();
	// 		},
	// 		error: (err: ResponseError) => {
  //
	// 			this.spinner.hide();
  //
	// 			this.toastr.error(err.message, "Selection");
	// 		}
	// 	});
	// }

	pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

	goToFirst(event: any) { this.loadData(1, this.pageSize); }

	goToPrevious(event: any) { this.loadData(this.currentPage - 1, this.pageSize); }

	goToNext(event: any) { this.loadData(this.currentPage + 1, this.pageSize); }

	goToLast(event: any) { this.loadData(this.lastPage, this.pageSize); }
}
