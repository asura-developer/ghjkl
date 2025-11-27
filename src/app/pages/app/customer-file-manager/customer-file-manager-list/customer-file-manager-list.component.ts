import { Component, HostListener, TemplateRef } from '@angular/core';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { ActiveStatusOption, EnableStatusOption, PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal, NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { PermissionService } from 'src/app/data/services/permission.service';
import { Customer, CustomerSelection } from 'src/app/data/models/customer.model';
import { CustomerFileManagerService } from '../customer-file-manager.service';
import { ConfirmationModalComponent } from 'src/app/pages/shared/confirmation-modal/confirmation-modal.component';
import { ToastrService } from 'ngx-toastr';
import { hasRequiredAuthority } from 'src/app/core/helpers/authority.helper';
import { checkValidFileViewerExtension } from 'src/app/core/helpers/common.helper';
import { FileViewerModalComponent } from 'src/app/pages/shared/file/file-viewer-modal/file-viewer-modal.component';
import { OneColumnDef, OneGridApi, OneGridGetRowIdParams, OneGridReadyEvent, OnePageSizeOption, OnePaginationParams } from 'src/app/one-grid';

@Component({
  selector: 'app-customer-file-manager-list',
  templateUrl: './customer-file-manager-list.component.html',
  styleUrl: './customer-file-manager-list.component.scss'
})
export class CustomerFileManagerListComponent {

 	private gridApi!: OneGridApi<any>;
	height: string = (window.innerHeight - 406 - 218) + 'px';
	filterHeight: string = (window.innerHeight - 406) + 'px';
	mainData?: any;
	customerData?: Customer;
	activeStatusOption: any[] = ActiveStatusOption;
	enableStatusOption: any[] = EnableStatusOption;
	search?: string;
	activeStatus?: number = null;
	enableStatus?: number = null;
	notAllowEdit: boolean = false;
	isCollapsed = true;
	isMobileScreen: boolean = false;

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
      valueGetter(params) {
        return params.rowIndex + 1;
      },
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 120,
      minWidth: 120,
      cellRendererParams: { deleteButtonStatus: 1, viewButtonStatus: 1 },
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
		{
			field: "fileTitle",
			headerName: 'Title',
			maxWidth: 220,
			minWidth: 220
		},
		{
			field: "fileDescription",
			headerName: 'Description',
			maxWidth: 600,
			minWidth: 600
		},
		{
			field: "fileManager.fileTitle",
			headerName: 'File',
			valueGetter: (params) => { return params.data.fileManager?.fileTitle + "." + params.data.fileManager?.fileExtension; },
			maxWidth: 220,
			minWidth: 220,
		}
	];

	public rowDataSelected!: any[];
	public rowData!: any[];
	public context: any;

	constructor(
		private customerFileManagerService: CustomerFileManagerService,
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
	onResize(event: any) { this.gridFixedSize(); }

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

	onGridReady(params: OneGridReadyEvent<any>) {

		this.gridApi = params.api;
	}

	openFilterContent(content: TemplateRef<any>) {

		if (this.isMobileScreen && content) {

			this.isCollapsed = true;
			
			this.offcanvasService.open(content, { position: 'end' });

		} else {

			this.isCollapsed = !this.isCollapsed;
		}
	}

	onCustomerFileManagerSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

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

		if (!this.permission.canPerformAction(["LSTCDC"])) return;

		this.loadData(1, this.pageSize);

		this.offcanvasService.dismiss('');
	}

	newAction(event: any) {

		if (!this.permission.canPerformAction(["NEWCDC"])) return;

		const customer: CustomerSelection = {
			customerId: this.mainData.data.customerId,
			username: this.mainData.data.username,
			accountNumber: this.mainData.data.accountNumber,
			fullName: this.mainData.data.fullName,
			customerName: this.mainData.data.customerName,
		}

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerDocument(customer.accountNumber, customer.customerName ?? customer.accountNumber, { customer }));
	}

	rowActionView(row: any) {
		
		const fileManager = row.data.fileManager;
	
		if (!this.permission.canPerformAction(["VIWCDC"])) return;
		
		if (fileManager && fileManager.fileManagerId) {
		  
			if (!checkValidFileViewerExtension(row.data.fileManager.fileExtension)) {

				this.toastr.warning('File viwer not support this file type.', 'View File');

				return;
			}

			const modalRef = this.modalService.open(FileViewerModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
			modalRef.componentInstance.allowedDownload = hasRequiredAuthority(["DOWCDC"]);
			modalRef.componentInstance.file = fileManager;
		}
	}

	rowActionDeleted(row: any) {

		if (!this.permission.canPerformAction(["DELCDC"])) return;
	
		if(row && row.data.customerFileManagerId) {
	
			if (row.data.customerFileManagerId) {
		
				const modalRef = this.modalService.open(ConfirmationModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'sm' });

				modalRef.componentInstance.title = 'Confirmation!';
				modalRef.componentInstance.cancelButtonText = 'Cancel';
				modalRef.componentInstance.deleteButtonText = 'Delete';
				modalRef.componentInstance.confirmRequired = true;
				modalRef.result.then((result) => { if (result === 2) this.deleteData(row.data.customerFileManagerId); });
			}
		}
	}

	deleteData(customerFileManagerId: string) {
    
		if(!customerFileManagerId || !this.mainData.data.customerId) return;
		
		this.spinner.show();
	
		this.customerFileManagerService.deleteData({ customerFileManagerIds: [customerFileManagerId] }).subscribe({
		  
			next: (res: any) => {

				if ((res.success) ?? false) {
		
					this.toastr.success('File has been delete successfully!', 'Success');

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

	rowActionSelected(row: any) {

		if (!this.permission.canPerformAction(["DTLCDC"])) return;

		if (row.data.customerFileManagerId) {

			const customer: CustomerSelection = {
				customerId: this.mainData.data.customerId,
				username: this.mainData.data.username,
				accountNumber: this.mainData.data.accountNumber,
				fullName: this.mainData.data.fullName,
				customerName: this.mainData.data.customerName,
			}

			row.data.customer = customer;

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerDocumentOperation(row.data.customerFileManagerId, row.data?.fileTitle ?? customer.customerName, row.data));
		}
	}

	params() {

		return {

			search: this.search?.trim() ?? null,
			customerId: this.mainData.data?.customerId ?? null,
			activeStatus: this.activeStatus ? this.activeStatus : null,
			enableStatus: this.enableStatus ? this.enableStatus : null,
			requestFields: ["activeStatus", "enableStatus", "fileDescription", "fileManager"],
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

		this.customerFileManagerService.loadData(this.params(), pageNum, pageSize).subscribe({

			next: (res: any) => {

				const data = res && res.data ? res.data : [];
				this.paginate.total = res.total;
				this.paginate.currentPage = res.currentPage;
				this.paginate.lastPage = res.lastPage;
				this.paginate.perPage = res.perPage;
				this.paginate.firstRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + ((data.length > 0) ? 1 : 0);
				this.paginate.lastRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + data.length;
				this.paginate = { ...this.paginate };
				this.rowData = data.map(row => ({...row, allowedEdit: true}));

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

	goToPrevious(event: any) { this.loadData(this.paginate.currentPage - 1, this.pageSize); }

	goToNext(event: any) { this.loadData(this.paginate.currentPage + 1, this.pageSize); }

	goToLast(event: any) { this.loadData(this.paginate.lastPage, this.pageSize); }

	getRowId(params: OneGridGetRowIdParams<any>) { return params.data.id; }
}
