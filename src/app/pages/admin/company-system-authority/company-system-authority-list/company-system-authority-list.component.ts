import {Component, HostListener, TemplateRef} from '@angular/core';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {CompanySystemAuthorityService} from '../company-system-authority.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {CompanySystemModuleService} from '../../company-system-module/company-system-module.service';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {
  CompanySystemModuleModalComponent
} from '../../company-system-module/company-system-module-modal/company-system-module-modal.component';
import lodash from 'lodash';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {OneGridApi} from 'src/app/one-grid/core/instants/one-grid-api.class';
import {OnePaginationParams} from 'src/app/one-grid/core/models/one-pagination-types.model';
import {OnePageSizeOption} from 'src/app/one-grid/core/models/constants/one-pagination.constant';
import {OneColumnDef} from 'src/app/one-grid/core/models/one-column-def-types.model';
import {OneGridReadyEvent} from 'src/app/one-grid/core/models/one-grid-types.model';

@Component({
  selector: 'app-company-system-authority-list',
  templateUrl: './company-system-authority-list.component.html',
  styleUrl: './company-system-authority-list.component.scss'
})
export class CompanySystemAuthorityListComponent {

  	private gridApi!: OneGridApi<any>;
	height: string = (window.innerHeight - 406 - 48) + 'px';
	filterHeight: string = (window.innerHeight - 406) + 'px';
	activeStatusOption: any[] = ActiveStatusOption;
	enableStatusOption: any[] = EnableStatusOption;
	search?: string;
	systemAuthorityCode?: string;
	systemAuthorityCodes: string[] = [];
	authorityTitle?: string;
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
			field: 'companySystemModule.moduleTitle',
			headerName: 'Module Title',
			maxWidth: 200,
			minWidth: 200,
			sortable: true,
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
			alignContent: 'center',
		},
		{
			field: 'expireAt',
			headerName: 'Expire Date',
			maxWidth: 160,
			minWidth: 160,
			sortable: true,
			alignContent: 'center',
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

	// public defaultColDef: ColDef = {
	// 	minWidth: 80,
	// 	width: 200,
	// 	editable: false,
	// 	sortable: true,
	// 	unSortIcon: false,
	// 	resizable: true,
	// 	suppressHeaderMenuButton: true
	// };

	// public columnDefs: ColDef[] = [
	// 	{
	// 		field: 'rowNumber',
	// 		headerName: 'Nº',
	// 		valueGetter: (params: ValueGetterParams) => { return (((params.context.componentParent.currentPage - 1) * params.context.componentParent.perPage) + (params.node.rowIndex + 1)); },
	// 		cellClass: 'locked-col',
	// 		lockPosition: 'left',
	// 		sortable: false,
	// 		minWidth: 50,
	// 		maxWidth: 50,
	// 	},
	// 	{
	// 		field: 'action',
	// 		headerName: 'Action',
	// 		cellRenderer: RowActionComponent,
	// 		cellClass: 'locked-col',
	// 		lockPosition: 'left',
	// 		sortable: false,
	// 		checkboxSelection: true,
	// 		headerCheckboxSelection: true,
	// 		minWidth: 100,
	// 		maxWidth: 100,
	// 	},
	// 	{
	// 		field: "companySystemModule.moduleTitle",
	// 		headerName: 'Module',
	// 	},
	// 	{
	// 		field: "systemAuthorityCode",
	// 		headerName: 'Code',
	// 		minWidth: 120,
	// 		maxWidth: 120
	// 	},
	// 	{
	// 		field: "authorityTitle",
	// 		headerName: 'Title',
	// 	},
	// 	{
	// 		field: "activeAt",
	// 		headerName: 'Active Date',
	// 		cellRenderer: (data) => { return data.value ? data.value : APP_DATETIME_PLACEHOLDER; },
	// 	},
	// 	{
	// 		field: "expireAt",
	// 		headerName: 'Expire Date',
	// 		cellRenderer: (data) => { return data.value ? data.value : APP_DATETIME_PLACEHOLDER; },
	// 	},
	// 	{
	// 		field: 'activeStatus',
	// 		headerName: 'Active',
	// 		cellRenderer: CellActiveStatusComponent,
	// 		minWidth: 100,
	// 		maxWidth: 100,
	// 	},
	// 	{
	// 		field: 'enableStatus',
	// 		headerName: 'Enable',
	// 		cellRenderer: CellEnableStatusComponent,
	// 		minWidth: 100,
	// 		maxWidth: 100,
	// 	}
	// ];

	public rowDataSelected!: any[];
	public rowData!: any[];
	public context: any;

	constructor(
		private companySystemAuthorityService: CompanySystemAuthorityService,
		private companySystemModuleService: CompanySystemModuleService,
		private tabMenuService: TabMenuService,
		private modalService: NgbModal,
		private spinner: NgxSpinnerService,
		private offcanvasService: NgbOffcanvas,
		private permission: PermissionService,
		private toastr: ToastrService
	) { this.context = { componentParent: this }; }

	ngOnInit(): void {

		this.gridFixedSize();
	}

	@HostListener('window:resize', ['$event'])
	onResize(event: any) { this.gridFixedSize() }

	gridFixedSize() {

		let grid_height = window.innerHeight - 406 - 48;
		this.isMobileScreen = window.innerWidth <= 576 ? true : false;

		if (grid_height <= 350) { grid_height = 350; }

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

	//#region Module Search
	companySystemModule: any;
	companySystemModuleId: any;
	companySystemModuleTypeaheadSearching =  false;

	resetCompanySystemModuleSelection() {

		this.companySystemModule = {};
		this.companySystemModuleId = null;
		this.selectItemCompanySystemModuleChanged(null);
	}

	typeaheadSetCompanySystemModule: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
		debounceTime(500),
		distinctUntilChanged(),
		tap(() => this.companySystemModuleTypeaheadSearching = true),
		switchMap((term) => {

			if(term.trim() === '') {

				this.companySystemModuleTypeaheadSearching = false;

				return of([]);
			}

			return term.trim().length > 0 ? this.companySystemModuleService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
		}),
		tap(() => this.companySystemModuleTypeaheadSearching = false),
	);

	selectItemCompanySystemModuleChanged(result: any) {

		const selectedCompanySystemModule = result?.item;

		this.setCompanySystemModule(selectedCompanySystemModule ?? {});
		this.companySystemModuleId = selectedCompanySystemModule && selectedCompanySystemModule.companySystemModuleId ? selectedCompanySystemModule.companySystemModuleId : undefined;
	}

	focusoutCompanySystemModule() { this.refillCompanySystemModule(); }

	refillCompanySystemModule() {

		let companySystemModule = this.companySystemModule ?? {};
		this.companySystemModule = {};

		setTimeout(() => { this.companySystemModule = companySystemModule });
	}

	buttonSelectCompanySystemModuleClicked() {

		const modalRef = this.modalService.open(CompanySystemModuleModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

		modalRef.result.then((result) => {

			let companySystemModule = result?.companySystemModule ?? null;

			if (companySystemModule && companySystemModule?.companySystemModuleId) {

				this.setCompanySystemModule(companySystemModule);
				this.companySystemModuleId = companySystemModule?.companySystemModuleId;
			}
		}, () => {});
	}

	setCompanySystemModule(companySystemModule: any){

		companySystemModule && this.companySystemModule?.companySystemModuleId != companySystemModule?.companySystemModuleId
			? this.companySystemModule = companySystemModule ?? {}
			: this.refillCompanySystemModule();

		setTimeout(() => (document.activeElement as HTMLElement).blur());
	}

	// #region SystemAuthorityCodeTAG
	addSystemAuthorityCodeTag(event: KeyboardEvent) {

		const data = this.systemAuthorityCode?.trim();

		if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

		  const isDataExist = this.systemAuthorityCodes.includes(data);

		  if (!isDataExist) this.systemAuthorityCodes.push(data.replace(',', ''));

		  setTimeout(() => this.systemAuthorityCode = "", 0);
		}
	}

	removeSystemAuthorityCodeTag(username: string) {

	lodash.remove(this.systemAuthorityCodes, name => name === username);
	}

	pasteSystemAuthorityCodeTag(event: ClipboardEvent) {

		const data = event.clipboardData.getData('text/plain').trim();

		if (data && data.length > 0) {

			const separator = data.includes(",") ? "," : "\n";
			const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
			const newSystemAuthorityCodes = lodash.difference(splitedData, this.systemAuthorityCodes);

			if (newSystemAuthorityCodes && newSystemAuthorityCodes.length > 0) this.systemAuthorityCodes.push(...newSystemAuthorityCodes);

			setTimeout(() => this.systemAuthorityCode = "", 0);
		}
	}
	// #endregion SystemAuthorityCodeTAG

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
		this.authorityTitle = null;
		this.systemAuthorityCode = "";
		this.systemAuthorityCodes = [];
		this.activeStatus = null;
		this.enableStatus = null;
		this.companySystemModule = null;
		this.selectItemCompanySystemModuleChanged(null);
	}

	searchAction() {

		if (!this.permission.canPerformAction(["LSTCSA"])) return;

		this.loadData(1, this.pageSize);

		this.offcanvasService.dismiss('');
	}

	newAction(event: any) { }

	rowActionSelected(row: any) {

		if (!this.permission.canPerformAction(["DTLCSA"])) return;

		if (row.data.companySystemAuthorityId && row.data.systemAuthorityCode) {

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companySystemAuthority(row.data.companySystemAuthorityId, row.data.authorityTitle ?? row.data.systemAuthorityCode, row.data));
		}
	}

	params() {

		return {

			search: this.search ?? null,
			companySystemModuleIds: this.companySystemModuleId ? [this.companySystemModuleId] : [],
			systemAuthorityCodes: this.systemAuthorityCode ? [...this.systemAuthorityCodes, this.systemAuthorityCode] : this.systemAuthorityCodes ?? [],
			authorityTitle: this.authorityTitle ?? null,
			activeStatus: this.activeStatus ? this.activeStatus : null,
			enableStatus: this.enableStatus ? this.enableStatus : null,
			requestFields: [
				"company",
				"companySystemModule",
				"activeStatus",
				"enableStatus",
				"activeAt",
				"expireAt"
			],
			sorting: [
				{
					field: 'companySystemModule',
					status: 'asc'
				},
				{
					field: 'systemAuthorityCode',
					status: 'asc'
				}
			]
		};
	}

	loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();
		this.rowData = [];
		this.rowDataSelected = [];

		this.companySystemAuthorityService.loadData(this.params(), pageNum, pageSize).subscribe({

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
