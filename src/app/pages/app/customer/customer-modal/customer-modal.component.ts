import {Component, HostListener} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {CustomerService} from '../customer.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {CustomerSelection} from 'src/app/data/models/customer.model';
import {ToastrService} from 'ngx-toastr';
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {getCustomerList} from "../../shipment/mock-data/customer-selection.mock-data";
import { ResponseError } from 'src/app/core/helpers/response-error';

@Component({
  selector: 'app-customer-modal',
  templateUrl: './customer-modal.component.html',
  styleUrl: './customer-modal.component.scss'
})
export class CustomerModalComponent {

	height: string = (window.innerHeight - 400) + 'px';
	multipleSelected: boolean = false;
	search?: string;
	parentCustomerStatus: number = 0;
	excludeCustomerIds: string[] = [];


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
			field: "accountNumber",
			headerName: 'Account Nº',
			minWidth: 140,
			maxWidth: 140,
		},
		{
			field: "customerName",
			headerName: 'Customer Name',
      minWidth: 220,
      maxWidth: 220,
		},
		{
			field: 'fullName',
			headerName: 'Contact Name',
      minWidth: 220,
      maxWidth: 220,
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
			field: "accountNumber",
			headerName: 'Account Nº',
			minWidth: 120,
			maxWidth: 120,
		},
		{
			field: "username",
			headerName: 'Username',
			minWidth: 120,
			maxWidth: 120,
		},
		{
			field: 'fullName',
			headerName: 'Full Name',
			minWidth: 220,
      maxWidth: 220,
			flex: 1
		}
	];

	public rowDataSelected!: any[];
	public rowData!: any[];
	public context: any;
	public gridApi: any;

	constructor(
		public modal: NgbActiveModal,
		private customerService: CustomerService,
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

		if (row.data) { this.modal.close({ customer: row.data }); }
	}

	rowsActionSelected() {

		if (this.multipleSelected && this.rowDataSelected.length > 0) {

			let customerData: CustomerSelection[] = this.rowDataSelected;

			this.modal.close({ customers: customerData });
		}
	}

	params() {

		return {

			search: this.search,
      showLocationStatus:1,
      		// parentCustomerStatus: this.parentCustomerStatus ?? null,
			excludeCustomerIds: this.excludeCustomerIds ?? [],
			activeStatus: 1,
			enableStatus: 1
		};
	}

	// loadData(pageNum: number = 1, pageSize?: number) {

	// 	this.spinner.show();

	// 	// Clear All Data
	// 	this.rowData = [];
	// 	this.rowDataSelected = [];

    // const response = getCustomerList();
    // this.rowData = response.payload.data;

    // this.spinner.hide();

	// }


  loadData(pageNum: number = 1, pageSize?: number) {
  
		this.spinner.show();
  
		// Clear All Data
		this.rowData = [];
		this.rowDataSelected = [];
  
		this.customerService.loadModalData(this.params(), pageNum, pageSize).subscribe({
  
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
