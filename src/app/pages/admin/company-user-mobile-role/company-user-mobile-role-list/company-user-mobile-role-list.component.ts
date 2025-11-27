import { GridReadyEvent } from '@ag-grid-community/core';
import { Component, HostListener, TemplateRef } from '@angular/core';
import { ActiveStatusOption, APP_DATETIME_FORMAT, EnableStatusOption } from 'src/app/data/models/constants/title-status-option.const';
import { CompanyUserMobileRoleService } from '../company-user-mobile-role.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import lodash from 'lodash';
import { PermissionService } from 'src/app/data/services/permission.service';
import { ToastrService } from 'ngx-toastr';
import { OneGridApi } from 'src/app/one-grid/core/instants/one-grid-api.class';
import { OnePaginationParams } from 'src/app/one-grid/core/models/one-pagination-types.model';
import { OnePageSizeOption } from 'src/app/one-grid/core/models/constants/one-pagination.constant';
import { OneColumnDef } from 'src/app/one-grid/core/models/one-column-def-types.model';
import { DatePipe } from '@angular/common';
import { OneGridReadyEvent } from 'src/app/one-grid/core/models/one-grid-types.model';

@Component({
  selector: 'app-company-user-mobile-role-list',
  templateUrl: './company-user-mobile-role-list.component.html',
  styleUrls: ['./company-user-mobile-role-list.component.scss']
})
export class CompanyUserMobileRoleListComponent {

  	private gridApi!: OneGridApi<any>;
	height: string = (window.innerHeight - 406) + 'px';
	activeStatusOption: any[] = ActiveStatusOption;
	enableStatusOption: any[] = EnableStatusOption;
	search?: string;
	allowedEdit: boolean = true;
	companyMobileRoleCode?: string;
	companyMobileRoleCodes: string[] = [];
	roleTitle?: string;
	activeStatus?: number = null;
	enableStatus?: number = null;
	isCollapsed: boolean = true;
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
	
