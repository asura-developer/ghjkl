import {Component, HostListener, TemplateRef} from '@angular/core';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import lodash from 'lodash';
import {CommodityService} from '../commodity.service';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {CommodityTypeModalComponent} from '../../commodityType/commodity-type-modal/commodity-type-modal.component';
import {CommodityTypeService} from '../../commodityType/commodity-type.service';
import {CommodityTypeSelection} from 'src/app/data/models/commodity-type.model';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";

@Component({
  selector: 'app-commodity-list',
  templateUrl: './commodity-list.component.html',
  styleUrl: './commodity-list.component.scss'
})
export class CommodityListComponent {

  	private gridApi!: OneGridApi<any>;
	height: string = (window.innerHeight - 406 - 48) + 'px';
	filterHeight: string = (window.innerHeight - 406) + 'px';
	activeStatusOption: any[] = ActiveStatusOption;
	enableStatusOption: any[] = EnableStatusOption;
	search?: string;
	commodityCode?: string;
	commodityCodes: string[] = [];
	commodityTitle?: string;
	commodityType: CommodityTypeSelection;
	commodityTypeId: string;
	commodityTypeTypeaheadSearching =  false;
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
			field: "commodityCode",
			headerName: 'Code',
			minWidth: 100,
			maxWidth: 100,
		},
		{
			field: "commodityTitle",
			headerName: 'Title',
      minWidth: 100,
      maxWidth: 100,
		},
   		{
			field: "commodityType.commodityTypeTitle",
			headerName: 'Commodity Type',
        minWidth: 150,
        maxWidth: 150,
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
		private commodityTypeService: CommodityTypeService,
		private commodityService: CommodityService,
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

	// #region CommodityType
	resetCommodityTypeSelection() {

		this.commodityType = {};
		this.commodityTypeId = null;
		this.selectItemCommodityTypeChanged(null);
	}

	typeaheadSetCommodityType: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
		debounceTime(500),
		distinctUntilChanged(),
		tap(() => this.commodityTypeTypeaheadSearching = true),
		switchMap((term) => {

			if(term.trim() === '') {

				this.commodityTypeTypeaheadSearching = false;

				return of([]);
			}

			return term.trim().length > 0 ? this.commodityTypeService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
		}),
		tap(() => this.commodityTypeTypeaheadSearching = false),
	);

	selectItemCommodityTypeChanged(result: any) {

		const selectedCommodityType: CommodityTypeSelection = result?.item;

		this.setCommodityType(selectedCommodityType ?? {});
		this.commodityTypeId = selectedCommodityType && selectedCommodityType.commodityTypeId ? selectedCommodityType.commodityTypeId : undefined;
	}

	focusoutCommodityType() { this.refillCommodityType(); }

	refillCommodityType() {

		let companySystemModule = this.commodityType ?? {};
		this.commodityType = {};

		setTimeout(() => { this.commodityType = companySystemModule; });
	}

	buttonSelectCommodityTypeClicked() {

		const modalRef = this.modalService.open(CommodityTypeModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

		modalRef.componentInstance.excludeIds = this.commodityTypeId ? [this.commodityTypeId] : null;
		modalRef.result.then((result) => {

			let commodityType: CommodityTypeSelection = result?.commodityType ?? null;

			if (commodityType && commodityType?.commodityTypeId) {

				this.setCommodityType(commodityType);
				this.commodityTypeId = commodityType?.commodityTypeId;
			}
		}, () => {});
	}

	setCommodityType(commodityType: CommodityTypeSelection){

		commodityType && this.commodityType?.commodityTypeId != commodityType?.commodityTypeId ? this.commodityType = commodityType ?? {} : this.refillCommodityType();

		setTimeout(() => (document.activeElement as HTMLElement).blur());
	}
	// #region CommodityType

	// #region CommodityCodeTAG
	addCommodityCodeTag(event: KeyboardEvent) {

		const data = this.commodityCode?.trim();

		if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

			const isDataExist = this.commodityCodes.includes(data);

			if (!isDataExist) this.commodityCodes.push(data.replace(',', ''));

			setTimeout(() => this.commodityCode = "", 0);
		}
	}

	removeCommodityCodeTag(commodityCode: string) {

		lodash.remove(this.commodityCodes, code => code === commodityCode);
	}

	pasteCommodityCodeTag(event: ClipboardEvent) {

		const data = event.clipboardData.getData('text/plain').trim();

		if (data && data.length > 0) {

			const separator = data.includes(",") ? "," : "\n";
			const splitedData = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
			const newCommodityCodes = lodash.difference(splitedData, this.commodityCodes);

			if (newCommodityCodes && newCommodityCodes.length > 0) this.commodityCodes.push(...newCommodityCodes);

			setTimeout(() => this.commodityCode = "", 0);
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
		this.commodityTitle = null;
		this.commodityCode = "";
		this.commodityCodes = [];
		this.activeStatus = null;
		this.enableStatus = null;
		this.commodityType = {};
		this.commodityTypeId = null;
	}

	searchAction() {

		if (!this.permission.canPerformAction(["LSTCMD"])) return;

		this.loadData(1, this.pageSize);

		this.offcanvasService.dismiss('');
	}

	newAction(event: any) {

		if (!this.permission.canPerformAction(["NEWCMD"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.commodity());
	}



	rowActionSelected(row: any) {

		if (!this.permission.canPerformAction(["DTLCMD"])) return;

		if (row.data.commodityId && row.data.commodityCode) {

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.commodity(row.data.commodityId, row.data.commodityTitle ?? row.data.commodityCode, row.data));
		}
	}

	params() {

		return {

			search: this.search ?? null,
			commodityTitle: this.commodityTitle ?? null,
			commodityTypeIds: this.commodityTypeId ? [this.commodityTypeId] : null,
			commodityCodes: this.commodityCode ? [...this.commodityCodes, this.commodityCode] : this.commodityCodes ?? [],
			activeStatus: this.activeStatus ? this.activeStatus : null,
			enableStatus: this.enableStatus ? this.enableStatus : null,
			requestFields: ["activeStatus", "enableStatus", "commodityType"],
			sorting: [
				{
					field: 'commodityTitle',
					status: 'asc'
				}
			]
		};
	}

	loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();
		this.rowData = [];
		this.rowDataSelected = [];

		this.commodityService.loadData(this.params(), pageNum, pageSize).subscribe({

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

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.commodityId; }
}
