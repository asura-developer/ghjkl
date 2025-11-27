import {Component, HostListener, ViewChild} from '@angular/core';
import {CompanyUserService} from '../company-user.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {FormGroupDirective} from '@angular/forms';
import {CompanyBranchModalComponent} from '../../company-branch/company-branch-modal/company-branch-modal.component';
import {ToastrService} from 'ngx-toastr';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {NgxSpinnerService} from 'ngx-spinner';
import lodash from 'lodash';
import {dateTimeConversion} from 'src/app/core/helpers/app-helpers';
import {
  CompanyUserSystemRoleModalComponent
} from '../../company-user-system-role/company-user-system-role-modal/company-user-system-role-modal.component';
import {
  CompanyBranch,
  CompanyUser,
  UserDepartment,
  UserPosition,
  UserReference
} from 'src/app/data/models/company.model';
import {
  CompanyUserMobileRoleModalComponent
} from '../../company-user-mobile-role/company-user-mobile-role-modal/company-user-mobile-role-modal.component';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {
  CompanySystemAuthorityModalComponent
} from '../../company-system-authority/company-system-authority-modal/company-system-authority-modal.component';
import {CompanyBranchService} from '../../company-branch/company-branch.service';
import {APP_DATETIME_FORMAT, GenderStatusOption} from 'src/app/data/models/constants/title-status-option.const';
import {SharedPreference} from 'src/app/core/storages/shared-preference';
import {DatePipe} from '@angular/common';
import {UserDepartmentService} from '../../user-department/user-department.service';
import {UserPositionService} from '../../user-position/user-position.service';
import {
  UserDepartmentModalComponent
} from '../../user-department/user-department-modal/user-department-modal.component';
import {UserPositionModalComponent} from '../../user-position/user-position-modal/user-position-modal.component';
import {
  MAX_CODE_LENGTH,
  MAX_PHONE_LENGTH,
  MAX_TITLE_LENGTH
} from 'src/app/data/models/constants/app-default-value.const';
import {AspectRatio} from 'src/app/data/models/enums/aspect-ratio.enum';
import {FileManager} from 'src/app/data/models/file-manager.model';
import {FileService} from 'src/app/pages/shared/file/file.service';
import {NgxPhotoEditorService} from 'ngx-photo-editor';
import {PermissionService} from 'src/app/data/services/permission.service';
import {OneColumnDef, OneGridApi, OneGridReadyEvent, ValidationRules} from "../../../../one-grid";

@Component({
  selector: 'app-company-user-detail',
  templateUrl: './company-user-detail.component.html',
  styleUrls: ['./company-user-detail.component.scss']
})
export class CompanyUserDetailComponent {

  @ViewChild('f') f: FormGroupDirective;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  operationStatus?: number;

  userData: any;
  mainData?: any;
  companyUserData?: CompanyUser;
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  protected saved: boolean = false;

  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxPhoneLength = MAX_PHONE_LENGTH;

  protected allowedEdit: boolean = false;
  protected notAllowEdit: boolean = false;

  auth = SharedPreference.getUser();
  userAuthId?: string;
  accountNumber?: string = 'Auto';
  firstName?: string;
  lastName?: string;
  middleName?: string;
  fullName?: string;
  lastNameFirst: boolean = false;
  gender: any = null;
  genderStatusOption: { text: string; value?: string } [] = GenderStatusOption;
  contactPhone?: string;
  username?: string;
  password?: string;
  authPassword?: string;
  forceChangePassword?: any;
  allowChangePassword?: any;
  passwordNeverExpire?: boolean;
  passwordExpireInSecond?: number = null;

  profileImage?: FileManager = { fileUrl: '/assets/images/users/user-male-icon.png' };
  aspectRatio?: AspectRatio = AspectRatio.RATIO_1_1;
  photoEditorConfig: any = {
    mask: true,
    autoCropArea: 1,
    viewMode: 1,
    aspectRatio: this.aspectRatio,
    imageQuality: 100,
    imageSmoothingQuality: 'high',
    hideModalHeader: false,
    applyBtnText: 'Submit',
    closeBtnText: 'Cancel'
  }

  operationActiveAt?: any;
  operationExpireAt?: any;

  activeAt?: any;
  expireAt?: any;
  enableStatus?: number;

  createdAt?: any;
  createdBy?: UserReference;
  updatedBy?: UserReference;
  updatedAt?: any;

  //Typeahead Model
  companyUserDepartmentId: string;
  companyUserDepartment: UserDepartment = {};
  companyUserDepartmentTypeaheadSearching = false;

  companyUserPositionId: string;
  companyUserPosition: UserPosition = {};
  companyUserPositionTypeaheadSearching = false;

  branchId: string;
  companyBranch: CompanyBranch = this.auth.branch ?? {};
  companyBranchTypeaheadSearching = false;

  operationBranch: CompanyBranch = this.auth.branch ?? {};
  operationBranchId: any;
  operationBranchTypeaheadSearching = false;

