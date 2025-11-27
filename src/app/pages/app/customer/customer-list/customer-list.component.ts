import {ColumnMovedEvent} from '@ag-grid-community/core';
import {Component, HostListener, TemplateRef} from '@angular/core';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {
  ActiveStatusOption,
  APP_DATETIME_FORMAT,
  EnableStatusOption,
  ParentCustomerStatusOption
} from 'src/app/data/models/constants/title-status-option.const';
import {CustomerService} from '../customer.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import lodash from 'lodash';
import {CompanyBranch, SubCompany} from 'src/app/data/models/company.model';
import {SharedPreference} from 'src/app/core/storages/shared-preference';
import {
  CompanyBranchModalComponent
} from 'src/app/pages/admin/company-branch/company-branch-modal/company-branch-modal.component';
import {CompanyBranchService} from 'src/app/pages/admin/company-branch/company-branch.service';
import {SubCompanyModalComponent} from 'src/app/pages/admin/sub-company/sub-company-modal/sub-company-modal.component';
import {SubCompanyService} from 'src/app/pages/admin/sub-company/sub-company.service';
import {CompanyCustomerTypeSelection} from 'src/app/data/models/customer.model';
import {
  CompanyCustomerTypeModalComponent
} from '../../companyCustomerType/company-customer-type-modal/company-customer-type-modal.component';
import {CompanyCustomerTypeService} from '../../companyCustomerType/company-customer-type.service';
import {dateTimeConversion} from 'src/app/core/helpers/app-helpers';
import {SalesmanTeamSelection} from 'src/app/data/models/salesman-team.model';
import {PermissionService} from 'src/app/data/services/permission.service';
import {SalesmanTeamService} from 'src/app/pages/sales-marketing/salesman-team/salesman-team.service';
import {
  SalesmanTeamModalComponent
} from 'src/app/pages/sales-marketing/salesman-team/salesman-team-modal/salesman-team-modal.component';
import {ToastrService} from 'ngx-toastr';
import {CustomerSectorSelection} from "../../../../data/models/customer-sertor.model";
import {CustomerSectorService} from "../../../miscellaneous/customer-sector/customer-sector.service";
import {
  CustomerSectorModalComponent
} from "../../../miscellaneous/customer-sector/customer-sector-modal/customer-sector-modal.component";
import {
  OneColumnDef,
  OneGridApi,
  OneGridGetRowIdParams,
  OneGridReadyEvent,
  OnePageSizeOption,
  OnePaginationParams
} from "../../../../one-grid";
import {DatePipe} from "@angular/common";

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrl: './customer-list.component.scss'
})
export class CustomerListComponent {

  private gridApi!: OneGridApi<any>;
  private gridApiName: string = 'customer-list';

  height: string = (window.innerHeight - 406 - 48) + 'px';
  filterHeight: string = (window.innerHeight - 406) + 'px';

  parentCustomerStatusOption: any[] = ParentCustomerStatusOption;
  activeStatusOption: any[] = ActiveStatusOption;
  enableStatusOption: any[] = EnableStatusOption;

  search?: string;
  auth = SharedPreference.getUser();
  contactPerson?: string;
  contactPhone?: string;
  createdFromAt: any;
  createdToAt: any;
  customerName?: string;
  email?: string;
  phoneNumber?: string;
  accountNumber: string;
  accountNumbers: string[] = [];
  username: string;
  usernames: string[] = [];

  subCompanyId: string;
  subCompany: SubCompany = {};
  subCompanyTypeaheadSearching = false;

  salesmanTeamId: string;
  salesReferenceId: string;
  salesmanTeam: SalesmanTeamSelection = {};
  salesmanTeamTypeaheadSearching = false;

  companyCustomerTypeId: string;
  companyCustomerType: CompanyCustomerTypeSelection = {};
  companyCustomerTypeTypeaheadSearching = false;

  companyCustomerSectorId: string;
  customerSector: CustomerSectorSelection = {};
  customerSectorTypeaheadSearching = false;

