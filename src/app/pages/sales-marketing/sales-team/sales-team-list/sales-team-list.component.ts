import {Component, HostListener, TemplateRef} from '@angular/core';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {SalesTeamService} from '../sales-team.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import lodash from 'lodash';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {SalesTeam} from 'src/app/data/models/sales-team.modal';
import {SalesGroupSelection} from 'src/app/data/models/sales-group.model';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {SalesGroupService} from '../../sales-group/sales-group.service';
import {SalesGroupModalComponent} from '../../sales-group/sales-group-modal/sales-group-modal.component';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";

@Component({
	selector: 'app-sales-team-list',
	templateUrl: './sales-team-list.component.html',
	styleUrl: './sales-team-list.component.scss'
})
export class SalesTeamListComponent {

	private gridApi!: OneGridApi<any>;
	height: string = (window.innerHeight - 406 - 48) + 'px';
	filterHeight: string = (window.innerHeight - 406) + 'px';
	activeStatusOption: any[] = ActiveStatusOption;
	enableStatusOption: any[] = EnableStatusOption;
	search?: string;
	salesTeamCode?: string;
	salesTeamCodes: string[] = [];
	salesTeamTitle?: string;
	salesGroup: SalesGroupSelection;
	salesGroupId: string;
	salesGroupTypeaheadSearching: boolean = false;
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
			field: "salesTeamCode",
			headerName: 'Code',
			minWidth: 80,
			maxWidth: 80,
		},
		{
			field: "salesGroup.salesGroupTitle",
			headerName: 'Sales Group',
      minWidth: 100,
      maxWidth: 100,
		},
		{
			field: "salesTeamTitle",
			headerName: 'Title',
      minWidth: 80,
      maxWidth: 80,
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

	public rowDataSelected!: SalesTeam[];
	public rowData!: SalesTeam[];
	public context: any;

	constructor(
		private salesTeamService: SalesTeamService,
		private salesGroupService: SalesGroupService,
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

	// #region salesGroupTAG
	resetSalesGroupSelection() {

		this.salesGroup = {};
		this.salesGroupId = null;
		this.selectItemSalesGroupChanged(null);
	}

	typeaheadSetSalesGroup: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
		debounceTime(500),
		distinctUntilChanged(),
		tap(() => this.salesGroupTypeaheadSearching = true),
		switchMap((term) => {

			if (term.trim() === '') {

				this.salesGroupTypeaheadSearching = false;

				return of([]);
			}

			return term.trim().length > 0 ? this.salesGroupService.loadModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
		}),
		tap(() => this.salesGroupTypeaheadSearching = false),
	);

	selectItemSalesGroupChanged(result: any) {

		const selectedSalesGroup: SalesGroupSelection = result?.item;

		this.setSalesGroup(selectedSalesGroup ?? {});
		this.salesGroupId = selectedSalesGroup && selectedSalesGroup.salesGroupId ? selectedSalesGroup.salesGroupId : undefined;
	}

	focusoutSalesGroup() { this.refillSalesGroup(); }

	refillSalesGroup() {

		let companySystemModule = this.salesGroup ?? {};
		this.salesGroup = {};

		setTimeout(() => { this.salesGroup = companySystemModule; });
	}

	buttonSelectSalesGroupClicked() {

		const modalRef = this.modalService.open(SalesGroupModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
		modalRef.componentInstance.excludeSalesGroupIds = this.salesGroupId ? [this.salesGroupId] : null;
		modalRef.result.then((result) => {

			let salesGroup: SalesGroupSelection = result?.salesGroup ?? null;

			if (salesGroup && salesGroup?.salesGroupId) {

				this.setSalesGroup(salesGroup);
				this.salesGroupId = salesGroup?.salesGroupId;
			}
		}, () => { });
	}

	setSalesGroup(salesGroup: SalesGroupSelection) {

		salesGroup && this.salesGroup?.salesGroupId != salesGroup?.salesGroupId ? this.salesGroup = salesGroup ?? {} : this.refillSalesGroup();

		setTimeout(() => (document.activeElement as HTMLElement).blur());
	}
	// #endregion salesGroupTAG

	// #region salesTeamCodeTAG
	addSalesTeamCodeTag(event: KeyboardEvent) {

		const data = this.salesTeamCode?.trim();

		if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

			const isDataExist = this.salesTeamCodes.includes(data);

			if (!isDataExist) this.salesTeamCodes.push(data.replace(',', ''));

			setTimeout(() => this.salesTeamCode = "", 0);
		}
	}

	removeSalesTeamCodeTag(salesTeamCode: string) {

		lodash.remove(this.salesTeamCodes, code => code === salesTeamCode);
	}

	pasteSalesTeamCodeTag(event: ClipboardEvent) {

		const data = event.clipboardData.getData('text/plain').trim();

		if (data && data.length > 0) {

			const separator = data.includes(",") ? "," : "\n";
			const splittedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
			const newSalesTeamCodes = lodash.difference(splittedData, this.salesTeamCodes);

			if (newSalesTeamCodes && newSalesTeamCodes.length > 0) this.salesTeamCodes.push(...newSalesTeamCodes);

			setTimeout(() => this.salesTeamCode = "", 0);
		}
	}
	// #endregion salesTeamCodeTAG

	onSalesTeamSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

	onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

	onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

	searchKeyPressed(event: any) {

		if (event.keyCode == 13 && this.search && this.search.length > 0) {

			this.searchAction();
		}
	}

	resetAction() {

		this.search = null;
		this.salesTeamTitle = null;
		this.salesTeamCode = "";
		this.salesTeamCodes = [];
		this.activeStatus = null;
		this.enableStatus = null;
	}

	searchAction() {

		if (!this.permission.canPerformAction(["LSTSLT"])) return;

		this.loadData(1, this.pageSize);

		this.offcanvasService.dismiss('');
	}

	newAction(event: any) {

		if (!this.permission.canPerformAction(["NEWSLT"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.salesTeam());
	}

	rowActionSelected(row: any) {

		if (!this.permission.canPerformAction(["DTLSLT"])) return;

		if (row.data.salesTeamId && row.data.salesTeamCode) {

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.salesTeam(row.data.salesTeamId, row.data.salesTeamTitle ?? row.data.salesTeamCode, row.data));
		}
	}

	params() {

		return {

			search: this.search?.trim() ?? null,
			salesTeamCodes: this.salesTeamCode ? [...this.salesTeamCodes, this.salesTeamCode] : this.salesTeamCodes ?? [],
			salesTeamTitle: this.salesTeamTitle ?? null,
			activeStatus: this.activeStatus ? this.activeStatus : null,
			enableStatus: this.enableStatus ? this.enableStatus : null,
			requestFields: [
				"salesGroup",
				"activeStatus",
				"enableStatus",
				"createdInfo",
				"updatedInfo"
			],
			sorting: [
				{
					field: 'salesTeamTitle',
					status: 'asc'
				}
			]
		};
	}

	loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();
		this.rowData = [];
		this.rowDataSelected = [];

		this.salesTeamService.loadData(this.params(), pageNum, pageSize).subscribe({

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

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.salesTeamId; }
}
