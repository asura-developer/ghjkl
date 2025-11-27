import {Component, HostListener, TemplateRef} from '@angular/core';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {CompanyUserService} from '../company-user.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {CompanyBranch, CompanyUser, SubCompany, UserDepartment, UserPosition} from 'src/app/data/models/company.model';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {SubCompanyService} from '../../sub-company/sub-company.service';
import {SubCompanyModalComponent} from '../../sub-company/sub-company-modal/sub-company-modal.component';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {CompanyBranchService} from '../../company-branch/company-branch.service';
import {CompanyBranchModalComponent} from '../../company-branch/company-branch-modal/company-branch-modal.component';
import {
  ActiveStatusOption,
  EnableStatusOption,
  GenderStatusOption
} from 'src/app/data/models/constants/title-status-option.const';
import {SharedPreference} from 'src/app/core/storages/shared-preference';
import {UserPositionService} from '../../user-position/user-position.service';
import {UserDepartmentService} from '../../user-department/user-department.service';
import {
  UserDepartmentModalComponent
} from '../../user-department/user-department-modal/user-department-modal.component';
import {UserPositionModalComponent} from '../../user-position/user-position-modal/user-position-modal.component';
import lodash from 'lodash';
import {PermissionService} from 'src/app/data/services/permission.service';
import {ToastrService} from 'ngx-toastr';
import {OnePageSizeOption} from "../../../../one-grid/core/models/constants/one-pagination.constant";
import {OnePaginationParams} from "../../../../one-grid/core/models/one-pagination-types.model";
import {OneColumnDef} from "../../../../one-grid/core/models/one-column-def-types.model";
import {OneGridGetRowIdParams, OneGridReadyEvent} from "../../../../one-grid/core/models/one-grid-types.model";
import {OneGridApi} from "../../../../one-grid/core/instants/one-grid-api.class";

@Component({
  selector: 'app-company-user-list',
  templateUrl: './company-user-list.component.html',
  styleUrls: ['./company-user-list.component.scss'],
})
export class CompanyUserListComponent {

  private gridApi!: OneGridApi<any>;
	height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';
  search?: string;

