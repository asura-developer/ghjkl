import { Component, HostListener, TemplateRef } from '@angular/core';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { ColDef, GridApi, GridReadyEvent, ValueGetterParams } from '@ag-grid-community/core';
import { ActiveStatusOption, EnableStatusOption, PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { CellActiveStatusComponent } from 'src/app/components/cell-active-status/cell-active-status.component';
import { CellEnableStatusComponent } from 'src/app/components/cell-enable-status/cell-enable-status.component';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal, NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { PermissionService } from 'src/app/data/services/permission.service';
import { CustomerAddressService } from '../customer-address.service';
import { createLocationTitle } from 'src/app/core/helpers/common.helper';
import { Customer, CustomerSelection } from 'src/app/data/models/customer.model';
import { ConfirmationModalComponent } from 'src/app/pages/shared/confirmation-modal/confirmation-modal.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-customer-address-list',
  templateUrl: './customer-address-list.component.html',
  styleUrl: './customer-address-list.component.scss'
})
export class CustomerAddressListComponent {

  	private gridApi!: GridApi<any>;
	height: string = (window.innerHeight - 406 - 218) + 'px';
	filterHeight: string = (window.innerHeight - 406) + 'px';
	mainData?: any;
	customerData?: Customer;
	activeStatusOption: any[] = ActiveStatusOption;
	enableStatusOption: any[] = EnableStatusOption;
	search?: string;
	activeStatus?: number = null;
	enableStatus?: number = null;
	total: number = 0;
	currentPage: number = 1;
	lastPage: number = 1;
	perPage: number = 1;
	firstRowIndex: number = 1;
	lastRowIndex: number = 1;
	pageSize: number = PageSizeOption[0].value;
	notAllowEdit: boolean = false;
	isCollapsed = true;
	isMobileScreen: boolean = false;

