import {Component, HostListener, TemplateRef} from '@angular/core';
import {SharedPreference} from 'src/app/core/storages/shared-preference';
import {BranchSelection, SubCompanySelection} from 'src/app/data/models/company.model';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {SiteService} from '../site.service';
import {SubCompanyService} from '../../sub-company/sub-company.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {SubCompanyModalComponent} from '../../sub-company/sub-company-modal/sub-company-modal.component';
import lodash from 'lodash';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {CompanySiteTypeSelection} from 'src/app/data/models/site.model';
import {CompanyBranchModalComponent} from '../../company-branch/company-branch-modal/company-branch-modal.component';
import {CompanyBranchService} from '../../company-branch/company-branch.service';
import {CompanySiteTypeService} from '../../company-site-type/company-site-type.service';
import {
  CompanySiteTypeModalComponent
} from '../../company-site-type/company-site-type-modal/company-site-type-modal.component';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";

@Component({
  selector: 'app-site-list',
  templateUrl: './site-list.component.html',
  styleUrl: './site-list.component.scss'
})
export class SiteListComponent {

	private gridApi!: OneGridApi<any>;
	auth = SharedPreference.getAuth();
	height: string = (window.innerHeight - 406 - 48) + 'px';
	filterHeight: string = (window.innerHeight - 406) + 'px';
	activeStatusOption: any[] = ActiveStatusOption;
	enableStatusOption: any[] = EnableStatusOption;
	search?: string;
	siteCode?: string;
	siteCodes: string[] = [];
	siteTitle?: string;

	subCompanyId: string;
	subCompany: SubCompanySelection = this.auth.homeBranch?.subCompany ?? {};
	subCompanyTypeaheadSearching =  false;

	branchId: string;
	branch: BranchSelection = {};
	branchTypeaheadSearching = false;