  auth = SharedPreference.getAuth();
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
      field: 'accountNumber',
      headerName: 'Account Nº',
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: 'username',
      headerName: 'Username',
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: 'firstName',
      headerName: 'First Name',
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: 'lastName',
      headerName: 'Last Name',
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: 'gender',
      headerName: 'Gender',
      valueGetter: (params) => {
        return params.data.gender === 'M' ? 'Male' : 'Female';
      },
      maxWidth: 100,
      minWidth: 100,
    },
    {
    	field: 'contactPhone',
    	headerName: 'Contact Phone',
      maxWidth: 120,
      minWidth: 120,
    },
    {
    	field: 'companyUserDepartment.userDepartmentTitle',
    	headerName: 'Department',
      maxWidth: 100,
      minWidth: 100,
    },

    {
    	field: 'companyUserPosition.userPositionTitle',
    	headerName: 'Position',
      maxWidth: 100,
      minWidth: 100,
    },
    {
      field: 'branch.branchCode',
      headerName: 'Default Branch',
      maxWidth: 150,
      minWidth: 150,
    },
    {
      field: 'operationBranch.branchCode',
      headerName: 'OPS Branch',
      maxWidth: 150,
      minWidth: 150,
    },
    {
			field: 'operationActiveStatus',
			headerName: 'OPD.Active',
      maxWidth: 80,
      minWidth: 80,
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

  public rowDataSelected!: CompanyUser[];
  public rowData!: CompanyUser[];
  public context: any;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  activeStatus: any = null;
  enableStatus: any = null;
  activeStatusOption: { text: string; value?: string; }[] = ActiveStatusOption;
  enableStatusOption: { text: string; value?: string; }[] = EnableStatusOption;
  genderStatusOption: {text: string; value?: string}[] = GenderStatusOption;

  accountNumber: string;
  accountNumbers: string[] = [];
  username: string;
  usernames: string[] = [];
  gender: any = null;

  genderStatusSelectChanged(value: any) { this.gender = value; }
  userEnableStatusSelectChanged(value: any) { this.enableStatus = value; }
  userActiveStatusSelectChanged(value: any) { this.activeStatus = value; }

  constructor(
    private companyUserService: CompanyUserService,
    private tabMenuService: TabMenuService,
    private spinner: NgxSpinnerService,
    private subCompanyService: SubCompanyService,
    private userPositionService: UserPositionService,
    private modalService: NgbModal,
    private companyBranchService: CompanyBranchService,
    private companyUserDepartmentService: UserDepartmentService,
    private offcanvasService: NgbOffcanvas,
    private permission: PermissionService,
    private toastr: ToastrService
  ) {
    this.context = { componentParent: this };
  }

  ngOnInit(): void {
    this.gridFixedSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.gridFixedSize();
  }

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
      const splitedAccountNumbers = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newAccountNumbers = lodash.difference(splitedAccountNumbers, this.accountNumbers);

      if (newAccountNumbers && newAccountNumbers.length > 0) this.accountNumbers.push(...newAccountNumbers);

      setTimeout(() => this.accountNumber = "", 0);
    }
  }
  // #endregion AccountNumberTAG

  // #region UsernameTAG
  addUsernameTag(event: KeyboardEvent) {

    const data = this.username?.trim();

    if (data && data.length > 0 && (event.code === 'Enter' || event.code === 'Comma')) {

      const isDataExist = this.usernames.includes(data);

      if (!isDataExist) this.usernames.push(data.replace(',', ''));

      setTimeout(() => this.username = "", 0);
    }
  }

  removeUsernameTag(username: string) {

    lodash.remove(this.usernames, name => name === username);
  }

  pasteUsernameTag(event: ClipboardEvent) {

    const data = event.clipboardData.getData('text/plain').trim();

    if (data && data.length > 0) {

      const separator = data.includes(",") ? "," : "\n";
      const usernames = data.split(separator).map(item => item.trim()).filter(item => item.length > 0);
      const newUsernames = lodash.difference(usernames, this.usernames);

      if (newUsernames && newUsernames.length > 0) this.usernames.push(...newUsernames);

      setTimeout(() => this.username = "", 0);
    }
  }
  // #endregion UsernameTAG

  //#region subCompanyTypeaheadSearching
  subCompany: SubCompany = this.auth.homeBranch?.subCompany ?? {};
  subCompanyId: string;
  subCompanyTypeaheadSearching =  false;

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

  setSubCompany(subCompany:SubCompany){

    subCompany && this.subCompany.subCompanyId != subCompany.subCompanyId ? this.subCompany = subCompany ?? {} : this.refillSubCompany();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion subCompanyTypeaheadSearching

  //#region companyBranchTypeaheadSearching

  companyBranch: CompanyBranch = this.auth.branch ?? {};
  companyBranchId: string;
  companyBranchTypeaheadSearching = false;

  resetBranchSelection() {

    this.companyBranch = {};
    this.companyBranchId = null;
    this.selectItemCompanyBranchChanged(null);
  }

  typeAheadSetCompanyBranch: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companyBranchTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.companyBranchTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyBranchService.loadModalDataTypeahead({ search: term.trim() }) : [];
    }),
    tap(() => this.companyBranchTypeaheadSearching = false),
  );

  selectItemCompanyBranchChanged(result:any) {

    const selectedCompanyBranch = result?.item;
    this.setCompanyBranch(selectedCompanyBranch ?? {});
    this.companyBranchId = selectedCompanyBranch && selectedCompanyBranch.companyBranchId ? selectedCompanyBranch.companyBranchId : undefined;
  }

  focusoutCompanyBranch() {this.refillCompanyBranch(); }

  refillCompanyBranch() {

    let companyBranch = this.companyBranch ??{};
    this.companyBranch = {};
    setTimeout(() => { this.companyBranch = companyBranch; });
  }

  buttonSelectCompanyBranchClicked() {

    const modalRef = this.modalService.open(CompanyBranchModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

    const selectedCompanyBranch = result?.branch;
    if (selectedCompanyBranch && selectedCompanyBranch.branchId) {

      this.setCompanyBranch(selectedCompanyBranch);
      this.companyBranchId = selectedCompanyBranch.branchId;
    }

    }, () => {});
  }
  setCompanyBranch(companyBranch: CompanyBranch) {

    companyBranch && this.companyBranch.branchId!= companyBranch.branchId ? this.companyBranch = companyBranch?? {} : this.refillCompanyBranch();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  //#endregion companyBranchTypeaheadSearching

  //#region companyUserDepartmentTypeaheadSearching

  companyUserDepartment: UserDepartment = {};
  companyUserDepartmentId: any;
  companyUserDepartmentTypeaheadSearching = false;

  resetUserDepartmentSelection() {

    this.companyUserDepartment = {};
    this.companyUserDepartmentId = null;
    this.selectItemCompanyUserDepartmentChanged(null);
  }

  typeAheadSetCompanyUserDepartment: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companyUserDepartmentTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.companyUserDepartmentTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyUserDepartmentService.loadModalDataTypeahead({ search: term.trim() }) : [];
    }),
    tap(() => this.companyUserDepartmentTypeaheadSearching = false),
  );

  selectItemCompanyUserDepartmentChanged(result:any) {

    const selectedCompanyUserDepartment = result?.item;
    this.setCompanyUserDepartment(selectedCompanyUserDepartment ?? {});
    this.companyUserDepartmentId = selectedCompanyUserDepartment && selectedCompanyUserDepartment.companyUserDepartmentId ? selectedCompanyUserDepartment.companyUserDepartmentId : undefined;
  }

  focusoutCompanyUserDepartment() {this.refillCompanyUserDepartment(); }

  refillCompanyUserDepartment() {

    let companyUserDepartment = this.companyUserDepartment ??{};
    this.companyUserDepartment = {};
    setTimeout(() => { this.companyUserDepartment = companyUserDepartment; });
  }

  buttonSelectCompanyUserDepartmentClicked() {

    const modalRef = this.modalService.open(UserDepartmentModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const userDepartment = result?.department;
      const selectedCompanyUserDepartment = userDepartment

      if (selectedCompanyUserDepartment && selectedCompanyUserDepartment.companyUserDepartmentId) {

        this.setCompanyUserDepartment(selectedCompanyUserDepartment);
        this.companyUserDepartmentId = selectedCompanyUserDepartment.companyUserDepartmentId;
      }

    }, () => {});
  }

  setCompanyUserDepartment(companyUserDepartment: UserDepartment) {

    companyUserDepartment && this.companyUserDepartment.companyUserDepartmentId!= companyUserDepartment.companyUserDepartmentId
      ? this.companyUserDepartment = companyUserDepartment?? {}
      : this.refillCompanyUserDepartment();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  //#endregion companyUserDepartmentTypeaheadSearching

  //#region companyUserPositionTypeaheadSearching
    companyUserPosition: UserPosition = {};
    companyUserPositionId: any;
    companyUserPositionTypeaheadSearching = false;

    resetUserPositionSelection() {

      this.companyUserPosition = {};
      this.companyUserPositionId = null;
      this.selectItemCompanyUserPositionChanged(null);
    }

    typeAheadSetCompanyUserPosition: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => (this.companyUserPositionTypeaheadSearching = true)),
      switchMap((term) => {

        if(term.trim() === '') {

          this.companyUserPositionTypeaheadSearching = false;

          return of([]);
        }

        return term.trim().length > 0 ? this.userPositionService.loadModalDataTypeahead({ search: term.trim() }) : [];
      }),
      tap(() => this.companyUserPositionTypeaheadSearching = false),
    );

    selectItemCompanyUserPositionChanged(result:any) {

      const selectedCompanyUserPosition = result?.item;
      this.setCompanyUserPosition(selectedCompanyUserPosition ?? {});
      this.companyUserPositionId = selectedCompanyUserPosition && selectedCompanyUserPosition.companyUserPositionId ? selectedCompanyUserPosition.companyUserPositionId : undefined;
    }

    focusoutCompanyUserPosition() {this.refillCompanyUserPosition(); }

    refillCompanyUserPosition() {

      let companyUserPosition = this.companyUserPosition ??{};
      this.companyUserPosition = {};
      setTimeout(() => { this.companyUserPosition = companyUserPosition; });
    }


    buttonSelectCompanyUserPositionClicked() {

      const modalRef = this.modalService.open(UserPositionModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

      modalRef.result.then((result) => {

      const companyUserPosition = result?.position;
      const selectedCompanyUserPosition = companyUserPosition;
      if (selectedCompanyUserPosition && selectedCompanyUserPosition.companyUserPositionId) {

        this.setCompanyUserPosition(selectedCompanyUserPosition);
        this.companyUserPositionId = selectedCompanyUserPosition.companyUserPositionId;
      }

      }, () => {});
    }

    setCompanyUserPosition(companyUserPosition: UserPosition) {

      companyUserPosition && this.companyUserPosition.companyUserPositionId!= companyUserPosition.companyUserPositionId
        ? this.companyUserPosition = companyUserPosition?? {}
        : this.refillCompanyUserPosition();

      setTimeout(() => (document.activeElement as HTMLElement).blur());
    }
  //#endregion companyUserPositionTypeaheadSearching

  //#region operationBranchTypeaheadSearching

    operationBranch: CompanyBranch = {};
    operationBranchId: any;
    operationBranchTypeaheadSearching = false;

    resetOperationBranchSelection() {

      this.operationBranch = {};
      this.operationBranchId = null;
      this.selectItemOperationBranchChanged(null);
    }

    typeAheadSetOperationBranch: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => this.operationBranchTypeaheadSearching = true),
      switchMap((term) => {

        if(term.trim() === '') {

          this.operationBranchTypeaheadSearching = false;

          return of([]);
        }

        return term.trim().length > 0 ? this.companyBranchService.loadModalDataTypeahead({ search: term.trim() }) : [];
      }),
      tap(() => this.operationBranchTypeaheadSearching = false),
    );

    selectItemOperationBranchChanged(result:any) {

      const selectedOperationBranch = result?.item;
      this.setOperationBranch(selectedOperationBranch ?? {});
      this.operationBranchId = selectedOperationBranch && selectedOperationBranch.companyBranchId ? selectedOperationBranch.companyBranchId : undefined;
    }

    focusoutOperationBranch() { this.refillOperationBranch(); }

    refillOperationBranch() {

      let operationBranch = this.operationBranch ??{};
      this.operationBranch = {};
      setTimeout(() => { this.operationBranch = operationBranch; });
    }

    buttonSelectOperationBranchClicked() {

      const modalRef = this.modalService.open(CompanyBranchModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

      modalRef.result.then((result) => {

      const selectedOperationBranch = result?.branch;
      if (selectedOperationBranch && selectedOperationBranch.branchId) {

        this.setOperationBranch(selectedOperationBranch);
        this.operationBranchId = selectedOperationBranch.branchId;
      }

      }, () => {});
    }
    setOperationBranch(operationBranch: CompanyBranch) {

      operationBranch && this.operationBranch.branchId!= operationBranch.branchId
        ? this.operationBranch = operationBranch?? {}
        : this.refillOperationBranch();

      setTimeout(() => (document.activeElement as HTMLElement).blur());
    }

  //#endregion operationBranchTypeaheadSearching

  onSelectionChanged(event: any) {
    this.rowDataSelected = this.gridApi.getRowDataSelected();
  }

  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
    this.accountNumbers = [];
    this.usernames = [];
		this.activeStatus = null;
		this.enableStatus = null;

		this.resetSelection();
	}

  resetSelection() {

		this.selectItemSubCompanyChanged(null);
		this.selectItemCompanyBranchChanged(null);
    this.selectItemCompanyUserDepartmentChanged(null);
    this.selectItemCompanyUserPositionChanged(null);
    this.selectItemOperationBranchChanged(null);
	}

  searchAction() {

    if (!this.permission.canPerformAction(["LSTUAU"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWUAU"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyUser());
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLUAU"])) return;

    if (row.data.userAuthId && row.data.accountNumber) {

      this.tabMenuService.createSideBarTabMenu( this.tabMenuService.companyUser( row.data.userAuthId, row.data.fullName ?? row.data.accountNumber, row.data ) );
    }
  }

  params() {

    return {

      search: this.search ?? null,
      subCompanyIds: this.subCompanyId ? [this.subCompanyId] : [],
      branchIds: this.companyBranchId ? [this.companyBranchId] : [],
      companyUserPositionIds: this.companyUserPositionId ? [this.companyUserPositionId] : [],
      companyUserDepartmentIds: this.companyUserDepartmentId ? [this.companyUserDepartmentId] : [],
      operationBranchIds: this.operationBranchId ? [this.operationBranchId] : [],
      accountNumbers: this.accountNumber ? [...this.accountNumbers, this.accountNumber] : this.accountNumbers ?? [],
      usernames: this.username ? [...this.usernames, this.username] : this.usernames ?? [],
      activeStatus: this.activeStatus ?? null,
      enableStatus: this.enableStatus ?? null,
      requestFields: [
          'company',
          'subCompany',
          'branch',
          'operationBranch',
          'companyUserPosition',
          'companyUserDepartment',
          'firstName',
          'middleName',
          'lastName',
          'fullName',
          'gender',
          'operationActiveStatus',
          'activeStatus',
          'enableStatus',
          'contactPhone'
      ],
      sorting: [
        {
          field: 'username',
          status: 'asc'
        }
      ],
      fileName: 'user_report'
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();
    this.rowData = [];
    this.rowDataSelected = [];

    this.companyUserService.loadData(this.params(), pageNum, pageSize).subscribe({

      next: (res: any) => {

        if (res.success) {

          console.log("Company User List Data: ", res);

          const data = res && res.payload ? res.payload.data : [];

          this.paginate.total = res.total;
          this.paginate.currentPage = res.currentPage;
          this.paginate.lastPage = res.lastPage;
          this.paginate.perPage = res.perPage;
          this.paginate.firstRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + ((data.length > 0) ? 1 : 0);
          this.paginate.lastRowIndex = ((this.paginate.currentPage - 1) * this.paginate.perPage) + data.length;
          this.paginate = { ...this.paginate };
          this.rowData = data;
        }

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      },
    });
  }

  pageSizeChanged(pageSize: number) { this.pageSize = pageSize; }

  goToFirst(event: any) { this.loadData(1, this.pageSize); }

  goToPrevious(event: any) { this.loadData(this.paginate.currentPage - 1, this.pageSize); }

  goToNext(event: any) { this.loadData(this.paginate.currentPage + 1, this.pageSize); }

  goToLast(event: any) { this.loadData(this.paginate.lastPage, this.pageSize); }

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.companyUserId; }
}