	public defaultColDef: ColDef = {
		minWidth: 80,
		width: 180,
		editable: false,
		sortable: true,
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
			sortable: false,
			minWidth: 50,
			maxWidth: 50,
		},
		{
			field: 'action',
			headerName: 'Action',
			cellRendererParams: { deleted_status: 1, primary_status: 1 },
			cellClass: 'locked-col',
			lockPosition: 'left',
			sortable: false,
			minWidth: 140,
			maxWidth: 140,
			checkboxSelection: true,
			headerCheckboxSelection: true,
		},
		{
			field: "addressTitle",
			headerName: 'Address Title',
			cellRenderer: (params) => { return params.data.addressTitle ? params.data.addressTitle : '-'; },
		},
		{
			field: "contactEmail",
			headerName: 'Contact Email',
			cellRenderer: (params) => { return params.data.contactEmail ? params.data.contactEmail : '-'; },
		},
		{
			field: "contactName",
			headerName: 'Contact Name',
		},
		{
			field: "contactPhone",
			headerName: 'Contact Phone',
		},
		{
			field: "address",
			headerName: 'Address',
			width: 320,
		},
		{
			field: "customerAddresses",
			headerName: 'Location',
			width: 320,
			cellRenderer: (params) => { return createLocationTitle(params.data); }
		},
		{
			field: 'activeStatus',
			headerName: 'Active',
			cellRenderer: CellActiveStatusComponent,
			minWidth: 100,
			maxWidth: 100
		},
		{
			field: 'enableStatus',
			headerName: 'Enable',
			cellRenderer: CellEnableStatusComponent,
			minWidth: 100,
			maxWidth: 100
		}
	];

	public rowDataSelected!: any[];
	public rowData!: any[];
	public context: any;

	constructor(
		private customerAddressService: CustomerAddressService,
		private tabMenuService: TabMenuService,
		private spinner: NgxSpinnerService,
		private modalService: NgbModal,
		private offcanvasService: NgbOffcanvas,
		private permission: PermissionService,
		private toastr: ToastrService
	) { 
		this.mainData = this;
		this.context = { componentParent: this };
	}

	ngOnInit(): void {

		this.gridFixedSize();

		this.searchAction();
	}

	@HostListener('window:resize', ['$event'])
	onResize(event: any) { this.gridFixedSize() }

	gridFixedSize() {

		let grid_height = window.innerHeight - 406 - 218;
		this.isMobileScreen = window.innerWidth <= 576 ? true : false;

		if (grid_height <= 250) { grid_height = 250; }

		if (!this.isMobileScreen) {

			this.isCollapsed = true;
			this.offcanvasService.dismiss();
		}

		this.height = grid_height + 'px';
		this.filterHeight = grid_height + 48 + 'px';
	}

	onGridReady(params: GridReadyEvent<any>) {

		this.gridApi = params.api;
		this.gridApi.hideOverlay();
	}

	openFilterContent(content: TemplateRef<any>) {

		if (this.isMobileScreen && content) {

			this.isCollapsed = true;
			
			this.offcanvasService.open(content, { position: 'end' });

		} else {

			this.isCollapsed = !this.isCollapsed;
		}
	}

	onCustomerAddressSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getSelectedRows(); }

	onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

	onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

	searchKeyPressed(event: any) {

		if (event.keyCode == 13 && this.search && this.search.length > 0) {

			this.searchAction();
		}
	}

	resetAction() {

		this.search = null;
		this.activeStatus = null;
		this.enableStatus = null;
	}

	searchAction() {

		if (!this.permission.canPerformAction(["LSTCAD"])) return;

		this.loadData(1, this.pageSize);

		this.offcanvasService.dismiss('');
	}

	newAction(event: any) {

		if (!this.permission.canPerformAction(["NEWCAD"])) return;

		const customer: CustomerSelection = {
			customerId: this.mainData.data.customerId,
			username: this.mainData.data.username,
			accountNumber: this.mainData.data.accountNumber,
			fullName: this.mainData.data.fullName,
			customerName: this.mainData.data.customerName,
		}

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerAddress(customer.username, customer.customerName ?? customer.username, { customer }));
	}

	exportAction(event: any) {

		if (!this.permission.canPerformAction(["EXPCAD"])) return;

		this.gridApi.exportDataAsExcel();
	}

	rowActionSelected(row: any) {

		if (!this.permission.canPerformAction(["DTLCAD"])) return;

		if (row.data.customerAddressId) {

			const customer: CustomerSelection = {
				customerId: this.mainData.data.customerId,
				username: this.mainData.data.username,
				accountNumber: this.mainData.data.accountNumber,
				fullName: this.mainData.data.fullName,
				customerName: this.mainData.data.customerName,
			}

			row.data.customer = customer;

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerAddress(row.data.customerAddressId, row.data.addressTitle ?? customer.username, row.data));
		}
	}

	rowActionSetPrimary(row: any) {

		if (row.data.primaryStatus === 1) return;

		if (!this.permission.canPerformAction(["DELCAD"])) return;

		if(row && row.data.customerAddressId) {

			if (row.data.customerAddressId) {
		
				const modalRef = this.modalService.open(ConfirmationModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'sm' });

				modalRef.componentInstance.title = 'Confirmation!';
				modalRef.componentInstance.message = `Do you want to set primary?`;
				modalRef.componentInstance.cancelButtonText = 'Cancel';
				modalRef.componentInstance.confirmButtomText = 'Confirm';
				modalRef.result.then((result) => {

					if (result === 1) this.setPrimaryData(row.data.customerAddressId);
				});
			}
		}
	}

	rowActionDeleted(row: any) {

		if (!this.permission.canPerformAction(["DELCAD"])) return;
	
		if(row && row.data.customerAddressId) {
	
			if (row.data.customerAddressId) {
		
				const modalRef = this.modalService.open(ConfirmationModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'sm' });

				modalRef.componentInstance.title = 'Confirmation!';
				modalRef.componentInstance.cancelButtonText = 'Cancel';
				modalRef.componentInstance.deleteButtonText = 'Delete';
				modalRef.componentInstance.confirmRequired = true;
				modalRef.result.then((result) => {

					if (result === 2) this.deleteData(row.data.customerAddressId);
				});
			}
		}
	}

	deleteData(customerAdddressId: string) {
    
		if(!customerAdddressId || !this.mainData.data.customerId) return;
		
		this.spinner.show();
	
		this.customerAddressService.deleteData({ customerId: this.mainData.data.customerId, customerAddressIds: [customerAdddressId] }).subscribe({
		  
			next: (res: any) => {

				if ((res.success) ?? false) {
		
					this.toastr.success('Customer address deleted successfully!', 'Success');

					this.loadData(1, this.pageSize);
				}
		
				this.spinner.hide();
			},
			error: (err: ResponseError) => {
		
				this.toastr.error(err.message, 'Operation');

				this.spinner.hide();
			}
		});
	}

	setPrimaryData(customerAddressId: string) {

		if (!customerAddressId || !this.permission.canPerformAction(["UDPCAD", "SAVCAD"])) return;
		
		this.spinner.show();
	
		this.customerAddressService.setPrimaryData({ customerAddressId }).subscribe({
		  
			next: (res: any) => {

				if ((res.success) ?? false) {
		
					this.toastr.success('Primary address has been set!', 'Success');

					this.loadData(1, this.pageSize);
				}
		
				this.spinner.hide();
			},
			error: (err: ResponseError) => {
		
				this.toastr.error(err.message, 'Operation');

				this.spinner.hide();
			}
		});
	}

	params() {

		return {

			search: this.search?.trim() ?? null,
			customerId: this.mainData.data?.customerId ?? null,
			activeStatus: this.activeStatus ? this.activeStatus : null,
			enableStatus: this.enableStatus ? this.enableStatus : null,
			requestFields: ["activeStatus", "enableStatus"],
			sorting: [
				{
					field: 'createdAt',
					status: 'asc'
				}
			]
		};
	}

	loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();
		this.rowData = [];
		this.rowDataSelected = [];
		this.customerAddressService.loadData(this.params(), pageNum, pageSize).subscribe({

			next: (res: any) => {

				const data = res && res.data ? res.data : [];
				this.total = res.total;
				this.currentPage = res.currentPage;
				this.lastPage = res.lastPage;
				this.perPage = res.perPage;
				this.firstRowIndex = ((this.currentPage - 1) * this.perPage) + ((data.length > 0) ? 1 : 0);
				this.lastRowIndex = ((this.currentPage - 1) * this.perPage) + data.length;
				this.rowData = data.map(row => ({ ...row, allowedEdit: true }));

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