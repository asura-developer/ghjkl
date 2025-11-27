import { ColDef, GridReadyEvent, ValueGetterParams } from '@ag-grid-community/core';
import { Component, HostListener } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { CompanyPaymentMethodService } from '../company-payment-method.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { CompanyPaymentMethodSelection } from 'src/app/data/models/customer.model';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-company-payment-method-modal',
  templateUrl: './company-payment-method-modal.component.html',
  styleUrl: './company-payment-method-modal.component.scss'
})
export class CompanyPaymentMethodModalComponent {

	height: string = (window.innerHeight - 400) + 'px';
	multipleSelected: boolean = false;
	search?: string;
	excludeCompanyPaymentMethodIds: string[] = [];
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
			maxWidth: 50,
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
			field: "companyPaymentMethodCode",
			headerName: 'Code',
			minWidth: 100,
			maxWidth: 100,
		},
		{
			field: 'paymentMethodTitle',
			headerName: 'Title',
			minWidth: 220,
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
			field: "companypaymentMethodCode",
			headerName: 'Code',
			minWidth: 100,
			maxWidth: 100,
		},
		{
			field: 'paymentMethodTitle',
			headerName: 'Title',
			minWidth: 220,
			flex: 1
		}
	];

	public rowDataSelected!: any[];
	public rowData!: any[];
	public context: any;
	public gridApi: any;

	constructor(
		public modal: NgbActiveModal,
		private companyPaymentMethodService: CompanyPaymentMethodService,
		private spinner: NgxSpinnerService,
		private toastr: ToastrService
	) { this.context = { componentParent: this }; }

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

		this.loadData(1, this.pageSize);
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

		if (row.data) { this.modal.close({ companyPaymentMethod: row.data }); }
	}

	rowsActionSelected() {

		if (this.multipleSelected && this.rowDataSelected.length > 0) {

			let companyPaymentMethodData: CompanyPaymentMethodSelection[] = this.rowDataSelected;

			this.modal.close({ companyPaymentMethods: companyPaymentMethodData });
		}
	}

	params() {

		return {

			search: this.search,
			excludeCompanyPaymentMethodIds: this.excludeCompanyPaymentMethodIds ?? [],
			activeStatus: 1,
			enableStatus: 1
		};
	}

	loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();

		// Clear All Data
		this.rowData = [];
		this.rowDataSelected = [];

		this.companyPaymentMethodService.loadModalData(this.params(), pageNum, pageSize).subscribe({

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