	columnDefs: OneColumnDef<any>[] = [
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
			field: 'companyMobileRoleCode',
			headerName: 'Code',
			maxWidth: 100,
			minWidth: 100,
			sortable: true,
		},
		{
			field: 'roleTitle',
			headerName: 'Title',
			maxWidth: 200,
			minWidth: 200,
			sortable: true,
		},
		{
			field: 'activeAt',
			headerName: 'Active Date',
			maxWidth: 160,
			minWidth: 160,
			sortable: true,
			valueGetter: (params) => { return params?.data?.activeAt ? this.datePipe.transform(params.data.activeAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
		},
		{
			field: 'expireAt',
			headerName: 'Expire Date',
			maxWidth: 160,
			minWidth: 160,
			sortable: true,
			valueGetter: (params) => { return params?.data?.expireAt ? this.datePipe.transform(params.data.expireAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
		},
		{
			field: 'activeStatus',
			headerName: 'Active',
			maxWidth: 80,
			minWidth: 80,
		},
		{
			field: 'enableStatus',
			headerName: 'Enable',
			maxWidth: 80,
			minWidth: 80,
		},
	];

	public rowDataSelected!: any[];
	public rowData!: any[];
	public context: any;

	constructor(
		private companyUserMobileRoleService: CompanyUserMobileRoleService,
		private tabMenuService: TabMenuService,
		private spinner: NgxSpinnerService,
		private offcanvasService: NgbOffcanvas,
		private permission: PermissionService,
		private toastr: ToastrService,
		private datePipe: DatePipe,
	) {
		this.context = { componentParent: this };
	}

	ngOnInit(): void {

		this.gridFixedSize();
	}

	@HostListener('window:resize', ['$event'])
	onResize(event: any) { this.gridFixedSize() }

	gridFixedSize() {

		let grid_height = window.innerHeight - 406;

		this.isMobileScreen = window.innerWidth <= 576 ? true : false;

		if (grid_height <= 350) { grid_height = 350; }

		if (!this.isMobileScreen) {

			this.isCollapsed = true;

			this.offcanvasService.dismiss();
		}

		this.height = grid_height + 'px';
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

	// #region CompanyMobileRoleCodeTAG
	addCompanyMobileRoleCodeTag(event: KeyboardEvent) {

		const data = this.companyMobileRoleCode?.trim();

		if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

		const isDataExist = this.companyMobileRoleCodes.includes(data);

		if (!isDataExist) this.companyMobileRoleCodes.push(data.replace(',', ''));

		setTimeout(() => this.companyMobileRoleCode = "", 0);
		}
	}

	removeCompanyMobileRoleCodeTag(username: string) {

		lodash.remove(this.companyMobileRoleCodes, name => name === username);
	}

	pasteCompanyMobileRoleCodeTag(event: ClipboardEvent) {

		const data = event.clipboardData.getData('text/plain').trim();

		if (data && data.length > 0) {

		const separator = data.includes(",") ? "," : "\n";
		const companyMobileRoleCodes = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
		const newCompanyMobileRoleCodes = lodash.difference(companyMobileRoleCodes, this.companyMobileRoleCodes);

		if (newCompanyMobileRoleCodes && newCompanyMobileRoleCodes.length > 0) this.companyMobileRoleCodes.push(...newCompanyMobileRoleCodes);

		setTimeout(() => this.companyMobileRoleCode = "", 0);
		}
	}
	// #endregion CompanyMobileRoleCodeTAG

	onRoleSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

	onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

	onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

	searchKeyPressed(event: any) {

		if (event.keyCode == 13 && this.search && this.search.length > 0) {

			this.searchAction();
		}
	}

	resetAction() {

		this.search = null;
		this.roleTitle = null;
		this.companyMobileRoleCode = "";
		this.companyMobileRoleCodes = [];
		this.activeStatus = null;
		this.enableStatus = null;
	}

	searchAction() {

		if (!this.permission.canPerformAction(["LSTMBR"])) return;

		this.loadData(1, this.pageSize);

		this.offcanvasService.dismiss('');
	}

	newAction(event: any) {

		if (!this.permission.canPerformAction(["NEWMBR"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyUserMobileRole());
	}

	rowActionSelected(row: any) {

		if (!this.permission.canPerformAction(["DTLMBR"])) return;

		if (row.data.companyMobileRoleId && row.data.companyMobileRoleCode) {

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyUserMobileRole(row.data.companyMobileRoleId, row.data.roleTitle ?? row.data.companyMobileRoleCode, row.data));
		}
	}

	params() {

		return {
			search: this.search ?? null,
			roleTitle: this.roleTitle ?? null,
			companyMobileRoleCodes: this.companyMobileRoleCode ? [...this.companyMobileRoleCodes, this.companyMobileRoleCode] : this.companyMobileRoleCodes ?? [],
			activeStatus: this.activeStatus ? this.activeStatus : null,
			enableStatus: this.enableStatus ? this.enableStatus : null,
			requestFields: [
				"activeStatus",
				"enableStatus",
				"activeAt",
				"expireAt"
			],
			sorting: [
				{
					field: "roleTitle",
					status: "asc"
				}
			]
		};
	}

	loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();
		this.rowData = [];
		this.rowDataSelected = [];
		this.companyUserMobileRoleService.loadData(this.params(), pageNum, pageSize).subscribe({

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

				this.toastr.error(err.message, "Listing");
			}
		});
	}

	pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

	goToFirst(event: any) { this.loadData(1, this.pageSize); }

	goToPrevious(event: any) { this.loadData(this.paginate.currentPage - 1, this.pageSize); }

	goToNext(event: any) { this.loadData(this.paginate.currentPage + 1, this.pageSize); }

	goToLast(event: any) { this.loadData(this.paginate.lastPage, this.pageSize); }
}
