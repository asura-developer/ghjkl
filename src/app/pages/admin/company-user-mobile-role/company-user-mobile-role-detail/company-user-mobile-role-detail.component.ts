import {Component, HostListener, ViewChild} from '@angular/core';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {CompanyUserMobileRoleService} from '../company-user-mobile-role.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {DatePipe} from '@angular/common';
import {FormGroupDirective} from '@angular/forms';
import _ from 'lodash';
import {v4 as generateId} from 'uuid';
import {
  CompanySystemAuthorityModalComponent
} from '../../company-system-authority/company-system-authority-modal/company-system-authority-modal.component';
import {TitleLanguageModalComponent} from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import {MAX_CODE_LENGTH, MAX_TITLE_LENGTH} from 'src/app/data/models/constants/app-default-value.const';
import {PermissionService} from 'src/app/data/services/permission.service';
import {
  OneCellRendererParams,
  OneColumnDef,
  OneGridApi,
  OneGridGetRowIdParams,
  OneGridReadyEvent,
  ValidationRules
} from 'src/app/one-grid';
import {APP_DATETIME_FORMAT} from 'src/app/data/models/constants/title-status-option.const';

@Component({
  selector: 'app-company-user-mobile-role-detail',
  templateUrl: './company-user-mobile-role-detail.component.html',
  styleUrl: './company-user-mobile-role-detail.component.scss'
})
export class CompanyUserMobileRoleDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  private mobileRoleGridApi!: OneGridApi;
  private functionGridApi!: OneGridApi;
  protected height: string = (window.innerHeight - 445) + 'px';
  protected search?: string;
  protected operationStatus?: number;
  protected mainData?: any;
  protected companyMobileRoleData: any;
  protected maxCodeLength = MAX_CODE_LENGTH;
  protected maxTitleLength = MAX_TITLE_LENGTH;
  protected submitted: boolean = false;
  protected saveSubmitted: boolean = false;
  protected saved: boolean = false;
  protected allowedEdit: boolean = false;
  protected notAllowedEdit: boolean = false;
  protected allowedAddFunction: boolean = false;
  protected navDataActive: boolean = true;
  protected navFunctionActive: boolean = false;
  protected companyMobileRoleId?: string;
  protected companyMobileRoleCode?: string;
  protected roleTitle?: string;
  protected activeAt?: any;
  protected expireAt?: any;
  protected enableStatus?: boolean;
  protected deletedCompanyMobileRoleSectionIds: string[] = [];
  protected rowMobileRoleData: any[] = [];
  protected rowFunctionData: any[] = [];
  protected context: any;

  protected defaultColumnDef: OneColumnDef = {
    minWidth: 100,
    maxWidth: 100,
    filterable: false,
    sortable: false,
    editable: false,
    updatable: true,
    disable: false,
    suppressHeaderMenuButton: true,
  };

  protected mobileRoleColumnDefs: OneColumnDef[] = [
    {
      field: 'rowIndex',
      headerName: 'Nº',
      valueGetter: (params) => { return (params.rowIndex + 1); },
      minWidth: 40,
      maxWidth: 40,
      alignContent: 'right',
    },
    {
      field: 'sectionOrder',
      headerName: 'Order',
      minWidth: 60,
      maxWidth: 60,
      editable: true,
      alignContent: 'center',
      cellRendererParams: { inputType: 'number', placeholder: 'Order' }
    },
    {
      field: 'companyMobileRoleSectionCode',
      headerName: 'Code',
      minWidth: 80,
      maxWidth: 80,
      editable: true,
      updatable: (params) => !(params.data.companyMobileRoleSectionId),
      validationRules: ValidationRules['code'],
      cellRendererParams: { inputType: 'text', placeholder: 'Code' }
    },
    {
      field: 'sectionTitle',
      headerName: 'Section Title',
      minWidth: 240,
      maxWidth: 240,
      editable: true,
      disable: (params: OneCellRendererParams) => !(params.data.companyMobileRoleSectionId),
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Section title',
      }
    },
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 70,
      maxWidth: 70,
      cellRendererParams: { deleteButtonStatus: 1, gotoListButtonStatus: 1 },
    },
  ];

  protected functionColumnDefs: OneColumnDef<any>[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params) => { return (params.rowIndex + 1); },
      minWidth: 40,
      maxWidth: 40,
      alignContent: 'right',
    },
    {
      field: 'mainAuthorityStatus',
      headerName: 'Main',
      sortable: false,
      minWidth: 62,
      maxWidth: 62,
      headerCheckboxSelection: false,
      checkboxSelection: true,
      cellRendererParams: { deleteButtonStatus: 1 },
    },
    {
      field: 'authorityOrder',
      headerName: 'Order',
      minWidth: 60,
      maxWidth: 60,
      editable: true,
      alignContent: 'center',
      cellRendererParams: { inputType: 'number', placeholder: 'Order' }
    },
    {
      field: 'systemAuthorityCode',
      headerName: 'Code',
      minWidth: 80,
      maxWidth: 80,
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
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT },
      valueGetter: (params) => { return params?.data?.activeAt ? this.datePipe.transform(params.data.activeAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    },
    {
      field: 'expireAt',
      headerName: 'Expire Date',
      minWidth: 180,
      maxWidth: 180,
      editable: true,
      cellRendererParams: { inputType: 'datetime-local', placeholder: APP_DATETIME_FORMAT },
      valueGetter: (params) => { return params?.data?.expireAt ? this.datePipe.transform(params.data.expireAt, APP_DATETIME_FORMAT) :  APP_DATETIME_FORMAT },
    }
  ];

  constructor(
    private companyUserMobileRoleService: CompanyUserMobileRoleService,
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

      if (this.mainData.data.companyMobileRoleId ?? null) {

        this.operationStatus = 2;
        this.loadDetail(this.mainData.data.companyMobileRoleId ?? null);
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

  onMobileRoleSectionGridReady(params: OneGridReadyEvent<any>) {

    this.mobileRoleGridApi = params.api;
  }

  onFunctionGridReady(params: OneGridReadyEvent<any>) {

    this.functionGridApi = params.api;
  }

  onSearchValueChanged() {

    this.mobileRoleGridApi.setQuickFilter(this.search);
  }

  openCompanySystemAuthorityModal() {

    const selectedMobileRoleSections = this.mobileRoleGridApi.getRowDataSelected();

    if(selectedMobileRoleSections && selectedMobileRoleSections.length === 1) {

      const seletectCompanyMobileRoleAuthorities = selectedMobileRoleSections[0].companyMobileRoleAuthorities ?? [];
      const modalRef = this.modalService.open(CompanySystemAuthorityModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

      modalRef.componentInstance.multipleSelected = true;
      modalRef.componentInstance.excludeCompanySystemAuthorityIds = this.getExistCompanySystemAuthorityIds();
      modalRef.result.then((result) => {

        if (result?.companySystemAuthorities && result?.companySystemAuthorities.length > 0) {

          let newCompanyMobileRoleAuthorities = result?.companySystemAuthorities.map(result => ({
            ...result,
            companyMobileRoleAuthorityId: null,
            mainAuthorityStatus: 0,
            authorityOrder: null,
          }));

          if (newCompanyMobileRoleAuthorities && newCompanyMobileRoleAuthorities.length > 0) {

            this.rowFunctionData = [...seletectCompanyMobileRoleAuthorities, ...newCompanyMobileRoleAuthorities];

            this.rowMobileRoleData.forEach(section => {

              if (section.referenceId === selectedMobileRoleSections[0].referenceId) {

                section.companyMobileRoleAuthorities = this.rowFunctionData;
                return;
              }
            });

            this.functionGridApi.setRowData(this.rowFunctionData);
          }
        }
      });
    }
  }

  onMobileRoleSelectionChanged(event: any) {

    this.rowFunctionData = [];

    this.allowedAddFunction = true;

    this.mobileRoleGridApi.forEachNode(rowNode => rowNode.setSelected(rowNode.rowId === event.node.rowId));

    this.rowFunctionData = this.mobileRoleGridApi.getRowDataSelected()[0].companyMobileRoleAuthorities ?? [];

    const selectedIds = this.rowFunctionData.filter(func => func.mainAuthorityStatus === 1).map(func => func.companySystemAuthorityId);

    setTimeout(() => this.functionGridApi.setSelectedByIds(selectedIds));
  }

  onFunctionSelectionChanged(event: any) {

    let selectedMobileRoles = this.mobileRoleGridApi.getRowDataSelected();

    if (selectedMobileRoles && selectedMobileRoles.length === 1) {

      this.rowMobileRoleData.forEach(section => {

        if (section.referenceId === selectedMobileRoles[0].referenceId) {

          if (section.companyMobileRoleAuthorities && section.companyMobileRoleAuthorities[event.rowIndex]) {

            section.companyMobileRoleAuthorities[event.rowIndex].mainAuthorityStatus = event.selected ? 1 : 0;
          }
          return;
        }
      });
    }
  }

  navItemIndexChanged(event: any) {

    this.navDataActive = event.nextId === 1;

    this.navFunctionActive = event.nextId === 2;
  }

  rowActionDeleted(row: any) {

    let isDeleteFunction = row.data?.companySystemAuthorityId ? true : false;
    let isDeleteMobileSection = row.data?.referenceId ? true : false;
    let selectedMobileRoleIndex = this.mobileRoleGridApi.getSelectedRowNodes()[0]?.rowIndex;

    if (row && row.rowIndex >= 0) {

      if (isDeleteFunction) {

        const authorityId = this.rowMobileRoleData[selectedMobileRoleIndex]?.companyMobileRoleAuthorities[row.rowIndex]?.companyMobileRoleAuthorityId;

        if (authorityId) {

          this.rowMobileRoleData[selectedMobileRoleIndex].deletedCompanyMobileRoleAuthorityIds.push(authorityId);
        }

        this.rowMobileRoleData[selectedMobileRoleIndex].companyMobileRoleAuthorities.splice(row.rowIndex, 1);

        this.rowFunctionData = [...this.rowMobileRoleData[selectedMobileRoleIndex].companyMobileRoleAuthorities];

        setTimeout(() => this.functionGridApi.forEachNode(node => node.setSelected(node?.data?.mainAuthorityStatus === 1)));

      } else if (isDeleteMobileSection) {

        const sectionId = this.rowMobileRoleData[row.rowIndex]?.companyMobileRoleSectionId;

        if (sectionId) this.deletedCompanyMobileRoleSectionIds.push(sectionId);

        this.rowFunctionData = [];

        this.rowMobileRoleData.splice(row.rowIndex, 1);

        this.mobileRoleGridApi.setRowData(this.rowMobileRoleData);
      }
    }
  }

  newMobileRoleSectionAction() {

    if (!this.allowedEdit) return;

    this.allowedAddFunction = true;
    this.rowFunctionData = [];

    let companyMobileRoleSection = {
      referenceId: generateId(),
      parentId: null,
      companyMobileRoleSectionId: null,
      companyMobileRoleSectionCode: null,
      sectionOrder: null,
      sectionTitle: null,
      companyMobileRoleAuthorities: []
    }

    this.rowMobileRoleData = _.concat(companyMobileRoleSection, this.rowMobileRoleData);

    const selectedId = this.rowMobileRoleData[0].referenceId ?? '';

    setTimeout(() => this.mobileRoleGridApi.setSelectedById(selectedId));
  }

  sectionTitleLanguageAction(event: any) {

    if (!this.companyMobileRoleId) return;

    if (event.data && event.data.companyMobileRoleSectionId) {

      this.onMobileRoleSelectionChanged(event);

      const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

      modalRef.componentInstance.parentId = event.data.companyMobileRoleSectionId;

      modalRef.componentInstance.moduleEndpoint = 'company-mobile-role-section/company-mobile-role-section-title';
    }
  }

  addTitleLanguageAction() {

    if (!this.companyMobileRoleId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.companyMobileRoleId;

    modalRef.componentInstance.moduleEndpoint = 'company-mobile-role/company-mobile-role-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWMBR"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.companyUserMobileRole());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVMBR"])) return;

    this.allowedAddFunction = false;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLMBR"])) return;

    if (event.update) {

      this.allowedAddFunction = false;
      this.allowedEdit = true;
      this.notAllowedEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowedEdit = false;
      this.submitted = false;
      this.allowedAddFunction = false;
      this.rowFunctionData = [];

      this.passData(this.companyMobileRoleData);
    }
  }

  private params() {

    return {
      companyMobileRoleId: this.companyMobileRoleId ?? null,
      companyMobileRoleCode: this.companyMobileRoleCode ?? null,
      roleTitle: this.roleTitle ?? null,
      activeAt: this.activeAt ? this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss') : null,
      expireAt: this.expireAt ? this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss') : null,
      enableStatus: this.enableStatus ? 1 : 0,
      companyMobileRoleSections: this.rowMobileRoleData?.map(section => ({
          companyMobileRoleSectionId: section.companyMobileRoleSectionId ?? null,
          companyMobileRoleSectionCode: section.companyMobileRoleSectionCode ?? null,
          sectionOrder: section.sectionOrder ?? null,
          sectionTitle: section.sectionTitle ?? null,
          activeAt: this.datePipe.transform(Date.now(), "yyyy-MM-dd HH:mm:ss"),
          expireAt: null,
          companyMobileRoleAuthorities: section.companyMobileRoleAuthorities?.map(auth => ({
              companyMobileRoleAuthorityId: auth.companyMobileRoleAuthorityId ?? null,
              companySystemAuthorityId: auth.companySystemAuthorityId ?? null,
              authorityOrder: auth.authorityOrder,
              mainAuthorityStatus: auth.mainAuthorityStatus ?? 0,
              activeAt: this.datePipe.transform(auth.activeAt ? auth.activeAt : Date.now(), "yyyy-MM-dd HH:mm:ss"),
              expireAt: this.datePipe.transform(auth.expireAt ?? null, "yyyy-MM-dd HH:mm:ss") })),
            deletedCompanyMobileRoleAuthorityIds: section.deletedCompanyMobileRoleAuthorityIds ?? [],
          })) ?? [],
      deletedCompanyMobileRoleSectionIds: this.deletedCompanyMobileRoleSectionIds ?? []
    };
  }

  private getExistCompanySystemAuthorityIds(): string[] {

    let selectedMobileRoleSections = this.mobileRoleGridApi.getRowDataSelected();

    return (selectedMobileRoleSections || []).length === 1 ? (selectedMobileRoleSections[0]?.companyMobileRoleAuthorities || []).map(auth => auth.companySystemAuthorityId) : [];
  }

  onSubmit(): void {

    this.submitted = true;

    // Validate form
    if (this.f.form.invalid) {

      this.toastr.error('Field(s) required!');
      return;
    }

    // Validate mobile role sections
    const sectionValidation = this.mobileRoleGridApi.validateAllRows(this.rowMobileRoleData, this.mobileRoleColumnDefs);

    if (!this.rowMobileRoleData?.length || sectionValidation?.invalid) {

      this.toastr.error('Mobile Role Section(s) required!');
      return;
    }

    // Validate authorities inside each section
    for (const role of this.rowMobileRoleData) {

      const authorities = role?.companyMobileRoleAuthorities ?? [];

      if (!authorities.length) {

        this.handleMissingFunctions(role);

        this.toastr.error('Function(s) required!');
        return;
      }

      const authValidation = this.functionGridApi.validateAllRows(authorities, this.functionColumnDefs);

      if (authValidation?.invalid) {

        this.handleInvalidFunctions(role, authorities);

        this.toastr.error('Function(s) required!');
        return;
      }
    }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;
      this.rowFunctionData = [];

      this.companyUserMobileRoleService.storeData(this.params()).subscribe({
        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowedEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.companyMobileRoleId ?? null, this.operationStatus);
          } else {

            this.spinner.hide();
            this.toastr.error(res.error.message, 'Operation');
          }
        },
        error: (err: Error) => {

          this.toastr.error(err.message, 'Operation');
          this.saveSubmitted = false;
          this.spinner.hide();
        }
      });
    }
  }

  private loadDetail(companyMobileRoleId: string, status: number = 0) {

    if (companyMobileRoleId) {

      this.spinner.show();

      this.companyUserMobileRoleService.loadDetail({ companyMobileRoleId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.companyMobileRoleData = res.payload;

            this.passData(this.companyMobileRoleData);

            if (status == 1 && this.companyMobileRoleCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-MOBILE-ROLE', this.tabMenuService.companyUserMobileRole(this.companyMobileRoleId, this.companyMobileRoleCode, this.rowMobileRoleData));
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

  private passData(res: any) {

    this.companyMobileRoleId = res.companyMobileRoleId ?? null;
    this.companyMobileRoleCode = res.companyMobileRoleCode ?? null;
    this.roleTitle = res.roleTitle ?? null;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.enableStatus = res.enableStatus ?? null;
    this.rowMobileRoleData = res.companyMobileRoleSections?.map(section => ({
      ...section,
      referenceId: generateId(),
      deletedCompanyMobileRoleAuthorityIds: [],
      companyMobileRoleAuthorities: section.companyMobileRoleAuthorities
    })) ?? [];
    this.deletedCompanyMobileRoleSectionIds = [];
    this.saved = false;
  }

  private handleMissingFunctions(role: any): void {

    this.allowedAddFunction = true;

    this.rowFunctionData = [];

    setTimeout(() => this.mobileRoleGridApi.setSelectedById(role.referenceId));
  }

  private handleInvalidFunctions(role: any, authorities: any[]): void {

    this.rowFunctionData = authorities;

    const selectedIds = this.rowFunctionData.filter(func => func.mainAuthorityStatus === 1).map(func => func.companySystemAuthorityId);

    setTimeout(() => this.functionGridApi.setSelectedByIds(selectedIds));

    setTimeout(() => this.mobileRoleGridApi.setSelectedById(role.referenceId));
  }

  getRowId(params: OneGridGetRowIdParams<any>) {

    const { companySystemAuthorityId, referenceId } = params.data;

    if (companySystemAuthorityId) {

      return companySystemAuthorityId;
    }

    return referenceId;
  }
}
