import {Component, HostListener, ViewChild} from '@angular/core';
import {FormGroupDirective} from '@angular/forms';
import {CompanyUserSystemRoleService} from '../company-user-system-role.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {ToastrService} from 'ngx-toastr';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {
  CompanySystemModuleModalComponent
} from '../../company-system-module/company-system-module-modal/company-system-module-modal.component';
import {NgxSpinnerService} from 'ngx-spinner';
import {DatePipe} from '@angular/common';
import _ from 'lodash';
import {TitleLanguageModalComponent} from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import {dateTimeConversion} from 'src/app/core/helpers/app-helpers';
import {MAX_CODE_LENGTH, MAX_TITLE_LENGTH} from 'src/app/data/models/constants/app-default-value.const';
import {PermissionService} from 'src/app/data/services/permission.service';
import {OneColumnDef, OneGridApi, OneGridGetRowIdParams, OneGridReadyEvent, ValidationRules} from 'src/app/one-grid';
import {APP_DATETIME_FORMAT} from 'src/app/data/models/constants/title-status-option.const';

@Component({
  selector: 'app-company-user-system-role-detail',
  templateUrl: './company-user-system-role-detail.component.html',
  styleUrls: ['./company-user-system-role-detail.component.scss']
})
export class CompanyUserSystemRoleDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  private moduleGridApi!: OneGridApi;
  private functionGridApi!: OneGridApi;
  protected search: string;
  protected height: string = (window.innerHeight - 445) + 'px';
  protected operationStatus?: number;
  protected mainData?: any;
  protected companySystemRoleData?: any;
  protected maxCodeLength = MAX_CODE_LENGTH;
  protected maxTitleLength = MAX_TITLE_LENGTH;
  protected submitted: boolean = false;
  protected saveSubmitted: boolean = false;
  protected saved: boolean = false;
  protected allowedEdit: boolean = false;
  protected notAllowedEdit: boolean = false;
  protected navDataActive: boolean = true;
  protected navFunctionActive: boolean = false;
  protected companySystemRoleId?: string;
  protected companySystemRoleCode?: string;
  protected roleTitle?: string;
  protected activeAt?: any;
  protected expireAt?: any;
  protected enableStatus?: boolean;
  protected deletedCompanySystemRoleAuthorityIds: Set<string> = new Set<string>();
  protected context: any;
  protected rowModuleData: any[];
  protected rowFunctionData: any[];

  protected defaultColumnDef: OneColumnDef = {
    minWidth: 100,
    maxWidth: 100,
    filterable: true,
    sortable: false,
    editable: false,
    updatable: true,
    disable: true,
    suppressHeaderMenuButton: true,
  };

  protected moduleColumnDefs: OneColumnDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params) => { return (params.rowIndex + 1); },
      sortable: false,
      minWidth: 40,
      maxWidth: 40,
      alignContent: 'right',
    },
    {
      field: 'systemModuleCode',
      headerName: 'Code',
      minWidth: 80,
      maxWidth: 80,
    },
    {
      field: 'moduleTitle',
      headerName: 'Module',
      minWidth: 210,
      maxWidth: 210,
    },
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 70,
      maxWidth: 70,
      cellRendererParams: { deleteButtonStatus: 1, gotoListButtonStatus: 1 },
    },
  ];

  protected functionColumnDefs: OneColumnDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params) => { return (params.rowIndex + 1); },
      minWidth: 40,
      maxWidth: 40,
      alignContent: 'right',
    },
    {
      field: 'action',
      headerName: '',
      minWidth: 38,
      maxWidth: 38,
      headerCheckboxSelection: true,
      checkboxSelection: true,
    },
    {
      field: 'systemAuthorityCode',
      headerName: 'Code',
      sortable: false,
      minWidth: 100,
      maxWidth: 100,
    },
    {
      field: 'authorityTitle',
      headerName: 'Title',
      minWidth: 220,
      maxWidth: 220,
    },
    {
      field: 'activeAt',
      headerName: 'Active Date',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      validationRules: ValidationRules['datetime'],
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT, validateSelectedRowOnly: true }, // Mark validator to validate only row selected
      valueGetter: (params) => { return params?.data?.activeAt ? this.datePipe.transform(params.data.activeAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'expireAt',
      headerName: 'Expire Date',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT, validateSelectedRowOnly: true },
      valueGetter: (params) => { return params?.data?.expireAt ? this.datePipe.transform(params.data.expireAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    }
  ];

  constructor(
    private companyUserSystemRoleService: CompanyUserSystemRoleService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService,
  ) {
    this.mainData = this;
    this.context = { componentParent: this };
  }

  ngOnInit(): void {

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.companySystemRoleId ?? null) {

        this.operationStatus = 2;
        this.loadDetail(this.mainData.data.companySystemRoleId ?? null);
      }

    } else {

      this.operationStatus = 1;
      this.allowedEdit = true;
      this.notAllowedEdit = true;
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) { this.gridFixedSize() }

  gridFixedSize() {

    let grid_height = window.innerHeight - 445;

    if (grid_height <= 350) { grid_height = 350; }

    this.height = grid_height + 'px';
  }

  onModuleGridReady(params: OneGridReadyEvent) {

    this.moduleGridApi = params.api;
  }

  onFunctionGridReady(params: OneGridReadyEvent) {

    this.functionGridApi = params.api;
  }

  onSearchValueChanged() {

    this.moduleGridApi.setQuickFilter(this.search);
  }

  openSystemModuleModal() {

    const modalRef = this.modalService.open(CompanySystemModuleModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.multipleSelected = true;
    modalRef.componentInstance.excludeCompanySystemModuleIds = this.getExistModule();
    modalRef.result.then((result) => {

      this.rowFunctionData = [];

      if (this.rowModuleData && this.rowModuleData.length > 0) {

        let newSystemModules: any[] = _.differenceBy([...(result.companySystemModules ?? [])], [...this.rowModuleData], 'companySystemModuleId');

        if (newSystemModules && newSystemModules.length > 0) {

          const newModules = newSystemModules.map(module => ({
            ...module,
            companySystemRoleAuthorities: (module.companySystemAuthorities || []).map(func => ({
              ...func,
              companySystemRoleAuthorityId: null,
              activeAt: dateTimeConversion(Date.now().toString(), "00"),
              expireAt: null,
              selected: 0
            })),
          }));

          this.rowModuleData = [...newModules, ...this.rowModuleData];

          this.rowFunctionData = this.rowModuleData[0].companySystemRoleAuthorities ?? [];

          setTimeout(() => this.moduleGridApi.setSelectedById(this.rowModuleData[0].companySystemModuleId));
          return;
        }

      } else {

        if (result.companySystemModules && result.companySystemModules.length > 0) {

          const newCompanySystemModules = result.companySystemModules.map(module => ({
            ...module,
            companySystemRoleAuthorities: module.companySystemAuthorities?.map(func => ({
              ...func,
              companySystemRoleAuthorityId: null,
              activeAt: dateTimeConversion(Date.now().toString(), "00"),
              expireAt: null
            })),
          }));

          this.rowModuleData = newCompanySystemModules;

          this.rowFunctionData = this.rowModuleData[0].companySystemRoleAuthorities ?? [];

          setTimeout(() => this.moduleGridApi.setSelectedById(this.rowModuleData[0].companySystemModuleId));
          return;
        }
      }
    });
  }

  onModuleSelectionChanged(event: any) {

    if (event && event.data) {

      const moduleIndex = this.rowModuleData.findIndex(module => module.companySystemModuleId === event.data.companySystemModuleId)

      this.moduleGridApi.forEachNode(node => node.setSelected(node.data.companySystemModuleId === event.data.companySystemModuleId));

      this.rowFunctionData = _.clone(this.rowModuleData[moduleIndex].companySystemRoleAuthorities) ?? [];

      setTimeout(() => {

        const selectedIds = this.rowFunctionData.filter(func => func.selected).map(func => func.companySystemAuthorityId);

        this.functionGridApi.setSelectedByIds(selectedIds);
      });
    }
  }

  onFunctionSelectionChanged(event: any) {

    const selectedModules = this.moduleGridApi.getRowDataSelected();

    if (event && event.node === null) {

      if (event.allNodesSelected || event.allNodesNotSelected) {

        const moduleIndex = this.rowModuleData.findIndex(module => module.companySystemModuleId === selectedModules[0].companySystemModuleId);

        this.rowModuleData[moduleIndex].companySystemRoleAuthorities.forEach(func => func.selected = event.selected ? 1 : 0);

        if (event.selected) {

          this.rowModuleData[moduleIndex].companySystemRoleAuthorities.forEach(func => {

            if (this.deletedCompanySystemRoleAuthorityIds.has(func.companySystemRoleAuthorityId)) {

              this.deletedCompanySystemRoleAuthorityIds.delete(func.companySystemRoleAuthorityId);
            }
          });

        } else {

          this.rowModuleData[moduleIndex].companySystemRoleAuthorities.forEach(func => {

            if (func.companySystemRoleAuthorityId) {

              this.deletedCompanySystemRoleAuthorityIds.add(func.companySystemRoleAuthorityId);
            }
          });
        }
      }
      return;
    }

    if (selectedModules && selectedModules.length === 1) {

      const moduleIndex = this.rowModuleData.findIndex(module => module.companySystemModuleId === selectedModules[0].companySystemModuleId);

      const funcIndex = this.rowModuleData[moduleIndex]?.companySystemRoleAuthorities?.findIndex(func => func.companySystemAuthorityId === event.data.companySystemAuthorityId);

      if (funcIndex !== -1) {

        this.rowModuleData[moduleIndex].companySystemRoleAuthorities[funcIndex].selected = event.selected ? 1 : 0;

        const deletedId = this.rowModuleData[moduleIndex].companySystemRoleAuthorities[funcIndex]?.companySystemRoleAuthorityId ?? null;

        if (deletedId && !event.selected) {

          this.deletedCompanySystemRoleAuthorityIds.add(deletedId);

        } else {

          if (this.deletedCompanySystemRoleAuthorityIds.has(deletedId)) {

            this.deletedCompanySystemRoleAuthorityIds.delete(deletedId);
          }
        }
      }
    }
  }

  addTitleLanguageAction() {

    if (!this.companySystemRoleId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.companySystemRoleId;

    modalRef.componentInstance.moduleEndpoint = 'company-system-role/company-system-role-title';
  }

  navItemIndexChanged(event: any) {

    this.navDataActive = event.nextId === 1;

    this.navFunctionActive = event.nextId === 2;
  }

  rowActionDeleted(event: any) {

    if (event && event.data) {

      this.rowModuleData[event.rowIndex]?.companySystemRoleAuthorities?.forEach(func => {

        if (func.companySystemRoleAuthorityId) {

          this.deletedCompanySystemRoleAuthorityIds.add(func.companySystemRoleAuthorityId);
        }
      });

      const newRowData = this.rowModuleData.filter(data => data.companySystemModuleId !== event.data.companySystemModuleId);

      this.rowModuleData = newRowData;

      this.rowFunctionData = [];
    }
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWSSR"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyUserSystemRole());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVSSR"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLSSR"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowedEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowedEdit = false;
      this.submitted = false;
      this.rowFunctionData = [];

      this.passData(this.companySystemRoleData);
    }
  }

  private params() {

    return {
      companySystemRoleId: this.companySystemRoleId,
      companySystemRoleCode: this.companySystemRoleCode,
      roleTitle: this.roleTitle,
      activeAt: this.activeAt ? this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss') : null,
      expireAt: this.expireAt ? this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss') : null,
      enableStatus: this.enableStatus ? 1 : 0,
      companySystemRoleAuthorities: this.getSelectedRoleFunction().map(func => ({
        ...func,
        activeAt: func.activeAt ? this.datePipe.transform(func.activeAt, 'yyyy-MM-dd HH:mm:ss') : this.datePipe.transform(Date.now(), "yyyy-MM-dd HH:mm:ss"),
        expireAt: this.datePipe.transform(func.expireAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      })),
      deletedCompanySystemRoleAuthorityIds: Array.from(this.deletedCompanySystemRoleAuthorityIds) ?? []
    };
  }

  getExistModule(): string[] {

    return this.rowModuleData && this.rowModuleData.length > 0 ? this.rowModuleData.map(module => module.companySystemModuleId) : [];
  }

  getSelectedRoleFunction(): any[] {

    let companySystemRoleAuthorities = [];

    if (this.rowModuleData && this.rowModuleData.length > 0) {

      this.rowModuleData.forEach(element => {

        if (element.companySystemRoleAuthorities.length > 0) {

          element.companySystemRoleAuthorities.forEach(func => {

            if (func.selected === 1) {

              companySystemRoleAuthorities.push({
                companySystemAuthorityId: func.companySystemAuthorityId,
                activeAt: this.datePipe.transform(func.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null,
                expireAt: this.datePipe.transform(func.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null,
                companySystemRoleAuthorityId: func.companySystemRoleAuthorityId
              });
            }
          });
        }
      });
    }
    return companySystemRoleAuthorities;
  }

  onSubmit(): void {

    this.submitted = true;

    if (this.f.form.invalid) {

      this.toastr.error('Field(s) required!', 'Validation!');

      return;
    }

    if (!(this.rowModuleData && this.rowModuleData.length > 0)) {

      this.toastr.error('System Module(s) required!', 'Validation!');
      return;
    }

    const moduleIndex = this.rowModuleData.findIndex(module => module.companySystemRoleAuthorities.some(func => !func.activeAt && func.selected === 1));

    if (moduleIndex !== -1) {

      this.rowFunctionData = [];

      this.moduleGridApi.setSelectedById(this.rowModuleData[moduleIndex].companySystemModuleId);

      this.rowFunctionData = this.rowModuleData[moduleIndex]?.companySystemRoleAuthorities ?? [];

      const selectedIds = this.rowFunctionData.filter(func => func.selected === 1).map(func => func.companySystemAuthorityId);

      setTimeout(() => this.functionGridApi.setSelectedByIds(selectedIds));

      this.toastr.error('Funciton(s) required!', 'Validation!');
      return;
    }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;
      this.rowFunctionData = [];

      this.companyUserSystemRoleService.storeData(this.params()).subscribe({
        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');
            this.allowedEdit = false;
            this.notAllowedEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.companySystemRoleId ?? null, this.operationStatus);

          } else {

            this.spinner.hide();
            this.toastr.error(res.error.message, 'Operation');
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

  loadDetail(companySystemRoleId: string, status: number = 0) {

    if (companySystemRoleId) {

      this.spinner.show();

      this.companyUserSystemRoleService.loadDetail({ companySystemRoleId }).subscribe({
        next: (res: any) => {

          if (res.success ?? false) {

            this.companySystemRoleData = res?.payload ?? null;
            this.passData(this.companySystemRoleData);

            if (status == 1 && this.companySystemRoleCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-SYSTEM-ROLE', this.tabMenuService.companyUserSystemRole(this.companySystemRoleId, this.companySystemRoleCode, this.companySystemRoleData));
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

  passData(res: any) {

    this.companySystemRoleId = res.companySystemRoleId ?? null;
    this.companySystemRoleCode = res.companySystemRoleCode ?? null;
    this.roleTitle = res.roleTitle ?? null;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.enableStatus = res.enableStatus ?? null;
    this.rowModuleData = res.companySystemModules ?? [];
    this.saved = false;
  }

  protected getRowId(params: OneGridGetRowIdParams<any>) {

    const { companySystemAuthorityId, companySystemModuleId } = params.data;

    if (companySystemAuthorityId) {

      return companySystemAuthorityId;
    }

    return companySystemModuleId;
  }
}
