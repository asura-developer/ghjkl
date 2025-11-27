import { Component, HostListener, TemplateRef} from '@angular/core';
import { CompanyUserSystemRoleService } from '../company-user-system-role.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { NgxSpinnerService } from 'ngx-spinner';
import { ActiveStatusOption, APP_DATETIME_FORMAT, EnableStatusOption } from 'src/app/data/models/constants/title-status-option.const';
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import lodash from 'lodash';
import { PermissionService } from 'src/app/data/services/permission.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { OnePageSizeOption } from 'src/app/one-grid/core/models/constants/one-pagination.constant';
import { OnePaginationParams } from 'src/app/one-grid/core/models/one-pagination-types.model';
import { OneColumnDef } from 'src/app/one-grid/core/models/one-column-def-types.model';
import { OneGridApi } from 'src/app/one-grid/core/instants/one-grid-api.class';
import { OneGridReadyEvent } from 'src/app/one-grid/core/models/one-grid-types.model';

@Component({
	selector: 'app-company-user-system-role-list',
	templateUrl: './company-user-system-role-list.component.html',
	styleUrls: ['./company-user-system-role-list.component.scss'],
})
export class CompanyUserSystemRoleListComponent {

	private gridApi!: OneGridApi<any>;
	protected height: string = (window.innerHeight - 406) + 'px';
	protected activeStatusOption: any[] = ActiveStatusOption;
	protected enableStatusOption: any[] = EnableStatusOption;
	protected search?: string;
	protected companySystemRoleCode?: string;
	protected companySystemRoleCodes: string[] = [];
	protected roleTitle?: string;
	protected activeStatus?: number = null;
	protected enableStatus?: number = null;
	protected allowedEdit: boolean = true;
	protected notAllowEdit: boolean = false;
	protected isCollapsed: boolean = true;
	protected isMobileScreen: boolean = false;
	protected pageSize: number = OnePageSizeOption[0];
	protected paginate: OnePaginationParams = {
		total: 0,
		currentPage: 1,
		lastPage: 1,
		perPage: 1,
		firstRowIndex: 1,
		lastRowIndex: 1,
	};

	protected defaultColumnDef: OneColumnDef<any> = {
		sortable: false,
		editable: false,
		minWidth: 60,
		maxWidth: 220,
		alignContent: 'left',
		checkboxSelection: false,
		headerCheckboxSelection: false,
		suppressHeaderMenuButton: true,
	};
	
	protected columnDefs: OneColumnDef<any>[] = [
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
			field: 'companySystemRoleCode',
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

	protected rowDataSelected!: any[];
	protected rowData!: any[];
	protected context: any;

	constructor(
		private companyUserSystemRoleService: CompanyUserSystemRoleService,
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

	// #region CompanySystemRoleCodeTAG
	addCompanySystemRoleCodeTag(event: KeyboardEvent) {

		const data = this.companySystemRoleCode?.trim();

		if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

			const isDataExist = this.companySystemRoleCodes.includes(data);

			if (!isDataExist) this.companySystemRoleCodes.push(data.replace(',', ''));

			setTimeout(() => this.companySystemRoleCode = "", 0);
		}
	}

	removeCompanySystemRoleCodeTag(username: string) {

		lodash.remove(this.companySystemRoleCodes, name => name === username);
	}

	pasteCompanySystemRoleCodeTag(event: ClipboardEvent) {

		const data = event.clipboardData.getData('text/plain').trim();

		if (data && data.length > 0) {

		const separator = data.includes(",") ? "," : "\n";
		const companySystemRoleCodes = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
		const newCompanySystemRoleCodes = lodash.difference(companySystemRoleCodes, this.companySystemRoleCodes);

		if (newCompanySystemRoleCodes && newCompanySystemRoleCodes.length > 0) this.companySystemRoleCodes.push(...newCompanySystemRoleCodes);

		setTimeout(() => this.companySystemRoleCode = "", 0);
		}
	}
	// #endregion CompanySystemRoleCodeTAG

	onRoleSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

	onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

	onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

	searchKeyPressed(event: any) {

		if (event.keyCode == 13 && this.search && this.search.length > 0) {

			this.searchAction();
		}
	}

	resetAction() {

		this.companySystemRoleCode = "";
		this.companySystemRoleCodes = [];
		this.search = "";
		this.roleTitle = "";
		this.activeStatus = null;
		this.enableStatus = null;
	}

	searchAction() {

		if (!this.permission.canPerformAction(["LSTSSR"])) return;

		this.loadData(1, this.pageSize);

		this.offcanvasService.dismiss('');
	}

	newAction(event: any) {

		if (!this.permission.canPerformAction(["NEWSSR"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyUserSystemRole());
	}

	rowActionSelected(row: any) {

		if (!this.permission.canPerformAction(["DTLSSR"])) return;

		if (row.data.companySystemRoleId && row.data.companySystemRoleCode) {

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyUserSystemRole(row.data.companySystemRoleId, row.data.roleTitle ?? row.data.companySystemRoleCode, row.data));
		}
	}

	private params() {

		return {
			search: this.search ?? null,
			roleTitle: this.roleTitle ?? null,
			companySystemRoleCodes: this.companySystemRoleCode ? [...this.companySystemRoleCodes, this.companySystemRoleCode] : this.companySystemRoleCodes ?? [],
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
					field: 'companySystemRoleCode',
					status: 'asc'
				}
			]
		};
	}

	private loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();
		this.rowData = [];
		this.rowDataSelected = [];
		this.companyUserSystemRoleService.loadData(this.params(), pageNum, pageSize).subscribe({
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