  public context: any;
  selectedPolicy: string;
  staffId: string;

  isActiveNavSecurity:boolean = false;
  isActiveNavSystemRole:boolean = false;
  isActiveNavMobileRole:boolean = false;

  private userAuthSystemRoleGridApi!: OneGridApi<any>;
  public rowUserAuthSystemRoleDataSelected!: any[];
  public rowUserAuthSystemRoleData!: any[];
  private userAuthMobileRoleGridApi!: OneGridApi<any>;
  public rowUserAuthMobileRoleData!: any[];

  rowUserAuthMobileRoleDataSelected: any[];
  searchCompanyMobileRole:string;
  deletedUserAuthMobileRoleIds:string[] = [];

  searchCompanyUserRole:string;
  deletedUserAuthSystemRoleIds: string[] = [];

  protected defaultColumnDef: OneColumnDef<any> = {
    sortable: false,
    editable: false,
    disable: false,
    minWidth: 60,
    maxWidth: 220,
    alignContent: 'left',
    updatable:true,
    checkboxSelection: false,
    headerCheckboxSelection: false,
    suppressHeaderMenuButton: true,
  };

  public columnCompanySystemRoleDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },

    {
      field: 'companySystemRoleCode',
      headerName: 'Role Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'roleTitle',
      headerName: 'Role Title',
      minWidth: 200,
      flex: 1
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 62,
      minWidth: 62,
      cellRendererParams: { deleteButtonStatus: 1 },
    },
  ];

  public columnCompanyMobileRoleDefs: OneColumnDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },
    {
      field: 'companyMobileRoleCode',
      headerName: 'Role Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'roleTitle',
      headerName: 'Role Title',
      minWidth: 200,
      maxWidth: 200
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 62,
      minWidth: 62,
      cellRendererParams: { deleteButtonStatus: 1 },
    },
  ];

  public columnSystemRoleAuthorityExtendDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },
    {
      field: 'systemAuthorityCode',
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'authorityTitle',
      headerName: 'Title',
      minWidth: 200,
      maxWidth: 200,
      flex: 1
    },
    {
      field: 'activeAt',
      headerName: 'Active Date',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      validationRules: ValidationRules['datetime'],
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT}, // Mark validator to validate only row selected
      valueGetter: (params) => { return params?.data?.activeAt ? this.datePipe.transform(params.data.activeAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'expireAt',
      headerName: 'Expire Date',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT},
      valueGetter: (params) => { return params?.data?.expireAt ? this.datePipe.transform(params.data.expireAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 62,
      minWidth: 62,
      cellRendererParams: { deleteButtonStatus: 1 },
    },
  ];

  public columnMobileRoleExtendDefs: OneColumnDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      maxWidth: 50,
      minWidth: 50,
      alignContent: 'right',
      valueGetter(params) { return params.rowIndex + 1; },
    },
    {
      field: 'systemAuthorityCode',
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'authorityTitle',
      headerName: 'Title',
      minWidth: 200,
      maxWidth: 200,
    },
    {
      field: 'activeAt',
      headerName: 'Active Date',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      validationRules: ValidationRules['datetime'],
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT}, // Mark validator to validate only row selected
      valueGetter: (params) => { return params?.data?.activeAt ? this.datePipe.transform(params.data.activeAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'expireAt',
      headerName: 'Expire Date',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT},
      valueGetter: (params) => { return params?.data?.expireAt ? this.datePipe.transform(params.data.expireAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'action',
      headerName: '#',
      maxWidth: 62,
      minWidth: 62,
      cellRendererParams: { deleteButtonStatus: 1 },
    },
  ];

  constructor(
    private companyUserService: CompanyUserService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private companyUserDepartmentService: UserDepartmentService,
    private userPositionService: UserPositionService,
    private companyBranchService: CompanyBranchService,
    private photoEditorService: NgxPhotoEditorService,
    private fileService: FileService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService
  ){
    this.mainData = this;
    this.context = { componentParent: this };
    this.selectedPolicy = '';
  }

  ngOnInit(): void {

    if(this.mainData && this.mainData.data) { // OPERATION

      if(this.mainData.data.userAuthId ?? null) {

        this.operationStatus = 2;
        this.loadDetail(this.mainData.data.userAuthId ?? null);
      }
    } else { // NEW

      this.operationStatus = 1;
      this.allowedEdit  = true;
      this.notAllowEdit  = true;
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) { this.gridFixedSize() }

  gridFixedSize(){

    let grid_height = window.innerHeight - 406 - 48;
    if(grid_height <= 350){ grid_height = 350; }
    this.height = grid_height + 'px';
  }

  onFullNameChanged(): void {

    if (!this.userAuthId && this.allowedEdit) this.lastNameFirstChanged();
  }

  lastNameFirstChanged() {

    const space = this.lastName?.trim()?.length > 0 && this.firstName?.trim()?.length > 0 ? ' ' : '';

    this.fullName = this.lastNameFirst ? `${this.lastName ?? ''}${space}${this.firstName ?? ''}` : `${this.firstName ?? ''}${space}${this.lastName ?? ''}`;
  }

  genderStatusSelectChanged(value: string): void {

    this.gender = value;

    if (this.profileImage?.fileManagerId) return;

    const gender = value.toLowerCase();

    const isMale = gender === 'm' || gender === 'male';

    this.profileImage = {

      fileUrl: isMale ? '/assets/images/users/user-male-icon.png' : '/assets/images/users/user-female-icon.png',
    };
  }


  //#region gridUserAuthSystemRoleApi
  onUserAuthSystemRoleGridReady(params: OneGridReadyEvent<any>){

    this.userAuthSystemRoleGridApi = params.api;
  }

  onFilterSearchCompanyUserRoleChanged() {

    this.userAuthSystemRoleGridApi?.setQuickFilter(this.searchCompanyUserRole);
  }

  selectCompanySystemRole() {

    const modalRef = this.modalService.open(CompanyUserSystemRoleModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl'});

    modalRef.componentInstance.multipleSelected = true;
    modalRef.componentInstance.excludeCompanySystemRoleIds = this.getExistUserRole();
    modalRef.result.then((result) => {

      if(this.rowUserAuthSystemRoleData && this.rowUserAuthSystemRoleData.length > 0){

        let newSystemUserRoles: any[] = lodash.differenceBy(result.systemRoles, this.rowUserAuthSystemRoleData, 'companySystemRoleId');

        if(newSystemUserRoles && newSystemUserRoles.length > 0) this.rowUserAuthSystemRoleData = lodash.concat(this.rowUserAuthSystemRoleData, newSystemUserRoles);

      } else {

        this.rowUserAuthSystemRoleData = result.systemRoles;
      }
      this.updatedUserAuthSystemRoleGridRenderer();

    }, () => {});
  }

  getExistUserRole(): string[] {

    return this.rowUserAuthSystemRoleData && this.rowUserAuthSystemRoleData.length > 0
      ? this.rowUserAuthSystemRoleData.map(role => role?.companySystemRoleId)
      : [];
  }

  onSelectionUserRoleChanged(event: any) { }
  //#endregion gridUserAuthSystemRoleApi

  //#region gridUserAuthMobileRoleApi

  onGridMobileRoleReady(params: OneGridReadyEvent<any>){

    this.userAuthMobileRoleGridApi = params.api;
  }

  onFilterSearchCompanyMobileRoleChanged() {

    // this.userAuthMobileRoleGridApi?.setRowData(this.searchCompanyMobileRole);

    this.userAuthMobileRoleGridApi?.setQuickFilter(this.searchCompanyMobileRole);
  }

  selectCompanyMobileRole() {

    const modalRef = this.modalService.open(CompanyUserMobileRoleModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.multipleSelected = true;

    modalRef.componentInstance.excludeCompanyMobileRoleIds = this.getExistCompanyMobileRoleIds();

    modalRef.result.then((result) => {

      if (this.rowUserAuthMobileRoleData && this.rowUserAuthMobileRoleData.length > 0) {

        const existPrimaryStatus = this.rowUserAuthMobileRoleData.some(row => row.primaryStatus === 1);

        let newUserAuthMobileRoleData: any[] = lodash.differenceBy((result.mobileRoles ?? []).map(item => ({ ...item, userAuthMobileRoleId: null, primaryStatus: 0 })), this.rowUserAuthMobileRoleData, 'companyMobileRoleId');

        if (newUserAuthMobileRoleData && newUserAuthMobileRoleData.length > 0) {

          this.rowUserAuthMobileRoleData = lodash.concat(this.rowUserAuthMobileRoleData, newUserAuthMobileRoleData);

          if (!existPrimaryStatus) this.rowUserAuthMobileRoleData[0].primaryStatus = 1;

        }
      } else {

        this.rowUserAuthMobileRoleData = (result.mobileRoles ?? []).map(item => ({ ...item, userAuthMobileRoleId: null, primaryStatus: 0 }));

        if (this.rowUserAuthMobileRoleData && this.rowUserAuthMobileRoleData.length > 0) this.rowUserAuthMobileRoleData[0].primaryStatus = 1;
      }
      this.updatedAllGridRenderer();

      setTimeout(() => this.updatedUserAuthMobileRoleGridRenderer());

    }, () => { });
  }

  getExistCompanyMobileRoleIds(): string[] {

    return this.rowUserAuthMobileRoleData && this.rowUserAuthMobileRoleData.length > 0
      ? this.rowUserAuthMobileRoleData.map(mobileRole => mobileRole.companyMobileRoleId)
      : [];
  }

  onSelectionMobileRoleChanged(event: any) {

    const selectedCompanyMobileRole = this.userAuthMobileRoleGridApi.getRowDataSelected();

    if (selectedCompanyMobileRole && selectedCompanyMobileRole.length === 1) {

      const { companyMobileRoleId } = selectedCompanyMobileRole[0];

      this.rowUserAuthMobileRoleData.forEach(row => row.primaryStatus = row.companyMobileRoleId === companyMobileRoleId ? 1 : 0);
    }
  }

  //#endregion gridUserAuthMobileRoleApi

  //#region gridUserAuthSystemRoleAuthorityExtendApi

  private userAuthSystemRoleAuthorityExtendGridApi!: OneGridApi<any>;

  searchCompanySystemRoleAuthorityExtend: string;
  rowUserAuthSystemRoleAuthorityExtendData: any;
  deletedUserAuthSystemRoleAuthorityExtendIds:string[] = [];
  rowUserAuthSystemRoleAuthorityExtendDataSelected: any[];

  onFilterSearchCompanySystemRoleAuthorityExtendChanged() {

    this.userAuthSystemRoleAuthorityExtendGridApi?.setQuickFilter(
      this.searchCompanySystemRoleAuthorityExtend
    );
  }

  selectCompanyUserSystemRoleAuthorityExtend() {

    const modalRef = this.modalService.open(CompanySystemAuthorityModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl'});

    modalRef.componentInstance.multipleSelected = true;
    modalRef.componentInstance.excludeCompanySystemAuthorityIds = this.getSystemRoleAuthorityExtend();
    modalRef.result.then((result) => {

      if(this.rowUserAuthSystemRoleAuthorityExtendData && this.rowUserAuthSystemRoleAuthorityExtendData.length > 0){

        let newExtendFunctionData: any[] = lodash.differenceBy(result.companySystemAuthorities?.map(auth => ({ ...auth, selected: 1, f: this.f })), this.rowUserAuthSystemRoleAuthorityExtendData, 'companySystemAuthorityId') ?? [];

        if (newExtendFunctionData.length > 0) this.rowUserAuthSystemRoleAuthorityExtendData = lodash.concat(this.rowUserAuthSystemRoleAuthorityExtendData, newExtendFunctionData);

      } else {

        this.rowUserAuthSystemRoleAuthorityExtendData = result.companySystemAuthorities?.map(auth => ({ ...auth, selected: 1, f: this.f }));
      }
      this.updatedSystemRoleAuthorityExtendGridRenderer();

    }, () => { });

  }

  getSystemRoleAuthorityExtend(): any {

    return this.rowUserAuthSystemRoleAuthorityExtendData && this.rowUserAuthSystemRoleAuthorityExtendData.length > 0
      ? this.rowUserAuthSystemRoleAuthorityExtendData.map(mobileRoleExtend => mobileRoleExtend.companySystemAuthorityId)
      : [];
  }

  onGridSystemRoleAuthorityExtendReady(params: OneGridReadyEvent<any>) {
    this.userAuthSystemRoleAuthorityExtendGridApi = params.api;
  }
  //#endregion gridUserAuthSystemRoleAuthorityExtendApi

  //#region gridUserAuthMobileRoleAuthorityExtendApi
  private userAuthMobileRoleAuthorityExtendGridApi!: OneGridApi<any >;

  searchCompanyMobileRoleExtend: string;
  rowUserAuthMobileRoleAuthorityExtendData: any;
  deletedUserAuthMobileRoleExtendIds:string[] = [];
  rowUserAuthMobileRoleAuthorityExtendDataSelected: any[];

  onUserAuthMobileRoleExtendGridReady(params: OneGridReadyEvent<any>) {

    this.userAuthMobileRoleAuthorityExtendGridApi = params.api;
  }

  onFilterSearchCompanyMobileRoleExtendChanged() {

    this.userAuthMobileRoleAuthorityExtendGridApi?.setQuickFilter(this.searchCompanyMobileRoleExtend);
  }

  selectCompanyUserMobileRoleExtend() {

    const modalRef = this.modalService.open(CompanySystemAuthorityModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl'});

    modalRef.componentInstance.multipleSelected = true;
    modalRef.componentInstance.excludeCompanySystemAuthorityIds = this.getMobileRoleAuthorityExtend();
    modalRef.result.then((result) => {

      if(this.rowUserAuthMobileRoleAuthorityExtendData && this.rowUserAuthMobileRoleAuthorityExtendData.length > 0){

        let newExtendFunctionData: any[] = lodash.differenceBy(result.companySystemAuthorities?.map(auth => ({ ...auth, selected: 1, f: this.f })), this.rowUserAuthMobileRoleAuthorityExtendData, 'companySystemAuthorityId') ?? [];

        if(newExtendFunctionData.length > 0) this.rowUserAuthMobileRoleAuthorityExtendData = lodash.concat(this.rowUserAuthMobileRoleAuthorityExtendData, newExtendFunctionData);

      } else {

        this.rowUserAuthMobileRoleAuthorityExtendData = result.companySystemAuthorities?.map(auth => ({ ...auth, selected: 1, f: this.f }));
      }
      this.updatedMobileRoleAuthorityExtendGridRenderer();

    }, () => {});
  }

  getMobileRoleAuthorityExtend(): any {

    return this.rowUserAuthMobileRoleAuthorityExtendData && this.rowUserAuthMobileRoleAuthorityExtendData.length > 0
      ? this.rowUserAuthMobileRoleAuthorityExtendData.map(mobileRoleExtend => mobileRoleExtend.companySystemAuthorityId)
      : [];
  }
  //#endregion gridUserAuthMobileRoleAuthorityExtendApi

  //#region Association Function
  navItemIndexChanged(event: any) {

    this.isActiveNavSecurity = event.nextId === 2;
    this.isActiveNavSystemRole = event.nextId === 3;
    this.isActiveNavMobileRole = event.nextId === 4;
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWUAU"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyUser());
  }

  saveAction(event:any): void {

    if (!this.permission.canPerformAction(["SAVUAU"])) return;

    this.onSubmit();
  }

  unlockAction(event:any): void{

    if (!this.permission.canPerformAction(["UNLUAU"])) return;

    if(event.update){

      this.allowedEdit  = true;
      this.notAllowEdit  = false;

    } else {

      this.allowedEdit  = false;
      this.notAllowEdit  = false;

      this.loadDetail(this.mainData.data.userAuthId ?? null, 0);
    }
    // this.updatedAllGridRenderer();
    //
    // this.updatedUserAuthMobileRoleGridRenderer();
  }

  rowDateTimeChanged(row: any) {

    if (row.rowIndex >= 0) {

      if (this.isActiveNavSystemRole && this.rowUserAuthSystemRoleAuthorityExtendData && this.rowUserAuthSystemRoleAuthorityExtendData.length > 0) {

        this.rowUserAuthSystemRoleAuthorityExtendData.forEach(roleExtend => {

          if (roleExtend.companySystemAuthorityId === row.data.companySystemAuthorityId) {

            switch(row.status) {
              case 1: roleExtend.activeAt = row.value; break;
              case 2: roleExtend.expireAt = row.value; break;
              default: break;
            }
          }
        });

        return;
      }
      else if (this.isActiveNavMobileRole && this.rowUserAuthMobileRoleAuthorityExtendData && this.rowUserAuthMobileRoleAuthorityExtendData.length > 0) {

        this.rowUserAuthMobileRoleAuthorityExtendData.forEach(roleExtend => {

          if (roleExtend.companySystemAuthorityId === row.data.companySystemAuthorityId) {

            switch(row.status) {
              case 1: roleExtend.activeAt = row.value; break;
              case 2: roleExtend.expireAt = row.value; break;
              default: break;
            }
          }
        });

        return;
      }
    }
  }

  rowActionDeleted(row: any) {

    const { companySystemRoleId, companySystemAuthorityId, companyMobileRoleId } = row.data ?? {};

    const isRemovedRowActive = row.data.primaryStatus === 1 ? true : false;

    if (this.isActiveNavSystemRole) {

      if (companySystemRoleId) {

        const userAuthSystemRoleId = this.rowUserAuthSystemRoleData[row.rowIndex]?.userAuthSystemRoleId;

        if (userAuthSystemRoleId) this.deletedUserAuthSystemRoleIds.push(userAuthSystemRoleId);

        this.rowUserAuthSystemRoleData.splice(row.rowIndex, 1);
        this.updatedUserAuthSystemRoleGridRenderer();
      }
      else if (companySystemAuthorityId) {

        const userAuthSystemRoleExtendId = this.rowUserAuthSystemRoleAuthorityExtendData[row.rowIndex]?.userAuthSystemRoleExtendId;

        if (userAuthSystemRoleExtendId) this.deletedUserAuthSystemRoleAuthorityExtendIds.push(userAuthSystemRoleExtendId);

        this.rowUserAuthSystemRoleAuthorityExtendData.splice(row.rowIndex, 1);
        this.updatedSystemRoleAuthorityExtendGridRenderer();
      }
    }
    else if (this.isActiveNavMobileRole) {

      if (companyMobileRoleId) {

        const userAuthMobileRoleId = this.rowUserAuthMobileRoleData[row.rowIndex]?.userAuthMobileRoleId ?? null;

        if (userAuthMobileRoleId) this.deletedUserAuthMobileRoleIds.push(userAuthMobileRoleId);

        this.rowUserAuthMobileRoleData.splice(row.rowIndex, 1);

        if (this.rowUserAuthMobileRoleData.length === 1 || isRemovedRowActive) {

          if (this.rowUserAuthMobileRoleData.length > 0) this.rowUserAuthMobileRoleData[0].primaryStatus = 1;
        }

        this.updatedUserAuthMobileRoleGridRenderer();
      }
      else if (companySystemAuthorityId) {

        const userAuthMobileRoleExtendId = this.rowUserAuthMobileRoleAuthorityExtendData[row.rowIndex]?.userAuthMobileRoleExtendId;

        if (userAuthMobileRoleExtendId) this.deletedUserAuthMobileRoleExtendIds.push(userAuthMobileRoleExtendId);

        this.rowUserAuthMobileRoleAuthorityExtendData.splice(row.rowIndex, 1);

        this.updatedMobileRoleAuthorityExtendGridRenderer();
      }
    }
  }

  updatedUserAuthSystemRoleGridRenderer() {

    this.userAuthSystemRoleGridApi.setRowData(this.rowUserAuthSystemRoleData);

  }

  updatedUserAuthMobileRoleGridRenderer() {

    this.userAuthMobileRoleGridApi.setRowData(this.rowUserAuthMobileRoleData);

  }

  updatedMobileRoleAuthorityExtendGridRenderer() {

    this.userAuthMobileRoleAuthorityExtendGridApi.setRowData(this.rowUserAuthMobileRoleAuthorityExtendData);

  }

  updatedSystemRoleAuthorityExtendGridRenderer() {

    this.userAuthSystemRoleAuthorityExtendGridApi.setRowData(this.rowUserAuthSystemRoleAuthorityExtendData);

  }

  updatedAllGridRenderer(){

    this.updatedUserAuthSystemRoleGridRenderer();
    this.updatedUserAuthMobileRoleGridRenderer();
    this.updatedMobileRoleAuthorityExtendGridRenderer();
    this.updatedSystemRoleAuthorityExtendGridRenderer();
  }

  handleProfileImageChanged(event: any) {

  }

  params() {

    return  {

      profileImageId: this.profileImage.fileManagerId ?? null,
      branchId: this.companyBranch.branchId ?? null,
      companyUserPositionId: this.companyUserPosition.companyUserPositionId ?? null,
      companyUserDepartmentId: this.companyUserDepartment.companyUserDepartmentId ?? null,

      userAuthId: this.userAuthId,
      firstName: this.firstName,
      lastName: this.lastName,
      middleName: this.middleName,
      fullName: this.fullName,
      gender: this.gender ?? null,
      username: this.username,
      staffId: this.staffId,
      password: this.password,
      authPassword: this.authPassword,
      contactPhone: this.contactPhone,

      forceChangePassword: this.forceChangePassword ? 1 : 0,
      allowChangePassword: this.allowChangePassword ? 1 : 0,
      passwordNeverExpire: this.passwordNeverExpire ? 1 : 0,
      passwordExpireInSecond: !this.passwordNeverExpire ? this.passwordExpireInSecond * 86400 : null,

      operationBranchId:this.operationBranch.branchId ?? null,
      operationActiveAt: dateTimeConversion(this.operationActiveAt, "00"),
      operationExpireAt: this.operationExpireAt? dateTimeConversion(this.operationExpireAt, "59"):null,

      enableStatus: this.enableStatus ? 1 : 0,
      activeAt: dateTimeConversion(this.activeAt, "00"),
      expireAt: this.expireAt? dateTimeConversion(this.expireAt, "59") : null,

      userAuthSystemRoles:this.getCompanySystemRoles(),
      userAuthMobileRoles: this.getCompanyMobileRoles(),

      userAuthSystemRoleAuthorityExtends: this.getUserAuthSystemRoleAuthorityExtends(),
      userAuthMobileRoleAuthorityExtends: this.getUserAuthMobileRoleAuthorityExtends(),

      deletedUserAuthSystemRoleIds: this.deletedUserAuthSystemRoleIds ?? [],
      deletedUserAuthMobileRoleIds: this.deletedUserAuthMobileRoleIds ?? [],

      deletedUserAuthSystemRoleExtendIds: this.deletedUserAuthSystemRoleAuthorityExtendIds ??[],
      deletedUserAuthMobileRoleExtendIds:this.deletedUserAuthMobileRoleExtendIds ?? []
    };
  }

  onSubmit(): void  {

    this.submitted = true;

    this.updatedSystemRoleAuthorityExtendGridRenderer();
    this.updatedMobileRoleAuthorityExtendGridRenderer();

    if(!this.f.form.valid) {

      this.toastr.error('Field(s) required!', 'Validation!');
      return;
    }

    if(!this.saveSubmitted){

      this.spinner.show();
      this.saveSubmitted = true;

      this.companyUserService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if(res.success ?? false){
            this.toastr.success(res.message, 'Operation');

            this.allowedEdit  = false;
            this.notAllowEdit  = false;
            this.saved = true;

            this.loadDetail(res.payload.userAuthId ?? null, this.operationStatus);
          }
          else{

            this.spinner.hide();
            this.toastr.error(res.message, 'Operation');
          }
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.saveSubmitted = false;
          this.spinner.hide();
        }
      });
    }
  }

  onProfileImageChanged(file: File) {

    this.photoEditorService.open(file, this.photoEditorConfig).subscribe(data => {

      if (file && data?.file) {

        this.uploadFile(data.file);
      }
    });
  }

  uploadFile(file: File): void {

    if (file) {

      let form = new FormData();
      form.append('file', file, file.name);

      this.spinner.show();

      this.fileService.uploadSingle(form).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            const data = res.payload;
            this.profileImage = data;

            this.spinner.hide();
          }
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.spinner.hide();
        }
      });
    }
  }

  loadDetail(userAuthId, status: number = 0){

    if(userAuthId){

      this.spinner.show();
      this.companyUserService.loadDetail({userAuthId}).subscribe({

        next: (res: any) => {

          if(res.success ?? false){

            this.companyUserData = res.payload;
            this.passData(this.companyUserData);

            if(status == 1 && this.accountNumber){

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-COMPANY-USER', this.tabMenuService.companyUser(this.userAuthId, this.accountNumber, this.companyUserData));
            }
            this.spinner.hide();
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

  passData(res: CompanyUser) {

    const isMale = res.gender.toLowerCase() === 'm' || res.gender.toLowerCase() === 'male';

    this.userAuthId = res?.userAuthId ?? null;
    this.companyUserPosition = res.companyUserPosition ?? {};
    this.companyUserDepartment = res.companyUserDepartment ?? {};
    this.accountNumber = res.accountNumber ?? null;
    this.firstName = res.firstName ?? null;
    this.lastName = res.lastName ?? null;
    this.fullName = res.fullName ?? null;
    this.gender = res.gender ?? null;
    this.contactPhone = res.contactPhone ?? null;
    this.username = res.username ?? null;
    this.staffId = res.staffId ?? null;
    this.profileImage = res.profileImage ?? { fileUrl: isMale ? '/assets/images/users/user-male-icon.png' : '/assets/images/users/user-female-icon.png' };

    // Generate a random password with a length of 64 characters
    const resPassword = this.userAuthId ? '$2y$10$/' + Math.random().toString(36).substring(0, 20) + 'CoxQOilp' + Math.random().toString(36).substring(0, 20) + 'Orum5DG2ToEaBTSYHa123' : null;
    this.password = resPassword;
    this.authPassword = resPassword;
    this.companyBranch = res.branch ?? {};

    this.operationBranch = res.operationBranch ?? {};
    this.operationActiveAt = res.operationActiveAt ?? null;
    this.operationExpireAt = res.operationExpireAt ?? null;

    this.forceChangePassword = res.forceChangePassword;
    this.passwordNeverExpire = res.passwordNeverExpire && res.passwordNeverExpire === 1 ? true : false;
    this.allowChangePassword = res.allowChangePassword;
    this.passwordExpireInSecond = res.passwordExpireInSecond ? res.passwordExpireInSecond / 86400 : null;

    this.rowUserAuthSystemRoleData = res.userAuthSystemRoles?.map(item => ({
      ...item,
    })) ?? [];

    this.rowUserAuthMobileRoleData = res.userAuthMobileRoles?.map(item => ({
      ...item,
      primaryStatus: item.primaryStatus ?? 0
    })) ?? [];

    this.rowUserAuthMobileRoleAuthorityExtendData = (res.userAuthMobileRoleAuthorityExtends ?? []).map(role => ({
      ...role,
    })) ?? [];

    this.rowUserAuthSystemRoleAuthorityExtendData = (res.userAuthSystemRoleAuthorityExtends ?? []).map(role => ({
      ...role,
    })) ?? [];

    this.activeAt = res.activeAt ?? null;
    this.expireAt = res.expireAt ?? null;
    this.enableStatus = res.enableStatus ?? 0;

    this.createdAt = res.createdAt;
    this.updatedAt = res.updatedAt;
    this.createdBy = res.createdBy;
    this.updatedBy = res.updatedBy;

    // setTimeout(() => this.updatedAllGridRenderer());
    this.saved = false;
  }

  //#region companyBranchTypeaheadSearching
  resetBranchSelection() {

    this.branchId = null;
    this.companyBranch = {};
    this.selectItemCompanyBranchChanged(null);
  }

  typeAheadSetCompanyBranch: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companyBranchTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === ''){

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
    this.branchId = selectedCompanyBranch && selectedCompanyBranch.companyBranchId ? selectedCompanyBranch.companyBranchId : undefined;
  }

  focusoutCompanyBranch() {this.refillCompanyBranch(); }

  refillCompanyBranch() {

    let companyBranch = this.companyBranch ??{};
    this.companyBranch = {};
    setTimeout(() => { this.companyBranch = companyBranch;});
  }

  buttonSelectCompanyBranchClicked() {

    const modalRef = this.modalService.open(CompanyBranchModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedCompanyBranch = result?.branch;

      if (selectedCompanyBranch && selectedCompanyBranch.branchId) {

        this.setCompanyBranch(selectedCompanyBranch);
        this.branchId = selectedCompanyBranch.branchId;
      }
    }, () => {});
  }

  setCompanyBranch(companyBranch: CompanyBranch) {

    companyBranch && this.companyBranch.branchId!= companyBranch.branchId ? this.companyBranch = companyBranch?? {} : this.refillCompanyBranch();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion companyBranchTypeaheadSearching

  //#region companyUserDepartmentTypeaheadSearching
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

      return term.trim().length > 0 ? this.companyUserDepartmentService.loadModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.companyUserDepartmentTypeaheadSearching = false),
  );

  selectItemCompanyUserDepartmentChanged(result:any) {

    const selectedCompanyUserDepartment = result?.item;
    this.setCompanyUserDepartment(selectedCompanyUserDepartment ?? {});
    this.companyUserDepartmentId = selectedCompanyUserDepartment && selectedCompanyUserDepartment.companyUserDepartmentId
      ? selectedCompanyUserDepartment.companyUserDepartmentId
      : undefined;
  }

  focusoutCompanyUserDepartment() { this.refillCompanyUserDepartment(); }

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
  resetUserPositionSelection() {

    this.companyUserPosition = {};
    this.companyUserPositionId = null;
    this.selectItemCompanyUserPositionChanged(null);
  }

  typeAheadSetCompanyUserPosition: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companyUserPositionTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.companyUserPositionTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.userPositionService.loadModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.companyUserPositionTypeaheadSearching = false),
  );

  selectItemCompanyUserPositionChanged(result:any) {

    const selectedCompanyUserPosition = result?.item;
    this.setCompanyUserPosition(selectedCompanyUserPosition ?? {});
    this.companyUserPositionId = selectedCompanyUserPosition && selectedCompanyUserPosition.companyUserPositionId ? selectedCompanyUserPosition.companyUserPositionId : undefined;
  }

  focusoutCompanyUserPosition() { this.refillCompanyUserPosition(); }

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
      ? this.companyUserPosition = companyUserPosition ?? {}
      : this.refillCompanyUserPosition();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion companyUserPositionTypeaheadSearching

  //#region operationBranchTypeaheadSearching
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
    setTimeout(() => { this.operationBranch = operationBranch;});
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

  getCompanySystemRoles() {

    var userAuthSystemRoles = [];

    if(this.rowUserAuthSystemRoleData && this.rowUserAuthSystemRoleData.length > 0){

      this.rowUserAuthSystemRoleData.forEach(role => {

        userAuthSystemRoles.push({
          userAuthSystemRoleId: role.userAuthSystemRoleId,
          companySystemRoleId: role.companySystemRoleId
        });
      });
    }

    return userAuthSystemRoles;
  }

  getCompanyMobileRoles() {

    let userAuthMobileRoles = [];

    if(this.rowUserAuthMobileRoleData && this.rowUserAuthMobileRoleData.length > 0) {

      this.rowUserAuthMobileRoleData.forEach(role => {
        userAuthMobileRoles.push({
          userAuthMobileRoleId: role.userAuthMobileRoleId,
          companyMobileRoleId: role.companyMobileRoleId,
          primaryStatus: role.primaryStatus
        });
      });
    }

    return userAuthMobileRoles ?? [];
  }

  getUserAuthSystemRoleAuthorityExtends() {

    let userAuthSystemRoleAuthorityExtends = [];

    if(this.rowUserAuthSystemRoleAuthorityExtendData && this.rowUserAuthSystemRoleAuthorityExtendData.length > 0){

      this.rowUserAuthSystemRoleAuthorityExtendData.forEach(role => {

        userAuthSystemRoleAuthorityExtends.push({
          userAuthSystemRoleExtendId: role.userAuthSystemRoleExtendId,
          companySystemAuthorityId: role.companySystemAuthorityId,
          activeAt: this.datePipe.transform(role.activeAt, "yyyy-MM-dd HH:mm:ss"),
          expireAt: this.datePipe.transform(role.expireAt, "yyyy-MM-dd HH:mm:ss"),
        });
      });
    }

    return userAuthSystemRoleAuthorityExtends ?? [];
  }

  getUserAuthMobileRoleAuthorityExtends() {

    let userAuthMobileRoleAuthorityExtends = [];

    if(this.rowUserAuthMobileRoleAuthorityExtendData && this.rowUserAuthMobileRoleAuthorityExtendData.length > 0){

      this.rowUserAuthMobileRoleAuthorityExtendData.forEach(role => {

        userAuthMobileRoleAuthorityExtends.push({
          userAuthMobileRoleExtendId: role.userAuthMobileRoleExtendId,
          companySystemAuthorityId: role.companySystemAuthorityId,
          activeAt: this.datePipe.transform(role.activeAt, "yyyy-MM-dd HH:mm:ss"),
          expireAt: this.datePipe.transform(role.expireAt, "yyyy-MM-dd HH:mm:ss"),
        });
      });
    }

    return userAuthMobileRoleAuthorityExtends ?? [];
  }
}
