import {Component, HostListener, TemplateRef} from '@angular/core';
import {CompanyBranchService} from '../company-branch.service';
import lodash from 'lodash';
import {NgxSpinnerService} from 'ngx-spinner';
import {NgbModal, NgbOffcanvas, NgbTypeaheadSelectItemEvent} from '@ng-bootstrap/ng-bootstrap';
import {SubCompanyModalComponent} from '../../sub-company/sub-company-modal/sub-company-modal.component';
import {CompanyBranchTypeSelection, SubCompany} from '../../../../data/models/company.model';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {SubCompanyService} from '../../sub-company/sub-company.service';
import {
  CompanyBranchTypeModalComponent
} from '../../company-branch-type/company-branch-type-modal/company-branch-type-modal.component';
import {CompanyBranchTypeService} from '../../company-branch-type/company-branch-type.service';
import {CustomizeFieldsComponent} from '../customize-fields/customize-fields.component';
import {TabMenuService} from '../../../../data/services/tab-menu.service';
import {ActiveStatusOption, EnableStatusOption} from '../../../../data/models/constants/title-status-option.const';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {ExportModalComponent} from '../export-modal/export-modal.component';
import {SharedPreference} from 'src/app/core/storages/shared-preference';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";


@Component({
  selector: 'app-company-branch-list',
  templateUrl: './company-branch-list.component.html',
  styleUrls: ['./company-branch-list.component.scss']
})
export class CompanyBranchListComponent {

	private gridApi!: OneGridApi<any>;
	height: string = (window.innerHeight - 406 - 48) + 'px';
	filterHeight: string = (window.innerHeight - 406) + 'px';

	submitted: boolean = false;
	saveSubmitted: boolean = false;
	saved: boolean = false;

	allowedEdit: boolean = false;
	notAllowEdit: boolean = false;

	search?: string;
	branchTitle: string;
	branchCode: string;
	branchCodes: string[] = [];

