import {Component, HostListener, TemplateRef} from '@angular/core';
import {ActiveStatusOption, EnableStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {SalesmanService} from '../salesman.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import lodash from 'lodash';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {Salesman} from 'src/app/data/models/salesman.modal';
import {SubCompanySelection} from 'src/app/data/models/company.model';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {SharedPreference} from 'src/app/core/storages/shared-preference';
import {SalesmanTypeSelection} from 'src/app/data/models/salesman-type.model';
import {SalesmanTypeModalComponent} from '../../salesman-type/salesman-type-modal/salesman-type-modal.component';
import {SalesmanTypeService} from '../../salesman-type/salesman-type.service';
import {PermissionService} from 'src/app/data/services/permission.service';
import {UserAuthSelection} from 'src/app/data/models/user-auth.model';
import {SubCompanyService} from 'src/app/pages/admin/sub-company/sub-company.service';
import {CompanyUserService} from 'src/app/pages/admin/company-user/company-user.service';
import {SubCompanyModalComponent} from 'src/app/pages/admin/sub-company/sub-company-modal/sub-company-modal.component';
import {
  CompanyUserModalComponent
} from 'src/app/pages/admin/company-user/company-user-modal/company-user-modal.component';
import {ToastrService} from 'ngx-toastr';
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";

@Component({
  selector: 'app-salesman-list',
  templateUrl: './salesman-list.component.html',
  styleUrl: './salesman-list.component.scss'
})
export class SalesmanListComponent {

  private gridApi!: OneGridApi<any>;
	height: string = (window.innerHeight - 406 - 48) + 'px';
	filterHeight: string = (window.innerHeight - 406) + 'px';
	activeStatusOption: any[] = ActiveStatusOption;
	enableStatusOption: any[] = EnableStatusOption;
  search?: string;
  salesmanCode?: string;
  salesmanCodes: string[] =[];
  accountNumber: string;
  accountNumbers: string[] = [];
  gender: any = null;
  activeStatus?: number = null;
	enableStatus?: number = null;

	notAllowEdit: boolean = false;
	isCollapsed = true;
	isMobileScreen: boolean = false;
  auth = SharedPreference.getAuth();

  subCompany: SubCompanySelection = this.auth.homeBranch.subCompany ?? {};
  subCompanyId: any;
  subCompanyTypeaheadSearching =  false;

  salesmanType: SalesmanTypeSelection;
  salesmanTypeId: string;
  salesmanTypeTypeaheadSearching = false;

  companyUser: UserAuthSelection;
  userAuthId: string;
  companyUserTypeaheadSearching = false;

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
			field: "accountNumber",
			headerName: 'Account Nº',
      maxWidth: 100,
      minWidth: 100,
		},
    {
			field: "userAuth.username",
			headerName: 'Username',
      maxWidth: 100,
      minWidth: 100,
		},
    {
      field:"userAuth.fullName",
      headerName: 'Full Name',
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: "userAuth.gender",
      headerName: 'Gender',
      valueGetter: (params) => {
        const gender = params.data.gender;
        return gender === 'M' || gender === 'Male' ? 'Male' : 'Female';
      },
      maxWidth: 60,
      minWidth: 60,
    },
    {
    	field: 'userAuth.contactPhone',
    	headerName: 'Contact Phone',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: "salesmanType.salesmanTypeTitle",
      headerName: 'Salesman Type',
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

  public rowDataSelected!: Salesman[];
	public rowData!: Salesman[];
	public context: any;

  constructor(
		private salesmanService: SalesmanService,
    private subCompanyService: SubCompanyService,
    private salesmanTypeService: SalesmanTypeService,
		private tabMenuService: TabMenuService,
    private modalService: NgbModal,
		private spinner: NgxSpinnerService,
		private offcanvasService: NgbOffcanvas,
    private permission: PermissionService,
    private companyUserService: CompanyUserService,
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

  //#region subCompanyTypeTAG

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

  focusoutSubCompany() { this.refillSubCompany(); }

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

  setSubCompany(subCompany:SubCompanySelection){

    subCompany && this.subCompany.subCompanyId != subCompany.subCompanyId ? this.subCompany = subCompany ?? {} : this.refillSubCompany();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion subCompanyTypeTAG

  //#region CompanyUserTypeaheadSearching
  resetCompanyUserSelection() {
    this.companyUser = {};
    this.userAuthId = null;
    this.selectItemCompanyUserChanged(null);
  }

  typeAheadSetCompanyUser: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companyUserTypeaheadSearching = true),
    switchMap((term) => {
      if (term.trim() === '') {

        this.companyUserTypeaheadSearching = false;

        return of([]);
      }
      return term.trim().length > 0 ? this.companyUserService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.companyUserTypeaheadSearching = false),
  );

  selectItemCompanyUserChanged(result:any) {
    const selectedCompanyUser = result?.item;
    this.setCompanyUser(selectedCompanyUser ?? {});
    this.userAuthId = selectedCompanyUser && selectedCompanyUser.userAuthId ? selectedCompanyUser.userAuthId : undefined;
  }

  focusoutCompanyUser() { this.refillCompanyUser(); }

  refillCompanyUser() {
    let companyUser = this.companyUser ?? {};
    this.companyUser = {};
    setTimeout(() => { this.companyUser = companyUser; });
  }

  buttonSelectCompanyUserClicked() {

    const modalRef = this.modalService.open(CompanyUserModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedCompanyUser = result?.companyUser;

      if (selectedCompanyUser && selectedCompanyUser.userAuthId) {

        this.setCompanyUser(selectedCompanyUser);
        this.userAuthId = selectedCompanyUser.userAuthId;
      }
    }, () => {});
  }

  setCompanyUser(companyUser: any) {

    companyUser && this.companyUser?.userAuthId != companyUser.userAuthId ? this.companyUser = companyUser ?? {}: this.refillCompanyUser();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion CompanyUserTypeaheadSearching

  // #region AccountNumberTAG
  addAccountNumberTag(event: KeyboardEvent) {

    const data = this.accountNumber?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.accountNumbers.includes(data);

      if (!isDataExist) this.accountNumbers.push(data.replace(',', ''));

      setTimeout(() => this.accountNumber = "", 0);
    }
  }

  removeAccountNumberTag(data: string) {

    lodash.remove(this.accountNumbers, accNumber => accNumber === data);
  }

  pasteAccountNumberTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const splittedAccountNumbers = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newAccountNumbers = lodash.difference(splittedAccountNumbers, this.accountNumbers);

      if (newAccountNumbers && newAccountNumbers.length > 0) this.accountNumbers.push(...newAccountNumbers);

      setTimeout(() => this.accountNumber = "", 0);
    }
  }
  // #endregion AccountNumberTAG

  //#region SalesmanTypeTAG
  resetSalesmanTypeSelection() {

    this.salesmanType = {};
    this.salesmanTypeId = null;
    this.selectItemSalesmanTypeChanged(null);
  }

  typeAheadSetSalesmanType: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.salesmanTypeTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.salesmanTypeTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.salesmanTypeService.loadModalDataTypeahead({ search: term.trim() }) : [];
    }),
    tap(() => this.salesmanTypeTypeaheadSearching = false),
  );

  selectItemSalesmanTypeChanged(result:any) {

    const selectedSalesmanType = result?.item;
    this.setSalesmanType(selectedSalesmanType ?? {});
    this.salesmanTypeId = selectedSalesmanType && selectedSalesmanType.salesmanTypeId ? selectedSalesmanType.salesmanTypeId : undefined;
  }

  focusoutSalesmanType() {this.refillSalesmanType(); }

  refillSalesmanType() {

    let salesmanType = this.salesmanType ??{};
    this.salesmanType = {};
    setTimeout(() => { this.salesmanType = salesmanType; });
  }

  buttonSelectSalesmanTypeClicked() {

    const modalRef = this.modalService.open(SalesmanTypeModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

    const selectedSalesmanType = result?.salesmanType;
    if (selectedSalesmanType && selectedSalesmanType.salesmanTypeId) {

      this.setSalesmanType(selectedSalesmanType);
      this.salesmanTypeId = selectedSalesmanType.salesmanTypeId;
    }

    }, () => {});
  }
  setSalesmanType(salesmanType: any) {

    salesmanType && this.salesmanType?.salesmanTypeId!= salesmanType.salesmanTypeId ? this.salesmanType = salesmanType?? {} : this.refillSalesmanType();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  //#endregion SalesmanTypeTAG


  onSalesmanSelectionChanged(event: any) { this.rowDataSelected = this.gridApi.getRowDataSelected(); }

  onActiveStatusSelectionChanged(value: any) { this.activeStatus = value; }

	onEnableStatusSelectionChanged(value: any) { this.enableStatus = value; }

  searchKeyPressed(event: any) {

		if (event.keyCode == 13 && this.search && this.search.length > 0) {

			this.searchAction();
		}
	}
  resetAction() {

		this.search = null;
		this.salesmanCode = "";
		this.salesmanCodes = [];
		this.activeStatus = null;
		this.enableStatus = null;
	}

  searchAction() {

    if (!this.permission.canPerformAction(["LSTSLM"])) return;

		this.loadData(1, this.pageSize);
		this.offcanvasService.dismiss('');
	}

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWSLM"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.salesman());
	}


  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLSLM"])) return;

		if (row.data.salesmanId && row.data.accountNumber) {

			this.tabMenuService.createSideBarTabMenu(this.tabMenuService.salesman(row.data.salesmanId, row.data.fullName ?? row.data.accountNumber, row.data));
		}
	}

  params() {

		return {

			search: this.search?.trim() ?? null,
      subCompanyIds: this.subCompanyId ? [this.subCompanyId] : [],
      salesmanTypeIds: this.salesmanTypeId ? [this.salesmanTypeId] : [],
			salesmanCodes: this.salesmanCode ? [...this.salesmanCodes, this.salesmanCode] : this.salesmanCodes ?? [],
      accountNumbers: this.accountNumber ? [...this.accountNumbers, this.accountNumber] : this.accountNumbers ?? [],
      activeStatus: this.activeStatus ?? null,
      enableStatus: this.enableStatus ?? null,
			requestFields: [
        "company",
        "subCompany",
        "salesmanType",
        "userAuth",
        "activeStatus",
        "enableStatus"
      ],
			sorting: [
				{
					field: 'fullName',
					status: 'asc'
				}
			]
		};
	}

  loadData(pageNum: number = 1, pageSize?: number) {

		this.spinner.show();
		this.rowData = [];
		this.rowDataSelected = [];

		this.salesmanService.loadData(this.params(), pageNum, pageSize).subscribe({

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