  branchId: string;
  branch: CompanyBranch = this.auth.branch ?? {};
  branchTypeaheadSearching = false;

  operationBranchId: any;
  operationBranch: CompanyBranch = {};
  operationBranchTypeaheadSearching = false;

  parentCustomerStatus: number = 1;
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
      cellRendererParams: { gotoDetailButtonStatus: 1, locationButtonStatus: 1, documentButtonStatus: 1 },
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: "accountNumber",
      headerName: 'Account Nº',
      maxWidth: 120,
      minWidth: 120,
    },
    // {
    //   field: "username",
    //   headerName: 'Username'
    // },
    // {
    //   field: "firstName",
    //   headerName: 'First Name'
    // },
    {
      field: "customerName",
      headerName: 'Customer Name',
      maxWidth: 150,
      minWidth: 150,
    },
    {
      field: "fullName",
      headerName: 'Contact Name',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: "gender",
      headerName: 'Gender',
      valueGetter: (params) => {
        return params.data.gender ? params.data.gender === 'M' || params.data.gender === 'Male' ? 'Male' : 'Female' : '';
      },
      maxWidth: 80,
      minWidth: 80,
    },
    {
      field: "companyCustomerType.customerTypeTitle",
      headerName: 'Customer Type',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: "customerSector.customerSectorTitle",
      headerName: 'Customer Sector',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: "branch.branchCode",
      headerName: 'Default Branch',
      maxWidth: 120,
      minWidth: 120,
    },
    {
      field: "operationBranch.branchCode",
      headerName: 'OPS Branch',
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
    {
      field: "createdBy.username",
      headerName: 'Created By',
      maxWidth: 140,
      minWidth: 140,
      sortable: true,
    },
    {
      field: "createdAt",
      headerName: 'Created Date',
      maxWidth: 170,
      minWidth: 170,
      sortable: true,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.createdAt ? this.datePipe.transform(params.data.createdAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    }
  ];

  public rowDataSelected!: any[];
  public rowData!: any[];
  public context: any;

  constructor(
    private customerService: CustomerService,
    private companyBranchService: CompanyBranchService,
    private subCompanyService: SubCompanyService,
    private salesmanTeamService: SalesmanTeamService,
    private companyCustomerTypeService: CompanyCustomerTypeService,
    private tabMenuService: TabMenuService,
    private spinner: NgxSpinnerService,
    private modalService: NgbModal,
    private offcanvasService: NgbOffcanvas,
    private permission: PermissionService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private customerSectorService: CustomerSectorService
  ) {

    this.context = {componentParent: this};
  }

  ngOnInit(): void {

    this.gridFixedSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.gridFixedSize()
  }

  gridFixedSize() {

    let grid_height = window.innerHeight - 406 - 48;
    this.isMobileScreen = window.innerWidth <= 576 ? true : false;

    if (grid_height <= 350) {
      grid_height = 350;
    }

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

      this.offcanvasService.open(content, {position: 'end'});

    } else {

      this.isCollapsed = !this.isCollapsed;
    }
  }

  printAction(event: any) {

    // const modalRef = this.modalService.open(FileViewerModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
  }

  //#region SubCompanyTypeahead
  resetSubCompanySelection() {

    this.subCompanyId = null;
    this.subCompany = {};
    this.selectItemSubCompanyChanged(null);
  }

  selectItemSubCompanyChanged(result: any) {

    const selectedSubCompany = result?.item;
    this.setSubCompany(selectedSubCompany ?? {});
    this.subCompanyId = selectedSubCompany && selectedSubCompany.subCompanyId ? selectedSubCompany.subCompanyId : undefined;
  }

  typeAheadSetSubCompany: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.subCompanyTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.subCompanyTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.subCompanyService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.subCompanyTypeaheadSearching = false),
  );

  focusoutSubCompany() {
    this.refillSubCompany();
  }

  refillSubCompany() {

    let subCompany = this.subCompany ?? {};
    this.subCompany = {};
    setTimeout(() => {
      this.subCompany = subCompany;
    });
  }

  buttonSelectSubCompanyClicked() {

    const modalRef = this.modalService.open(SubCompanyModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });
    modalRef.result.then((result) => {

      const selectedSubCompany = result?.subCompany;
      if (selectedSubCompany && selectedSubCompany.subCompanyId) {

        this.setSubCompany(selectedSubCompany);
        this.subCompanyId = selectedSubCompany.subCompanyId;
      }

    }, () => {
    });

  }

  setSubCompany(subCompany: SubCompany) {

    subCompany && this.subCompany.subCompanyId != subCompany.subCompanyId ? this.subCompany = subCompany ?? {} : this.refillSubCompany();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  //#endregion SubCompanyTypeahead

  //#region salesmanTeamTypeahead
  resetSalesmanTeamSelection() {

    this.salesmanTeam = {};
    this.salesmanTeamId = null;
    this.salesReferenceId = null;
    this.selectItemSalesmanTeamChanged(null);
  }

  selectItemSalesmanTeamChanged(result: any) {

    const selectedSalesmanTeam: SalesmanTeamSelection = result?.item;

    this.setSalesmanTeam(selectedSalesmanTeam ?? {});
    this.salesmanTeamId = selectedSalesmanTeam && selectedSalesmanTeam.salesmanTeamId ? selectedSalesmanTeam.salesmanTeamId : undefined;
    this.salesReferenceId = selectedSalesmanTeam && selectedSalesmanTeam.salesReferenceId ? selectedSalesmanTeam.salesReferenceId : undefined;
  }

  typeaheadSetSalesmanTeam: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.salesmanTeamTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.salesmanTeamTypeaheadSearching = false;

        return of([]);
      }

      const params = {search: term.trim(), inAuthStatus: 0, showRelationStatus: 1,};
      return term.trim().length > 0 ? this.salesmanTeamService.loadModalDataTypeahead(params, 1, 5) : [];
    }),
    tap(() => this.salesmanTeamTypeaheadSearching = false),
  );

  focusoutSalesmanTeam() {
    this.refillSalesmanTeam();
  }

  refillSalesmanTeam() {

    let salesmanTeam = this.salesmanTeam ?? {};
    this.salesmanTeam = {};

    setTimeout(() => {
      this.salesmanTeam = salesmanTeam;
    });
  }

  buttonSelectSalesmanTeamClicked() {

    const modalRef = this.modalService.open(SalesmanTeamModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.multipleSelected = false;
    modalRef.componentInstance.inAuthStatus = 0;
    modalRef.componentInstance.showRelationStatus = 1;
    modalRef.componentInstance.excludeSalesmanTeamIds = this.salesmanTeamId ? [this.salesmanTeamId] : [];

    modalRef.result.then((result) => {

      let salesmanTeam: SalesmanTeamSelection = result?.salesmanTeam ?? null;

      if (salesmanTeam && salesmanTeam?.salesmanTeamId) {

        this.setSalesmanTeam(salesmanTeam);
        this.salesmanTeamId = salesmanTeam?.salesmanTeamId;
        this.salesReferenceId = salesmanTeam?.salesReferenceId;
      }
    }, () => {
    });
  }

  setSalesmanTeam(salesmanTeam: SalesmanTeamSelection) {

    salesmanTeam && this.salesmanTeam?.salesmanTeamId != salesmanTeam?.salesmanTeamId
      ? this.salesmanTeam = salesmanTeam ?? {}
      : this.refillSalesmanTeam();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  //#endregion salesmanTeamTypeahead

  //#region CompanyCustomerTypeTypeahead
  resetCompanyCustomerTypeSelection() {

    this.companyCustomerTypeId = null;
    this.companyCustomerType = {};
    this.selectItemCompanyCustomerTypeChanged(null);
  }

  selectItemCompanyCustomerTypeChanged(result: any) {

    const selectedCompanyCustomerType: CompanyCustomerTypeSelection = result?.item;
    this.setCompanyCustomerType(selectedCompanyCustomerType ?? {});
    this.companyCustomerTypeId = selectedCompanyCustomerType && selectedCompanyCustomerType.companyCustomerTypeId ? selectedCompanyCustomerType.companyCustomerTypeId : undefined;
  }

  typeaheadSetCompanyCustomerType: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companyCustomerTypeTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.companyCustomerTypeTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyCustomerTypeService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.companyCustomerTypeTypeaheadSearching = false),
  );

  focusoutCompanyCustomerType() {
    this.refillCompanyCustomerType();
  }

  refillCompanyCustomerType() {

    let companyCustomerType = this.companyCustomerType ?? {};
    this.companyCustomerType = {};
    setTimeout(() => {
      this.companyCustomerType = companyCustomerType;
    });
  }

  buttonSelectCompanyCustomerTypeClicked() {

    const modalRef = this.modalService.open(CompanyCustomerTypeModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.companyCustomerTypeId ? [this.companyCustomerTypeId] : [];

      const selectedCompanyCustomerType: CompanyCustomerTypeSelection = result?.companyCustomerType;

      if (selectedCompanyCustomerType && selectedCompanyCustomerType.companyCustomerTypeId) {

        this.setCompanyCustomerType(selectedCompanyCustomerType);
        this.companyCustomerTypeId = selectedCompanyCustomerType.companyCustomerTypeId;
      }

    }, () => {
    });

  }

  setCompanyCustomerType(companyCustomerType: CompanyCustomerTypeSelection) {

    companyCustomerType && this.companyCustomerType.companyCustomerTypeId != companyCustomerType.companyCustomerTypeId
      ? this.companyCustomerType = companyCustomerType ?? {}
      : this.refillCompanyCustomerType();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  //#endregion CompanyCustomerTypeTypeahead

  //#region CustomerSectorTypeahead
  resetCustomerSectorSelection() {

    this.companyCustomerSectorId = null;
    this.customerSector = {};
    this.selectItemCustomerSectorChanged(null);
  }

  selectItemCustomerSectorChanged(result: any) {

    const selectedCustomerSector: CustomerSectorSelection = result?.item;
    this.setCustomerSector(selectedCustomerSector ?? {});
    this.companyCustomerSectorId = selectedCustomerSector && selectedCustomerSector.customerSectorId ? selectedCustomerSector.customerSectorId : undefined;
  }

  typeaheadSetCustomerSector: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.customerSectorTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.customerSectorTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.customerSectorService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.customerSectorTypeaheadSearching = false),
  );

  focusoutCustomerSector() {
    this.refillCustomerSector();
  }

  refillCustomerSector() {

    let customerSector = this.customerSector ?? {};
    this.customerSector = {};
    setTimeout(() => {
      this.customerSector = customerSector;
    });
  }

  buttonSelectCustomerSectorClicked() {

    const modalRef = this.modalService.open(CustomerSectorModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      const selectedCustomerSector: CustomerSectorSelection = result?.customerSector;

      if (selectedCustomerSector && selectedCustomerSector.customerSectorId) {

        this.setCustomerSector(selectedCustomerSector);
        this.companyCustomerSectorId = selectedCustomerSector.customerSectorId;
      }

    }, () => {
    });

  }

  setCustomerSector(customerSector: CustomerSectorSelection) {

    customerSector && this.customerSector.customerSectorId != customerSector.customerSectorId
      ? this.customerSector = customerSector ?? {}
      : this.refillCustomerSector();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  //#endregion CustomerSectorTypeahead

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

  //#region BranchTypeahead
  resetBranchSelection() {

    this.branchId = null;
    this.branch = {};
    this.selectItemBranchChanged(null);
  }

  typeaheadSetBranch: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.branchTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.branchTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyBranchService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.branchTypeaheadSearching = false),
  );

  selectItemBranchChanged(result: any) {

    const selectedCompanyBranch = result?.item;

    this.setBranch(selectedCompanyBranch ?? {});

    this.branchId = selectedCompanyBranch && selectedCompanyBranch.branchId ? selectedCompanyBranch.branchId : undefined;
  }

  focusoutCompanyBranch() {
    this.refillBranch();
  }

  refillBranch() {

    let companyBranch = this.branch ?? {};
    this.branch = {};
    setTimeout(() => {
      this.branch = companyBranch;
    });
  }

  buttonSelectBranchClicked() {

    const modalRef = this.modalService.open(CompanyBranchModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      const selectedCompanyBranch = result?.branch;

      if (selectedCompanyBranch && selectedCompanyBranch.branchId) {

        this.setBranch(selectedCompanyBranch);
        this.branchId = selectedCompanyBranch.branchId;
      }

    }, () => {
    });
  }

  setBranch(companyBranch: CompanyBranch) {

    companyBranch && this.branch.branchId != companyBranch.branchId ? this.branch = companyBranch ?? {} : this.refillBranch();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  //#endregion BranchTypeahead

  //#region OpsBranchTypeahead
  resetOperationBranchSelection() {

    this.operationBranchId = null;
    this.operationBranch = {};
    this.selectItemOperationBranchChanged(null);
  }

  typeAheadSetOperationBranch: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.operationBranchTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.operationBranchTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companyBranchService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
    }),
    tap(() => this.operationBranchTypeaheadSearching = false),
  );

  selectItemOperationBranchChanged(result: any) {

    this.operationBranchTypeaheadSearching = false;
    const selectedOperationBranch = result?.item;
    this.setOperationBranch(selectedOperationBranch ?? {});
    this.operationBranchId = selectedOperationBranch && selectedOperationBranch.companyBranchId ? selectedOperationBranch.companyBranchId : undefined;
  }

  focusoutOperationBranch() {
    this.refillOperationBranch();
  }

  refillOperationBranch() {

    let operationBranch = this.operationBranch ?? {};
    this.operationBranch = {};
    setTimeout(() => {
      this.operationBranch = operationBranch;
    });
  }

  buttonSelectOperationBranchClicked() {

    const modalRef = this.modalService.open(CompanyBranchModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      const selectedOperationBranch = result?.branch;

      if (selectedOperationBranch && selectedOperationBranch.branchId) {

        this.setOperationBranch(selectedOperationBranch);
        this.operationBranchId = selectedOperationBranch.branchId;
      }

    }, () => {
    });
  }

  setOperationBranch(operationBranch: CompanyBranch) {

    operationBranch && this.operationBranch.branchId != operationBranch.branchId ? this.operationBranch = operationBranch ?? {} : this.refillOperationBranch();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  //#endregion OpsBranchTypeahead

  onColumnMoved(params: ColumnMovedEvent) {

    if (params.finished) {

      const columnState = params.api.getColumnState();

      SharedPreference.setColumnState(this.gridApiName, columnState);
    }
  }

  onSelectionChanged(event: any) {
    this.rowDataSelected = this.gridApi.getRowDataSelected();
  }

  onParentCustomerStatusSelectionChanged(value: any) {
    this.parentCustomerStatus = value;
  }

  onActiveStatusSelectionChanged(value: any) {
    this.activeStatus = value;
  }

  onEnableStatusSelectionChanged(value: any) {
    this.enableStatus = value;
  }

  searchKeyPressed(event: any) {

    if (event.keyCode == 13 && this.search && this.search.length > 0) {

      this.searchAction();
    }
  }

  resetAction() {

    this.search = null;
    this.contactPerson = null;
    this.contactPhone = null;
    this.accountNumber = null;
    this.accountNumbers = [];
    this.username = null;
    this.usernames = [];
    this.customerName = null;
    this.phoneNumber = null;
    this.email = null;
    this.createdFromAt = null;
    this.createdToAt = null;
    this.parentCustomerStatus = null;
    this.activeStatus = null;
    this.enableStatus = null;

    this.selectItemSubCompanyChanged(null);
    this.selectItemSalesmanTeamChanged(null);
    this.selectItemCompanyCustomerTypeChanged(null);
    this.selectItemBranchChanged(null);
    this.selectItemOperationBranchChanged(null);
    this.selectItemCustomerSectorChanged(null);
  }

  searchAction() {

    if (!this.permission.canPerformAction(["LSTCSM"])) return;

    this.loadData(1, this.pageSize);

    this.offcanvasService.dismiss('');
  }

  newAction(event: any) {


    if (!this.permission.canPerformAction(["NEWCSM"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customer());
  }

  rowActionLocation(row: any) {

    if (!this.permission.canPerformAction(["LSTCAD"])) return;

    const {customerId, accountNumber, fullName} = row.data

    if (customerId && accountNumber) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerAddressList("LST-1" + customerId, fullName ?? accountNumber, row.data));
    }
  }

  rowActionDocument(row: any) {

    if (!this.permission.canPerformAction(["LSTCDC"])) return;

    const {customerId, accountNumber, fullName} = row.data

    if (customerId && accountNumber) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerDocumentList("LST-2" + customerId + "", fullName ?? accountNumber, row.data));
    }
  }

  rowActionSelected(row: any) {

    if (!this.permission.canPerformAction(["DTLCSM"])) return;

    if (row.data.customerId && row.data.accountNumber) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customer(row.data.customerId, row.data.fullName ?? row.data.accountNumber, row.data));
    }
  }

  params() {

    return {

      search: this.search?.trim() ?? null,
      contactPerson: this.contactPerson ?? null,
      contactPhone: this.contactPhone ?? null,
      createdFromAt: this.createdFromAt ? dateTimeConversion(this.createdFromAt, "00") : null,
      createdToAt: this.createdToAt ? dateTimeConversion(this.createdToAt, "59") : null,
      accountNumbers: this.accountNumber ? [...this.accountNumbers, this.accountNumber] : this.accountNumbers ?? [],
      usernames: this.username ? [...this.usernames, this.username] : this.usernames ?? [],
      customerName: this.customerName ?? null,
      phoneNumber: this.phoneNumber ?? null,
      email: this.email ?? null,
      salesReferenceIds: this.salesReferenceId ? [this.salesReferenceId] : [],
      companyCustomerTypeIds: this.companyCustomerTypeId ? [this.companyCustomerTypeId] : [],
      customerSectorIds: this.companyCustomerSectorId ? [this.companyCustomerSectorId] : [],
      subCompanyIds: this.subCompanyId ? [this.subCompanyId] : [],
      branchIds: this.branchId ? [this.branchId] : [],
      operationBranchIds: this.operationBranchId ? [this.operationBranchId] : [],
      parentCustomerStatus: this.parentCustomerStatus ?? null,
      activeStatus: this.activeStatus ?? null,
      enableStatus: this.enableStatus ?? null,
      requestFields: [
        "contactPerson",
        "username",
        "branch",
        "operationBranch",
        "nationalIdNumber",
        "passportNumber",
        "firstName",
        "lastName",
        "gender",
        "activeStatus",
        "enableStatus",
        "companyCustomerType",
        "customerSector",
        "createdBy",
        "createdAt"
      ],
      sorting: [
        {
          field: 'username',
          status: 'asc'
        }
      ]
    };
  }

  loadData(pageNum: number = 1, pageSize?: number) {

    this.spinner.show();

    // Clear Data
    this.rowData = [];
    this.rowDataSelected = [];

    this.customerService.loadData(this.params(), pageNum, pageSize).subscribe({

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

  getRowId(params: OneGridGetRowIdParams<any>) { return params.data.customerId; }

}
