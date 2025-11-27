import { ColDef, GridApi, GridReadyEvent, IRowNode, ValueGetterParams } from '@ag-grid-community/core';
import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { CustomerSelection } from 'src/app/data/models/customer.model';
import { FileManager } from 'src/app/data/models/file-manager.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { FileService } from 'src/app/pages/shared/file/file.service';
import { CustomerService } from '../../customer/customer.service';
import { PermissionService } from 'src/app/data/services/permission.service';
import { DatePipe } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap } from 'rxjs';
import { CustomerModalComponent } from '../../customer/customer-modal/customer-modal.component';
import { v4 as generateReferenceId } from 'uuid';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { FormControl, FormGroupDirective, Validators } from '@angular/forms';
import { ApproachStatusSeclection } from 'src/app/data/models/approach-status.model';
import { ApproachStatusModalComponent } from '../../approach-status/approach-status-modal/approach-status-modal.component';
import { ApproachStatusService } from '../../approach-status/approach-status.service';
import { CustomerApproachStatusService } from '../customer-approach-status.service';
import { OneColumnDef, OneGridApi, OneGridReadyEvent } from 'src/app/one-grid';

@Component({
  selector: 'app-customer-approach-status-detail',
  templateUrl: './customer-approach-status-detail.component.html',
  styleUrl: './customer-approach-status-detail.component.scss'
})
export class CustomerApproachStatusDetailComponent {

    @ViewChild('selectFileRef') selectFileRef!: ElementRef;
    @ViewChild('f') f!: FormGroupDirective;

    private customerApproachStatusFileManagerGridApi: OneGridApi<any>;
    rowCustomerApproachStatusFileManagerData: any[] = [];
    deletedCustomerFileManagerIds: string[] = [];

    height: string = (window.innerHeight - 406 - 168) + 'px';
    operationStatus?: number;
    mainData?: any;
    customerApproachStatusFileManagerData?: any;
    
    submitted: boolean = false;
    saveSubmitted: boolean = false;
    saved: boolean = false;
    allowedEdit: boolean = false;
    notAllowEdit: boolean = false;
    notAllowEditCustomer: boolean = false;
    isActiveNavRoleFunction: boolean;
  
    customerApproachStatusId?: string;
    fileTitle?: string;
    fileDescription?: string;
    fileManager?: FileManager = {};

    customerId: string;
    customer: CustomerSelection = {};
    customerTypeaheadSearching = false;

    approachStatusId: string;
    approachStatus: ApproachStatusSeclection = {};
    approachStatusTypeaheadSearching = false;

    createdBy?: UserAuthSelection;
    createdAt?: Date;
    updatedBy?: UserAuthSelection;
    updatedAt?: Date;
  
