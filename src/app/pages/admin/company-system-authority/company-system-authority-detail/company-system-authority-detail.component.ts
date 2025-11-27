import {Component, HostListener, ViewChild} from '@angular/core';
import {FormGroupDirective} from '@angular/forms';
import {CompanySystemAuthorityService} from '../company-system-authority.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {DatePipe} from '@angular/common';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {
  CompanySystemAuthority,
  CompanySystemAuthorityPlatform
} from 'src/app/data/models/compny-system-authority.model';
import {UserAuthSelection} from 'src/app/data/models/user-auth.model';
import {
  CompanySystemAuthorityPlatformModalComponent
} from '../company-system-authority-platform-modal/company-system-authority-platform-modal.component';
import {APP_DATETIME_FORMAT, PlatformSelectionOption} from 'src/app/data/models/constants/title-status-option.const';
import lodash from 'lodash';
import {TitleLanguageModalComponent} from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {MAX_CODE_LENGTH, MAX_TITLE_LENGTH} from 'src/app/data/models/constants/app-default-value.const';
import {PermissionService} from 'src/app/data/services/permission.service';
import {OneColumnDef, OneGridApi, OneGridReadyEvent} from "../../../../one-grid";

@Component({
  selector: 'app-company-system-authority-detail',
  templateUrl: './company-system-authority-detail.component.html',
  styleUrl: './company-system-authority-detail.component.scss'
})
export class CompanySystemAuthorityDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  @ViewChild('f') formSelect!: FormGroupDirective;

  private authorityPlatformGridApi!: OneGridApi<any>;

  height: string = ((window.innerHeight - 406 - 48) / 3) + 'px';
  operationStatus?: number;
  mainData?: any;
  companySystemAuthorityData?: CompanySystemAuthority;

  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  isActiveNavRoleFunction: boolean;
  filteredPlatformSelectionOption: any[];

  companySystemAuthorityId?: string;
  systemAuthorityCode?: string;
  authorityTitle?: string;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  excludePlatformCodes?: string[];
  authorityPlatformCode?: string = null;
  submittedPlatformCode: boolean = false;

  deletedCompanySystemAuthorityPlatformIds?: string[] = [];

  public context: any;

  public rowAuthorityPlatformDataSelected!: CompanySystemAuthorityPlatform[];
  public rowAuthorityPlatformData!: CompanySystemAuthorityPlatform[];
  public rowAuthorityPlatform: 'single' | 'multiple' = 'single';

  public defaultColumnDef: OneColumnDef<any> = {
    sortable: false,
    editable: false,
    minWidth: 60,
    maxWidth: 220,
    alignContent: 'left',
    checkboxSelection: false,
    headerCheckboxSelection: false,
    suppressHeaderMenuButton: true,
  };

  public columnAuthorityPlatformDefs: OneColumnDef<any>[] = [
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
      maxWidth: 76,
      minWidth: 76,
      cellRendererParams: { gotoDetailButtonStatus: 1 , deleteButtonStatus: 1 },
    },
    {
      field: 'authorityPlatformCode',
      headerName: 'Code',
      minWidth: 100,
      maxWidth: 100
    },
    {
      field: 'title',
      headerName: 'Title',
      minWidth: 150,
      maxWidth: 150
    },
    {
      field: 'activeAt',
      headerName: 'Active Date',
      maxWidth: 170,
      minWidth: 170,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.activeAt ? this.datePipe.transform(params.data.activeAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'expireAt',
      headerName: 'Expired Date',
      maxWidth: 170,
      minWidth: 170,
      alignContent: 'center',
      valueGetter: (params) => { return params?.data?.expireAt ? this.datePipe.transform(params.data.expireAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'enableStatus',
      headerName: 'Enable',
      maxWidth: 80,
      minWidth: 80,
    },
  ];

  constructor(
    private companySystemAuthorityService: CompanySystemAuthorityService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private tabMenuService: TabMenuService,
    private permission: PermissionService
  ) {

    this.mainData = this;
    this.context = { componentParent: this };
  }

  ngOnInit(): void {

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.companySystemAuthorityId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.companySystemAuthorityId ?? null);
      }
    }
    else {

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) { this.gridFixedSize() }

  gridFixedSize() {

    let grid_height = ((window.innerHeight - 406 - 48) / 3);
    if (grid_height <= 350) { grid_height = 200; }
    this.height = grid_height + 'px';
  }

  // #region Authority Platform
  onAuthorityPlatformGridReady(params: OneGridReadyEvent<any>) {

    this.authorityPlatformGridApi = params.api;
  }

  onAuthorityPlatformSelectionChanged(event: any) {

    this.rowAuthorityPlatformDataSelected = this.authorityPlatformGridApi.getRowDataSelected();
  }

  addNewAuthorityPlatform() {

    this.submittedPlatformCode = true;

    if (this.filteredPlatformSelectionOption.length > 1 && this.filteredPlatformSelectionOption[0].value !== this.authorityPlatformCode && !this.authorityPlatformCode?.match(null)) {

      this.selectCompanySystemAuthorityPlatform({ authorityPlatformCode: this.authorityPlatformCode });

    } else if (this.filteredPlatformSelectionOption.length === 1) {

      this.submittedPlatformCode = false;
      this.toastr.error('Platform is empty!', 'Validation!');
    } else {

      this.authorityPlatformCode = null;
      this.toastr.error('Please select a platfrom!', 'Validation!');
    }
  }

  onPlatformCodeSelectionChanged(value: any) {

    this.authorityPlatformCode = value;
  }

  selectCompanySystemAuthorityPlatform(companySystemAuthorityPlatform: CompanySystemAuthorityPlatform) {

    const modalRef = this.modalService.open(CompanySystemAuthorityPlatformModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    if (companySystemAuthorityPlatform && companySystemAuthorityPlatform?.authorityPlatformCode) {

      modalRef.componentInstance.allowedEdit = this.allowedEdit;
      modalRef.componentInstance.notAllowEdit = this.notAllowEdit;
      modalRef.componentInstance.mainData = companySystemAuthorityPlatform;
      modalRef.result.then((result) => {

        if (result?.companySystemAuthorityPlatform && result?.companySystemAuthorityPlatform?.authorityPlatformCode) {

          const res = [result.companySystemAuthorityPlatform].map(item => ({
            ...item,
            activeAt: this.datePipe.transform(item.activeAt, APP_DATETIME_FORMAT),
            expireAt: this.datePipe.transform(item.expireAt, APP_DATETIME_FORMAT)
          }));

          if (this.rowAuthorityPlatformData && this.rowAuthorityPlatformData.length === 1) {

            this.rowAuthorityPlatformData[0]?.authorityPlatformCode === result?.companySystemAuthorityPlatform?.authorityPlatformCode
              ? this.rowAuthorityPlatformData = [res[0]]
              : this.rowAuthorityPlatformData = lodash.concat(this.rowAuthorityPlatformData, res[0]);

          } else if (this.rowAuthorityPlatformData && this.rowAuthorityPlatformData.length > 0) {

            let newAuthorityPlatforms: any = lodash.differenceBy([res[0]], this.rowAuthorityPlatformData, 'authorityPlatformCode');

            if (newAuthorityPlatforms && newAuthorityPlatforms.length > 0) {

              this.rowAuthorityPlatformData = lodash.concat(this.rowAuthorityPlatformData, newAuthorityPlatforms);

            } else {

              let updatedAuthorityPlatformData = this.rowAuthorityPlatformData.map(platform => {

                return result && result?.companySystemAuthorityPlatform?.authorityPlatformCode === platform?.authorityPlatformCode

                  ? result?.companySystemAuthorityPlatform
                  : platform;
              });

              this.rowAuthorityPlatformData = updatedAuthorityPlatformData.map(item => ({
                ...item,
                activeAt: this.datePipe.transform(item.activeAt, APP_DATETIME_FORMAT),
                expireAt: this.datePipe.transform(item.expireAt, APP_DATETIME_FORMAT)
              }));;
            }

          } else {

            this.rowAuthorityPlatformData = [res[0]];
          }
          this.submittedPlatformCode = false;

          this.authorityPlatformCodeChanged(this.rowAuthorityPlatformData);

        }
      });
    }
  }

  authorityPlatformCodeChanged(rowData: CompanySystemAuthorityPlatform[]): void {

    this.excludePlatformCodes = [];

    this.excludePlatformCodes = rowData.map(platform => platform?.authorityPlatformCode);

    this.filteredPlatformSelectionOption = PlatformSelectionOption.filter(item => !this.excludePlatformCodes.includes(item.value));

    this.authorityPlatformCode = null;
  }

  addTitleLanguageAction() {

    if (!this.companySystemAuthorityId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.companySystemAuthorityId;

    modalRef.componentInstance.moduleEndpoint = 'company-system-authority/company-system-authority-title';
  }

  navItemIndexChanged(event: any) {

    switch (event.nextId) {

      case 2:
        if (!this.isActiveNavRoleFunction && this.companySystemAuthorityId) {
          this.isActiveNavRoleFunction = true;
        }
        break
      default: break;
    }
  }

  rowActionDeleted(row: any) {

    console.log("asdsad")

    if (row.rowIndex >= 0) {

      this.submittedPlatformCode = false;

      if (row.data && row.data.companySystemAuthorityPlatformId) {

        this.deletedCompanySystemAuthorityPlatformIds = lodash.concat(this.deletedCompanySystemAuthorityPlatformIds, row.data.companySystemAuthorityPlatformId);
      }
      this.rowAuthorityPlatformData.splice(row.rowIndex, 1);

      const rowAuthorityPlatformData = lodash.cloneDeep(this.rowAuthorityPlatformData)

      this.authorityPlatformGridApi.setRowData(rowAuthorityPlatformData);

      this.authorityPlatformCodeChanged(this.rowAuthorityPlatformData);
    }
  }

  newAction(event: any) { }

  rowActionSelected(row: any) {

    this.selectCompanySystemAuthorityPlatform(row.data);
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVCSA"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLCSA"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;
    } else {

      this.authorityPlatformCode = null;
      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.companySystemAuthorityData);
    }

  }

  params() {

    return {

      companySystemAuthorityId: this.companySystemAuthorityId,
      authorityTitle: this.authorityTitle,
      activeAt: this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      expireAt: this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      enableStatus: this.enableStatus ? 1 : 0,
      companySystemAuthorityPlatforms: this.rowAuthorityPlatformData.map(platform => ({
        ...platform,
        activeAt: this.datePipe.transform(platform.activeAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
        expireAt: this.datePipe.transform(platform.expireAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      })),
      deletedCompanySystemAuthorityPlatformIds: this.deletedCompanySystemAuthorityPlatformIds ?? null
    };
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

      this.companySystemAuthorityService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;
            this.loadDetail(res.payload.companySystemAuthorityId ?? null, this.operationStatus);

          } else {

            this.spinner.hide();
            this.toastr.error(res.error.message, 'Operation');
          }
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.saveSubmitted = false;
          this.spinner.hide();
        },
        complete: () => {

          this.spinner.hide();
        }
      });
    }
  }

  loadDetail(companySystemAuthorityId: any, status: number = 0) {

    if (companySystemAuthorityId) {

      this.spinner.show();

      this.companySystemAuthorityService.loadDetail({ companySystemAuthorityId: companySystemAuthorityId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.companySystemAuthorityData = res.payload ?? {};
            this.passData(this.companySystemAuthorityData);

            if (status == 1 && this.systemAuthorityCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-SYSTEM-AUTHORITY', this.tabMenuService.company(this.companySystemAuthorityId, this.systemAuthorityCode, this.companySystemAuthorityData));
            }
          }

          this.spinner.hide();

        },
        error: (err: ResponseError) => {

          this.spinner.hide();
        }
      });
    }
  }

  passData(res: CompanySystemAuthority) {

    this.companySystemAuthorityId = res.companySystemAuthorityId ?? null;
    this.systemAuthorityCode = res.systemAuthorityCode ?? null;
    this.authorityTitle = res.authorityTitle ?? null;

    this.enableStatus = res.enableStatus === 1 ? true : false;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.rowAuthorityPlatformData = [];
    this.rowAuthorityPlatformData = res.companySystemAuthorityPlatforms ?? [];

    this.excludePlatformCodes = res.companySystemAuthorityPlatforms.map(element => element.authorityPlatformCode);
    this.filteredPlatformSelectionOption = PlatformSelectionOption.filter(item => !this.excludePlatformCodes.includes(item.value));
    this.saved = false;
  }
}