	companySiteTypeId: string;
	companySiteType: CompanySiteTypeSelection = {};
	companySiteTypeTypeaheadSearching = false;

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
			field: "subCompany.subCompanyTitle",
			headerName: 'Company',
      maxWidth: 120,
      minWidth: 120,
		},
		{
			field: "branch.branchTitle",
			headerName: 'Branch',
      maxWidth: 120,
      minWidth: 120,
		},
		{
			field: "companySiteType.siteTypeTitle",
			headerName: 'Site Type',
      maxWidth: 120,
      minWidth: 120,
		},
		{
			field: "siteCode",
			headerName: 'Code',
			minWidth: 100,
			maxWidth: 100,
		},
		{
			field: "siteTitle",
			headerName: 'Title',
      maxWidth: 120,
      minWidth: 120,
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
		private siteService: SiteService,
		private subCompanyService: SubCompanyService,
		private branchService: CompanyBranchService,
		private companySiteTypeService: CompanySiteTypeService,
		private tabMenuService: TabMenuService,
		private spinner: NgxSpinnerService,
		private modalService: NgbModal,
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

	//#region subCompanyTypeaheadSearching
	resetSubCompanySelection() {

		this.subCompany = {};
		this.subCompanyId = null;
		this.selectItemSubCompanyChanged(null);
	}

	selectItemSubCompanyChanged(result: any) {
		const selectedSubCompany = result?.item;
		this.setSubCompany(selectedSubCompany ?? {});
		this.subCompanyId = selectedSubCompany && selectedSubCompany.subCompanyId ? selectedSubCompany.subCompanyId : undefined;
	}

	typeAheadSetSubCompany: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
		debounceTime(500),
		distinctUntilChanged(),
		tap(() => this.subCompanyTypeaheadSearching = true),
		switchMap((term) => {

		if(term.trim() === ''){

			this.subCompanyTypeaheadSearching = false;

			return of([]);
		}

		return term.trim().length > 0 ? this.subCompanyService.loadModalDataTypeahead({ search: term.trim() }) : [];
		}),
		tap(() => this.subCompanyTypeaheadSearching = false),
	);

	focusoutSubCompany() {this.refillSubCompany(); }

	refillSubCompany() {
		let subCompany = this.subCompany ?? {};
		this.subCompany = {};
		setTimeout(() => { this.subCompany = subCompany; });
	}

	buttonSelectSubCompanyClicked() {

		const modalRef = this.modalService.open(SubCompanyModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
		modalRef.result.then((result) => {

		const selectedSubCompany = result?.subCompany;
		if (selectedSubCompany && selectedSubCompany.subCompanyId) {

			this.setSubCompany(selectedSubCompany);
			this.subCompanyId = selectedSubCompany.subCompanyId;
		}

		}, () => {});

	}

	setSubCompany(subCompany: SubCompanySelection){

		subCompany && this.subCompany.subCompanyId != subCompany.subCompanyId ? this.subCompany = subCompany ?? {} : this.refillSubCompany();

		setTimeout(() => (document.activeElement as HTMLElement).blur());
	}
	//#endregion subCompanyTypeaheadSearching

	//#region branchTypeaheadSearching
	resetBranchSelection() {

		this.branchId = null;
		this.branch = {};
		this.selectItemBranchChanged(null);
	}

	typeaheadSetBranch: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
		debounceTime(500),
		distinctUntilChanged(),
		tap(() => this.branchTypeaheadSearching = true),
		switchMap((term) => {

			if(term.trim() === ''){

			this.branchTypeaheadSearching = false;

			return of([]);
			}

			return term.trim().length > 0 ? this.branchService.loadModalDataTypeahead({ search: term.trim() }) : [];
		}),
		tap(() => this.branchTypeaheadSearching = false),
	);

	selectItemBranchChanged(result:any) {

		const selectedCompanyBranch = result?.item;
		this.setBranch(selectedCompanyBranch ?? {});
		this.branchId = selectedCompanyBranch && selectedCompanyBranch.companyBranchId ? selectedCompanyBranch.companyBranchId : undefined;
	}

	focusoutCompanyBranch() {this.refillBranch(); }

	refillBranch() {

		let companyBranch = this.branch ??{};
		this.branch = {};
		setTimeout(() => { this.branch = companyBranch;});
	}

	buttonSelectBranchClicked() {

		const modalRef = this.modalService.open(CompanyBranchModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

		modalRef.result.then((result) => {

			const selectedCompanyBranch = result?.branch;

			if (selectedCompanyBranch && selectedCompanyBranch.branchId) {

				this.setBranch(selectedCompanyBranch);

				this.branchId = selectedCompanyBranch.branchId;
			}
		}, () => {});
	}

	setBranch(companyBranch: BranchSelection) {

		companyBranch && this.branch.branchId!= companyBranch.branchId ? this.branch = companyBranch?? {} : this.refillBranch();

		setTimeout(() => (document.activeElement as HTMLElement).blur());
	}
	//#endregion branchTypeaheadSearching

	//#region companySiteTypeaheadSearching
	resetCompanySiteTypeSelection() {

	this.companySiteType = {};
	this.companySiteTypeId = null;
	this.selectItemCompanySiteTypeChanged(null);
	}

	selectItemCompanySiteTypeChanged(result: any) {

	const selectedCompanySiteType: CompanySiteTypeSelection = result?.item;
	this.setCompanySiteType(selectedCompanySiteType ?? {});
	this.companySiteTypeId = selectedCompanySiteType && selectedCompanySiteType.companySiteTypeId ? selectedCompanySiteType.companySiteTypeId : undefined;
	}

	typeaheadSetCompanySiteType: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
	debounceTime(500),
	distinctUntilChanged(),
	tap(() => this.companySiteTypeTypeaheadSearching = true),
	switchMap((term) => {

		if(term.trim() === ''){

		this.companySiteTypeTypeaheadSearching = false;

		return of([]);
		}

		return term.trim().length > 0 ? this.companySiteTypeService.loadModalDataTypeahead({ search: term.trim() }) : [];
	}),
	tap(() => this.companySiteTypeTypeaheadSearching = false),
	);

	focusoutCompanySiteType() {this.refillCompanySiteType(); }

	refillCompanySiteType() {

	let companySiteType = this.companySiteType ?? {};
	this.companySiteType = {};
	setTimeout(() => { this.companySiteType = companySiteType; });
	}

	buttonSelectCompanySiteTypeClicked() {

	const modalRef = this.modalService.open(CompanySiteTypeModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

	modalRef.result.then((result) => {

		const selectedCompanySiteType: CompanySiteTypeSelection = result?.companySiteType;

		if (selectedCompanySiteType && selectedCompanySiteType.companySiteTypeId) {

		this.setCompanySiteType(selectedCompanySiteType);

		this.companySiteTypeId = selectedCompanySiteType.companySiteTypeId;
		}

	}, () => {});
	}

	setCompanySiteType(companySiteType: CompanySiteTypeSelection) {

	companySiteType && this.companySiteType.companySiteTypeId != companySiteType.companySiteTypeId ? this.companySiteType = companySiteType ?? {} : this.refillCompanySiteType();

	setTimeout(() => (document.activeElement as HTMLElement).blur());
	}
	//#endregion companySiteTypeaheadSearching

	// #region CommodityCodeTAG
	addCommodityCodeTag(event: KeyboardEvent) {

		const data = this.siteCode?.trim();

		if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

			const isDataExist = this.siteCodes.includes(data);

			if (!isDataExist) this.siteCodes.push(data.replace(',', ''));

			setTimeout(() => this.siteCode = "", 0);
		}
	}

	removeCommodityCodeTag(commodityCode: string) {

		lodash.remove(this.siteCodes, code => code === commodityCode);
	}

	pasteCommodityCodeTag(event: ClipboardEvent) {

		const data = event.clipboardData.getData('text/plain').trim();

		if (data && data.length > 0) {

			const separator = data.includes(",") ? "," : "\n";
			const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
			const newCommodityCodes = lodash.difference(splitedData, this.siteCodes);

			if (newCommodityCodes && newCommodityCodes.length > 0) this.siteCodes.push(...newCommodityCodes);

			setTimeout(() => this.siteCode = "", 0);
		}
	}
	// #endregion CommodityCodeTAG

	onCommoditySelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

	onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

	onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

	searchKeyPressed(event: any) {

		if (event.keyCode == 13 && this.search && this.search.length > 0) {

			this.searchAction();
		}
	}

	resetAction() {

		this.search = null;
		this.siteTitle = null;
		this.siteCode = null;
		this.siteCodes = [];

		this.subCompanyId = null;
		this.subCompany = {};
		this.branch = {};
		this.branchId = null;
		this.companySiteType = {};
		this.companySiteTypeId = null;

		this.activeStatus = null;
		this.enableStatus = null;

	}

	searchAction() {

		if (!this.permission.canPerformAction(["LSTSIT"])) return;

		this.loadData(1, this.pageSize);

		this.offcanvasService.dismiss('');
	}

	newAction(event: any) {

		if (!this.permission.canPerformAction(["NEWSIT"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.site());
	}



	rowActionSelected(row: any) {

		if (!this.permission.canPerformAction(["DTLSIT"])) return;

		if (row.data.siteId && row.data.siteCode) {

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.site(row.data.siteId, row.data.siteTitle ?? row.data.siteCode, row.data));
		}
	}

	params() {

		return {

			search: this.search ?? null,
			siteTitle: this.siteTitle ?? null,
			branchIds: this.branch.branchId ? [this.branch.branchId] : [],
			subCompanyIds: this.subCompany.subCompanyId ? [this.subCompany.subCompanyId] : [],
			companySiteTypeIds: this.companySiteType.companySiteTypeId ? [this.companySiteType.companySiteTypeId] : [],
			siteCodes: this.siteCode ? [...this.siteCodes, this.siteCode] : this.siteCodes ?? [],
			activeStatus: this.activeStatus ? this.activeStatus : null,
			enableStatus: this.enableStatus ? this.enableStatus : null,
			requestFields: [
				"subCompany",
				"branch",
				"companySiteType",
				"activeStatus",
				"enableStatus"
			],
			sorting: [
				{
					"field": "subCompanyTitle",
					"status": "asc"
				},
				{
					"field": "branchTitle",
					"status": "asc"
				},
				{
					"field": "siteTypeTitle",
					"status": "asc"
				}
			]
		};
	}

	loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();
		this.rowData = [];
		this.rowDataSelected = [];

		this.siteService.loadData(this.params(), pageNum, pageSize).subscribe({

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

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.siteId; }


}
