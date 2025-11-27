import {Component, HostListener, ViewChild} from '@angular/core';
import {FormGroupDirective} from '@angular/forms';
import {Salesman, SalesmanSelection} from 'src/app/data/models/salesman.modal';
import {UserAuthSelection} from 'src/app/data/models/user-auth.model';
import {SalesmanService} from '../salesman.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {DatePipe} from '@angular/common';
import {TitleLanguageModalComponent} from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {SharedPreference} from 'src/app/core/storages/shared-preference';
import {CompanyUser, UserReference} from 'src/app/data/models/company.model';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {GenderStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {SalesmanTypeService} from '../../salesman-type/salesman-type.service';
import {SalesmanTypeModalComponent} from '../../salesman-type/salesman-type-modal/salesman-type-modal.component';
import {SalesmanTypeSelection} from 'src/app/data/models/salesman-type.model';
import {SalesTeamSelection} from 'src/app/data/models/sales-team.modal';
import {
  MAX_CODE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_PHONE_LENGTH,
  MAX_TITLE_LENGTH
} from 'src/app/data/models/constants/app-default-value.const';
import {PermissionService} from 'src/app/data/services/permission.service';
import {CompanyUserService} from 'src/app/pages/admin/company-user/company-user.service';
import {
  CompanyUserModalComponent
} from 'src/app/pages/admin/company-user/company-user-modal/company-user-modal.component';
import {OneColumnDef, OneGridApi, OneGridReadyEvent, OneRowNode} from "../../../../one-grid";


@Component({
  selector: 'app-salesman-detail',
  templateUrl: './salesman-detail.component.html',
  styleUrl: './salesman-detail.component.scss'
})
export class SalesmanDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  private gridSalesmanTeamsOptionsApi: OneGridApi<any>;
  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  salesmanData?: Salesman;

  maxCodeLength = MAX_CODE_LENGTH;
  maxPhoneLength = MAX_PHONE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  salesmanId?: string;
  salesmanCode?: string;
  accountNumber?: string = 'Auto';
  gender?: any = null;
  contactPhone?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  userAuth?: CompanyUser;

  activeAt?: any;
  expireAt?: any;
  enableStatus?: number;
  createdAt?: any;
  createdBy?: UserReference;
  updatedBy?: UserReference;
  updatedAt?: any;

  salesTeamGridData: SalesTeamSelection[] = [];
  visibleSalesTeam: boolean = false;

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

  salesTeamColumnDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },
    {
      field: 'salesTeam.salesGroup.salesGroupTitle',
      headerName: 'Group',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'salesTeam.salesTeamCode',
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'salesTeam.salesTeamTitle',
      headerName: 'Team',
      minWidth: 100,
      maxWidth: 100,
    }
  ];

  auth = SharedPreference.getUser();
  internalSalesmanTypeCode: string = "INTL";
  canAssignSalesTeam: boolean = false;
  defaultSalesman: SalesmanSelection = {};

  public context: any;

  constructor(
    private salesmanService: SalesmanService,
    private salesmanTypeService: SalesmanTypeService,
    private companyUserService: CompanyUserService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService
  ){
    this.mainData = this;
    this.context = { componentParent: this };
  }

  ngOnInit(): void {

    this.gridFixedSize();

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.salesmanId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.salesmanId ?? null);
      }
    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.gridFixedSize();
  }

  gridFixedSize() {
    let grid_height = window.innerHeight - 406 - 48;
    if (grid_height <= 350) {
      grid_height = 350;
    }
    this.height = grid_height + 'px';
  }

  onSalesmanTeamsGridReady(params: OneGridReadyEvent<any>): void {

    this.gridSalesmanTeamsOptionsApi = params.api;

    this.updateSalesmanTeamsGridReady();
  }

  updateSalesmanTeamsGridReady() {

    if (this.gridSalesmanTeamsOptionsApi) {

      this.gridSalesmanTeamsOptionsApi.forEachNode((rowNode: OneRowNode<any>) => {
        rowNode.data.submitted = this.submitted;
        rowNode.data.allowedEdit = this.allowedEdit;
        rowNode.data.notAllowEdit = this.notAllowEdit;
      });

      
    }
  }

  genderStatusOption: { text: string; value?: string } [] = GenderStatusOption;
  genderStatusSelectChanged(value: any) { this.gender = value; }
  navItemIndexChanged(event: any) {}

  //#region CompanyUserTypeaheadSearching
  companyUser: UserAuthSelection;
  userAuthId: string;
  companyUserTypeaheadSearching = false;

  resetCompanyUserSelection() {
    this.companyUser = {};
    this.userAuthId = null;
    this.userAuth = {};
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

    if (companyUser?.username && companyUser?.userAuthId !== this.userAuth?.userAuthId) this.loadUserAuthData(companyUser?.username);

    companyUser && this.companyUser?.userAuthId != companyUser.userAuthId ? this.companyUser = companyUser ?? {}: this.refillCompanyUser();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion CompanyUserTypeaheadSearching

  //#region SalesmanTypeTypeaheadSearching
  salesmanType: SalesmanTypeSelection;
  salesmanTypeId: string;
  salesmanTypeTypeaheadSearching = false;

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

      return term.trim().length > 0 ? this.salesmanTypeService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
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
    // modalRef.componentInstance.multipleSelected = true;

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

  //#endregion salesmanTypeTypeaheadSearching

  //#region ACTION

  addTitleLanguageSalesmanTitleAction() {

    if (!this.salesmanId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.salesmanId;
    modalRef.componentInstance.moduleEndpoint = 'salesman-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWSLM"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.salesman());
	}

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVSLM"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLSLM"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

      this.updateSalesmanTeamsGridReady();

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.salesmanData);
    }
  }
  //#endregion ACTION

  params() {

    return {

      salesmanId: this.salesmanId,
      salesmanTypeId: this.salesmanType.salesmanTypeId ?? null,
      userAuthId: this.companyUser?.userAuthId ?? null,
      enableStatus: this.enableStatus ? 1 : 0,
      activeAt: this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss'),
      expireAt: this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss'),
      createdBy: this.createdBy?.userAuthId,
      createdAt: this.datePipe.transform(this.createdAt, 'yyyy-MM-dd HH:mm:ss')
    }
  }

  onSubmit(): void {

    this.submitted = true;

    if (!this.f.form.valid) {

      this.toastr.error('Field(s) required!', 'Validation!');
      return;
    }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.salesmanService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.salesmanId ?? null, this.operationStatus);
            this.spinner.hide();

          } else {

            this.spinner.hide();
            this.toastr.error(res.error.message, 'Operation');
          }

          this.spinner.hide();
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.saveSubmitted = false;
          this.spinner.hide();
        }
      });
    }
  }

  loadDetail(salesmanId: string, status: number = 0) {

    if (salesmanId) {

      this.spinner.show();

      this.salesmanService.loadDetail({ salesmanId: salesmanId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.spinner.hide();
            this.salesmanData = res.payload;
            this.passData(this.salesmanData);

            if (status == 1 && this.accountNumber) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-SALESMAN', this.tabMenuService.salesman(this.salesmanId, this.accountNumber, this.salesmanData));
            }
          }
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.spinner.hide();
        }
      });
    }
  }

  loadUserAuthData(username: string){

    if (username) {

      this.companyUserService.loadData({usernames: [username], requestFields: ["firstName", "lastName", "fullName", "gender", "contactPhone"] }).subscribe({

        next: (res: any) => {

          if(res.success ?? false) {

            this.userAuth = res?.payload?.data?.length === 1 ? res?.payload?.data[0] : {};
          }
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');

          this.saveSubmitted = false;
        }
      });
    }
  }

  passData(res: Salesman) {

    if (res?.userAuth && res?.userAuth?.userAuthId) {

      this.companyUser = res.userAuth;

      this.userAuth = {

        firstName: res.firstName,
        lastName: res.lastName,
        fullName: res.fullName,
        contactPhone: res.contactPhone
      };
    }

    this.salesmanId = res.salesmanId;
    this.salesmanCode = res.salesmanCode;
    this.accountNumber = res.accountNumber ?? null;
    this.gender = res.gender ?? null;
    this.contactPhone = res.contactPhone ?? null;
    this.visibleSalesTeam = 'salesTeams' in res ? true : false;
    this.salesTeamGridData = this.visibleSalesTeam ? res.salesTeams ?? [] : [];
    this.salesmanType = res.salesmanType ?? null;
    this.enableStatus = res.enableStatus ?? 0;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.saved = false;
  }
}