	activeStatusOption: { text: string; value?: string; } [] = ActiveStatusOption;
	enableStatusOption: { text: string; value?: string; } [] = EnableStatusOption;
	activeStatus: any = null;
	enableStatus: any = null;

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
			field: "branchCode",
			headerName: 'Code',
			minWidth: 100,
			maxWidth: 100,
		},
		{
			field: "subCompany.subCompanyTitle",
			headerName: 'Company',
      minWidth: 100,
      maxWidth: 100,
		},
		{
			field: "companyBranchType.branchTypeTitle",
			headerName: 'Branch Type',
      minWidth: 100,
      maxWidth: 100,
		},
		{
			field: 'branchTitle',
			headerName: 'Branch Title',
      minWidth: 100,
      maxWidth: 100,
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

	public context: any;
	activeAt: any;
	expireAt: any;

	@HostListener('window:resize', ['$event'])
	onResize(event: any) { this.gridFixedSize() }

	gridFixedSize() {

		let grid_height = window.innerHeight - 406 - 48;
		this.isMobileScreen = window.innerWidth <= 576 ? true : false;

		if(grid_height <= 350){ grid_height = 350; }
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

	companyBranchType: CompanyBranchTypeSelection={};
	companyBranchTypeaheadSearching =  false;

	auth = SharedPreference.getAuth();
	subCompany: SubCompany = this.auth.homeBranch.subCompany ?? {};
	subCompanyTypeaheadSearching =  false;
	interval: ReturnType<typeof setTimeout>;

	public rowDataSelected!: any[];
	public rowData!: any[];
	subCompanyId: any;
	companyBranchTypeId: any;
	requestFields: string[] = [
		// "company",
		"subCompany",
		"companyBranchType",
		"branchId",
		"branchCode",
		"branchTitle",
		"activeStatus",
		"enableStatus"
	];
	constructor(
		private companyBranchService: CompanyBranchService,
		private  subCompanyService: SubCompanyService,
		private companyBranchTypeService:CompanyBranchTypeService,
		private tabMenuService: TabMenuService,
		private spinner: NgxSpinnerService,
		private modalService: NgbModal,
		private offcanvasService: NgbOffcanvas,
		private permission: PermissionService,
		private toastr: ToastrService
	) {
		this.context = { componentParent: this };
	}

	ngOnInit(): void {

		this.clearInterval();
		this.gridFixedSize();
	}
	ngOnDestroy() {

		this.clearInterval()
	}
	clearInterval(){

		if (this.interval) { clearInterval(this.interval); }
	}

	// #region BranchCodeTAG
    addBranchCodeTag(event: KeyboardEvent) {

		const data = this.branchCode?.trim();

		if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

			const isDataExist = this.branchCodes.includes(data);

			if (!isDataExist) this.branchCodes.push(data.replace(',', ''));

			setTimeout(() => this.branchCode = "", 0);
		}
	}

	removeBranchCodeTag(branchCode: string) {

		lodash.remove(this.branchCodes, code => code === branchCode);
	}

	pasteBranchCodeTag(event: ClipboardEvent) {

		const data = event.clipboardData.getData('text/plain').trim();

		if (data && data.length > 0) {

			const separator = data.includes(",") ? "," : "\n";
			const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
			const newbranchCodes = lodash.difference(splitedData, this.branchCodes);

			if (newbranchCodes && newbranchCodes.length > 0) this.branchCodes.push(...newbranchCodes);

			setTimeout(() => this.branchCode = "", 0);
		}
	}
	// #endregion BranchCodeTAG

	typeaheadSetSubCompany: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
		debounceTime(500),
		distinctUntilChanged(),
		tap(() => this.subCompanyTypeaheadSearching = true),
		switchMap((term) => {

			if(term.trim() === '') {

				this.subCompanyTypeaheadSearching = false;

				return of([]);
			}

			return term.trim().length > 0 ? this.subCompanyService.loadModalDataTypeahead({ search: term.trim() }) : [];
		}),
		tap(() => this.subCompanyTypeaheadSearching = false),
	);

	selectItemSubCompanyChanged(result: NgbTypeaheadSelectItemEvent) {

		const selectedSubCompany = result?.item;
		this.setSubCompany(selectedSubCompany ?? {});
		this.subCompanyId = selectedSubCompany && selectedSubCompany.subCompanyId ? selectedSubCompany.subCompanyId : undefined;
	}

	focusoutSubCompany() {this.refillSubCompany(); }

	resetBranchSelection() {

		this.companyBranchType = {};
		this.companyBranchTypeId = null;
		this.selectItemCompanyBranchTypeChanged(null);
	}

	typeaheadSetCompanyBranchType: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
		debounceTime(500),
		distinctUntilChanged(),
		tap(() => (this.companyBranchTypeaheadSearching = true)),
		switchMap((term) => {

		if (term.trim() === '') {

			this.companyBranchTypeaheadSearching = false;

			return of([]);
		}
		return term.trim().length > 0 ? this.companyBranchTypeService.loadModalDataTypeahead({search:  term.trim() }): [];

		}),
		tap(() => (this.companyBranchTypeaheadSearching = false))
	);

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

	setSubCompany(subCompany:SubCompany) {

		subCompany && this.subCompany.subCompanyId != subCompany.subCompanyId ? this.subCompany = subCompany ?? {} : this.refillSubCompany();

		setTimeout(() => (document.activeElement as HTMLElement).blur());
	}

	refillSubCompany() {

		let subCompany = this.subCompany ?? {}; this.subCompany = {};

    	setTimeout(() => { this.subCompany = subCompany; });
	}

	// #region BranchTypeTypeahead
	focusoutCompanyBranchType() {this.refillCompanyBranchType(); }

	selectItemCompanyBranchTypeChanged(result: NgbTypeaheadSelectItemEvent) {

		const selectedCompanyBranchType = result?.item;
		this.setCompanyBranchType(selectedCompanyBranchType ?? {});
		this.companyBranchTypeId = selectedCompanyBranchType && selectedCompanyBranchType.companyBranchTypeId ? selectedCompanyBranchType.companyBranchTypeId : undefined;
	}

	buttonSelectCompanyBranchTypeClicked() {

		const modalRef = this.modalService.open(CompanyBranchTypeModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
    	modalRef.result.then((result) => {

			//this.setCompanyBranchType(result.companyBranchType ?? {});

			const selectedCompanyBranchType = result?.companyBranchType;
			if (selectedCompanyBranchType && selectedCompanyBranchType.companyBranchTypeId) {

				this.setCompanyBranchType(selectedCompanyBranchType);
				this.companyBranchTypeId = selectedCompanyBranchType.companyBranchTypeId;
			}

		}, () => {});
	}

	setCompanyBranchType(companyBranchType:CompanyBranchTypeSelection){

		if (companyBranchType && this.companyBranchType.companyBranchTypeId != companyBranchType.companyBranchTypeId) {

		  this.companyBranchType = companyBranchType ?? {};
		}
		else{

		  this.refillCompanyBranchType();
		}
	}

	refillCompanyBranchType() {
		let companyBranchType = this.companyBranchType ?? {}; this.companyBranchType = {};
    	setTimeout(() => { this.companyBranchType = companyBranchType;}, 15);
	}
	// #endregion BranchTypeTypeahead

	onSelectionChanged(event: any) {

		this.rowDataSelected = this.gridApi.getRowDataSelected();
	}

	branchActiveStatusSelectChanged(value: any) { this.activeStatus = value; }

	branchEnableStatusSelectChanged(value: any) { this.enableStatus = value; }

	searchKeyPressed(event: any){

		if(event.keyCode == 13 && this.search && this.search.length > 0){

			this.searchAction();
		}
	}

	resetAction() {
		this.clearSearchInput();
		this.resetSelections();
		this.resetVariables();
	}

	clearSearchInput() {
		this.search = null;
	}

	resetSelections() {
		this.resetSubCompanySelection();
		this.resetBranchTypeSelection();
	}

	resetSubCompanySelection() {
		this.selectItemSubCompanyChanged(null);
	}

	resetBranchTypeSelection() {
		this.selectItemCompanyBranchTypeChanged(null);
	}

	resetVariables() {
		this.branchCodes = [];
		this.branchTitle = null;
		this.activeStatus = null;
		this.enableStatus = null;
	}

	searchAction() {

		if (!this.permission.canPerformAction(["LSTBRN"])) return;

		this.loadData(1, this.pageSize);

		this.offcanvasService.dismiss('');
	}

	advanceAction(){ this.customizeFields(); }

	customizeFields() {

		const modalRef = this.modalService.open(CustomizeFieldsComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
		modalRef.result.then((result) => {

			this.requestFields = result ? result : this.requestFields;
		}, () => {});
	}

	newAction(event:any) {

		if (!this.permission.canPerformAction(["NEWBRN"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyBranch());
	}

	rowActionSelected(row: any) {

		if (!this.permission.canPerformAction(["DTLBRN"])) return;

		if(row.data.branchId && row.data.branchCode){

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyBranch(row.data.branchId, row.data.branchTitle ?? row.data.branchCode, row.data));
		}
	}

	exportAction() {

		if (!this.permission.canPerformAction(["EXPBRN"])) return;

		this.openExportModal();
	}

	params() {

		return {
			search: this.search,
			subCompanyIds: this.subCompanyId ? [this.subCompanyId] : [],
			companyBranchTypeIds: this.companyBranchTypeId ? [this.companyBranchTypeId] : [],
			branchCodes: this.branchCode ? [...this.branchCodes, this.branchCode] : this.branchCodes ?? [],
			branchTitle: this.branchTitle,
			activeStatus: this.activeStatus,
			enableStatus: this.enableStatus,
			requestFields: this.requestFields,
			sorting: [],
			fileName: 'branch_report'
		};
	}

	loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();

		// Clear Data
		this.rowData = [];
		this.rowDataSelected = [];

		this.companyBranchService.loadData(this.params(), pageNum, pageSize).subscribe({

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

	openExportModal() {
		const modalRef = this.modalService.open(ExportModalComponent);
		modalRef.componentInstance.exportSelected.subscribe((exportOptions: any) => {
		  switch (true) {
			case exportOptions.csv:
			  // Handle CSV export
			  break;
			case exportOptions.excel:
			  this.exportExcel();
			  break;
			case exportOptions.pdf:
			  this.exportPdf();
			  break;
			default:
			  // Handle other export options here
			  break;
		  }
		});
	}

	exportExcel() {

		this.companyBranchService.exportBranchExcel(this.params()).subscribe({
		next: (data: Blob)=> {

			data.size > 0 ? this.downloadFile(data, 'branch_report.xlsx'): {};
		},
		error: (err: ResponseError) => {

			this.spinner.hide(); }
		});
	}

	exportPdf() {

		this.companyBranchService.exportBranchPdf(this.params()).subscribe({
			next: (data: Blob) => {

				data.size > 0 ? this.downloadFile(data, 'branch_report.pdf') : {};
			},
			error: (err: ResponseError) => {

				this.spinner.hide();
			}
		});
	}

	downloadFile(data: Blob, filename: string) {

		const blob = new Blob([data], { type: 'application/octet-stream' });
		const url = window.URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		window.URL.revokeObjectURL(url);
	}

  pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

  goToFirst(event: any) { this.loadData(1, this.pageSize); }

  goToPrevious(event: any) { this.loadData(this.paginate.currentPage - 1, this.pageSize); }

  goToNext(event: any) { this.loadData(this.paginate.currentPage + 1, this.pageSize); }

  goToLast(event: any) { this.loadData(this.paginate.lastPage, this.pageSize); }

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.companyBranchId; }

}