    defaultColumnDef: OneColumnDef<any> = {
        sortable: false,
        editable: false,
        updatable: true,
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
      maxWidth: 53,
      minWidth: 53,
      cellRendererParams: { deleteButtonStatus: 1, },
    },
    {
      field: 'fileTitle',
      headerName: 'Title',
      cellRendererParams: {inputType: 'text', placeholder: 'Title'},
      maxWidth: 100,
      minWidth: 100,
      editable: true,
      alignContent: 'right',
    },
    {
      field: 'fileDescription',
      headerName: 'Description',
      cellRendererParams: {inputType: 'text', placeholder: 'Description'},
      maxWidth: 100,
      minWidth: 100,
      editable: true,
      alignContent: 'right',
    },
      {
        field: 'fileManager',
        headerName: 'File',
        valueGetter: (params) => { return params.data?.fileManager?.fileTitle + "." + params.data?.fileManager?.fileExtension; },
        width: 300
      }
    ];
  
    public context: any;
  
    constructor(
      private tabMenuService: TabMenuService,
      private modalService: NgbModal,
      private spinner: NgxSpinnerService,
      private toastr: ToastrService,
      private datePipe: DatePipe,
      private permission: PermissionService,
      private customerService: CustomerService,
      private customerApproachStatusService: CustomerApproachStatusService,
      private fileService: FileService,
      private approachStatusService: ApproachStatusService
    ) {
  
      this.mainData = this;
      this.context = { componentParent: this };
    }
  
    @HostListener('window:resize', ['$event'])
    onResize(event: any) { this.gridFixedSize() }
  
    gridFixedSize() {
  
      let grid_height = (window.innerHeight - 406 - 168);
  
      if (grid_height <= 250) { grid_height = 250; }
  
      this.height = grid_height + 'px';
    }
  
    ngOnInit(): void {
  
      if (this.mainData.data?.customer?.customerId) {
  
        this.notAllowEditCustomer = true;
        this.customer = this.mainData.data?.customer ?? {};
      }
  
      if (this.mainData && this.mainData.data) {
  
        if (this.mainData.data.customerFileManagerId ?? null) {
  
          this.operationStatus = 2;
  
        } else {
  
          this.operationStatus = 1;
          this.allowedEdit = true;
          this.notAllowEdit = true;
        }
  
      } else {
  
        this.operationStatus = 1;
        this.allowedEdit = true;
        this.notAllowEdit = true;
      }
    }
  
    onGridCustomerDocumentReady(params: OneGridReadyEvent<any>): void {
  
      this.customerApproachStatusFileManagerGridApi = params.api;
  
    }
  
  
    //#region CustomerTypeahead
    resetCustomerSelection() {
  
      this.customerId = null;
      this.customer = {};
      this.selectItemCustomerChanged(null);
    }
  
    selectItemCustomerChanged(result: any) {
  
      const selectedCustomer: CustomerSelection = result?.item;
      this.setCustomer(selectedCustomer ?? {});
      this.customerId = selectedCustomer && selectedCustomer.customerId ? selectedCustomer.customerId : undefined;
    }
  
    typeaheadSetCustomer: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => this.customerTypeaheadSearching = true),
      switchMap((term) => {
  
        if (this.notAllowEditCustomer) return;
  
        if (term.trim() === '') {
  
          this.customerTypeaheadSearching = false;
  
          return of([]);
        }
  
        return term.trim().length > 0 ? this.customerService.loadModalDataTypeahead({ search: term.trim(), parentCustomerStatus: 1, excludeCustomerIds: this.customerId ? [this.customerId] : [] }, 1, 5) : [];
      }),
      tap(() => this.customerTypeaheadSearching = false),
    );
  
    focusoutCustomer() { this.refillCustomer(); }
  
    refillCustomer() {
  
      let customer = this.customer ?? {};
      this.customer = {};
      setTimeout(() => { this.customer = customer; });
    }
  
    buttonSelectCustomerClicked() {
  
      if (this.notAllowEditCustomer) return;
  
      const modalRef = this.modalService.open(CustomerModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
  
      modalRef.componentInstance.multipleSelected = false;
      modalRef.componentInstance.excludeCustomerIds = this.customerId ? [this.customerId] : [];
      modalRef.componentInstance.parentCustomerStatus = 1;
      modalRef.result.then((result) => {
  
        const selectedCustomer: CustomerSelection = result?.customer;
  
        if (selectedCustomer && selectedCustomer.customerId) {
  
          this.setCustomer(selectedCustomer);
  
          this.customerId = selectedCustomer.customerId;
        }
  
      }, () => { });
    }
  
    setCustomer(customer: CustomerSelection) {
  
      if (this.notAllowEditCustomer) return;
  
      customer && this.customer.customerId != customer.customerId ? this.customer = customer ?? {} : this.refillCustomer();
  
      setTimeout(() => (document.activeElement as HTMLElement).blur());
    }
    //#endregion ParentCustomerTypeahead

    //#region approachStatusTypeahead
    resetApproachStatusSelection() {
  
      this.approachStatus = {};
      this.approachStatusId = null;
      this.selectItemApproachStatusChanged(null);
    }
  
    typeaheadSetApproachStatus: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => this.approachStatusTypeaheadSearching = true),
      switchMap((term) => {
  
        if(term.trim() === '') {
  
          this.approachStatusTypeaheadSearching = false;
  
          return of([]);
        }
  
        return term.trim().length > 0 ? this.approachStatusService.loadModalDataTypeahead({ search: term.trim() }) : [];
      }),
      tap(() => this.approachStatusTypeaheadSearching = false),
    );
  
    selectItemApproachStatusChanged(result:any) {
  
      const selectedApproachStatus: ApproachStatusSeclection = result?.item;
      this.setApproachStatus(selectedApproachStatus ?? {});
      this.approachStatusId = selectedApproachStatus && selectedApproachStatus.approachStatusId ? selectedApproachStatus.approachStatusId : undefined;
    }
  
    focusoutApproachStatus() { this.refillApproachStatus(); }
  
    refillApproachStatus() {
  
      let approachStatus = this.approachStatus ??{};
      this.approachStatus = {};
      setTimeout(() => { this.approachStatus = approachStatus;});
    }
  
    buttonSelectApproachStatusClicked() {
  
      const modalRef = this.modalService.open(ApproachStatusModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
  
      modalRef.result.then((result) => {
  
      const selectedApproachStatus: ApproachStatusSeclection = result?.approachStatus;
  
      if (selectedApproachStatus && selectedApproachStatus.approachStatusId) {
  
        this.setApproachStatus(selectedApproachStatus);
  
        this.approachStatusId = selectedApproachStatus.approachStatusId;
      }
  
      }, () => {});
    }
  
    setApproachStatus(approachStatus: ApproachStatusSeclection) {
  
      approachStatus && this.approachStatus.approachStatusId != approachStatus.approachStatusId ? this.approachStatus = approachStatus ?? {} : this.refillApproachStatus();
  
      setTimeout(() => (document.activeElement as HTMLElement).blur());
    }
    //#endregion approachStausTypeahead

  
    addCustomerDocument(file: FileManager) {
  
      if (this.allowedEdit) {
  
        let companyMobileRoleSection: any = {
          referenceId: generateReferenceId(),
          fileTitle: null,
          fileDescription: null,
          fileManager: file,
          f: this.f,
          selected: 1,
          submitted: this.submitted,
          allowedEdit: this.allowedEdit,
          notAllowEdit: this.notAllowEdit,
        }
  
        this.rowCustomerApproachStatusFileManagerData = [...this.rowCustomerApproachStatusFileManagerData, companyMobileRoleSection];
      }
    }
  
    navItemIndexChanged(event: any) {
  
      switch (event.nextId) {
  
        case 2:
          if (!this.isActiveNavRoleFunction && this.customerApproachStatusId) {
            this.isActiveNavRoleFunction = true;
          }
          break
        default: break;
      }
    }
  
    rowActionDeleted(row: any) {
  
      if (row && row.rowIndex >= 0) {
  
        this.deletedCustomerFileManagerIds = this.rowCustomerApproachStatusFileManagerData[row.rowIndex]?.customerFileManagerId
          ? [...this.deletedCustomerFileManagerIds, this.rowCustomerApproachStatusFileManagerData[row.rowIndex].customerFileManagerId]
          : this.deletedCustomerFileManagerIds;
  
        this.rowCustomerApproachStatusFileManagerData.splice(row.rowIndex, 1);
      }
      this.customerApproachStatusFileManagerGridApi.setRowData(this.rowCustomerApproachStatusFileManagerData);
    }
  
    onFileChanged(event: any) {
  
      const element = event.currentTarget as HTMLInputElement;
  
      const files: FileList = element.files;
  
      if (files && files.length > 0) {
  
        this.uploadMultipleFile(Array.from(files));
      }
    }
  
    selectFileAction(): void {
  
      this.selectFileRef.nativeElement.click();
    }
  
    rowTitleLanguageAction(row: any) {
  
      if (row.data?.customerFileManagerId) {
  
        const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
  
        modalRef.componentInstance.parentId = row.data.companyMobileRoleSectionId;
  
        modalRef.componentInstance.moduleEndpoint = 'customer-file-manager/customer-file-manager-title';
      }
    }
  
    newAction(event: any) {
  
      if (!this.permission.canPerformAction(["NEWCDC"])) return;
  
      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerApproachStatus(this.customer.customerName, this.customer.customerName ?? this.customer.accountNumber, { customer: this.customer }));
    }
  
    saveAction(event: any): void {
  
      if (!this.permission.canPerformAction(["SAVCDC"])) return;
  
      this.onSubmit();
    }
  
    unlockAction(event: any): void {
  
      if (!this.permission.canPerformAction(["UNLCDC"])) return;
  
      if (event.update) {
  
        this.allowedEdit = true;
        this.notAllowEdit = false;
  
      } else {
  
        this.allowedEdit = false;
        this.notAllowEdit = false;
  
        this.passData(this.customerApproachStatusFileManagerData);
      }
    }
  
    params() {
  
      return {
  
        customerId: this.customer.customerId ?? null,
        approachStatusId: this.approachStatus.approachStatusId ?? null,
        customerApproachStatusFileManagers: this.getCustomerApproachStatusFileManagers()
      };
    }
  
    onSubmit(): void {
  
      this.submitted = true;
  
      if (this.f.form.invalid) {
  
        this.toastr.error('Field(s) required!', 'Validation!');
        return;
      }
  
      if (!this.saveSubmitted) {
  
        this.spinner.show();
        this.saveSubmitted = true;
  
        this.customerApproachStatusService.storeData(this.params()).subscribe({
  
          next: (res: any) => {
  
            this.saveSubmitted = false;
  
            if (res.success ?? false) {
  
              this.toastr.success(res.message, 'Operation');
              this.allowedEdit = false;
              this.notAllowEdit = false;
              this.saved = true;
              this.spinner.hide();
  
              this.tabMenuService.requestUpdateSideBarTabMenu(this.customer.customerName, this.tabMenuService.customerApproachStatus(generateReferenceId(), this.approachStatus.approachStatusTitle ?? this.customer.customerName, this.customerApproachStatusFileManagerData));
  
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
  
    uploadMultipleFile(files: File[], parentId?: string): void {
  
      if (files && files.length > 0) {
  
        let formData = new FormData();
  
        for (let file of files) {
  
          formData.append('files', file, file.name);
        }
  
        this.spinner.show();
  
        this.fileService.uploadMultiple(formData).subscribe({
  
          next: (res: any) => {
  
            if (res.success ?? false) {
  
  
              if (res.payload.data?.length > 0) {
  
  
                for(let file of res.payload.data) {
  
                  this.addCustomerDocument(file);
                }
  
              }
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
  
    passData(res: any) {
  
      this.fileTitle = res.fileTitle ?? null;
      this.fileDescription = res.fileDescription ?? null;
      this.createdBy = res.createdBy ?? null;
      this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
      this.updatedBy = res.updatedBy ?? null;
      this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
  
      this.saved = false;
    }
  
    getCustomerApproachStatusFileManagers() {
      
      return (this.rowCustomerApproachStatusFileManagerData || []).map(row => ({

        fileManagerId: row.fileManager?.fileManagerId ?? null,
        fileTitle: row.fileTitle ?? null,
        fileDescription: row.fileDescription ?? null
      }));
    }
  
}
