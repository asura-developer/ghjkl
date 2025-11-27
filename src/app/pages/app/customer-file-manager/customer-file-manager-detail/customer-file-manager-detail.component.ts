import { DatePipe } from '@angular/common';
import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { FormControl, FormGroupDirective, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { MAX_CODE_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_PHONE_LENGTH, MAX_TITLE_LENGTH, MAX_URL_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { PermissionService } from 'src/app/data/services/permission.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap } from 'rxjs';
import { CustomerSelection } from 'src/app/data/models/customer.model';
import { CustomerModalComponent } from '../../customer/customer-modal/customer-modal.component';
import { CustomerService } from '../../customer/customer.service';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { CustomerFileManagerService } from '../customer-file-manager.service';
import { FileService } from 'src/app/pages/shared/file/file.service';
import { FileManager } from 'src/app/data/models/file-manager.model';
import { ColDef, GridApi, GridReadyEvent, IRowNode, ValueGetterParams } from '@ag-grid-community/core';
import { CellInputTextComponent } from 'src/app/components/cell-input-text/cell-input-text.component';
import { v4 as generateReferenceId } from 'uuid';

@Component({
  selector: 'app-customer-file-manager-detail',
  templateUrl: './customer-file-manager-detail.component.html',
  styleUrl: './customer-file-manager-detail.component.scss'
})
export class CustomerFileManagerDetailComponent {

  @ViewChild('selectFileRef') selectFileRef!: ElementRef;
  @ViewChild('f') f!: FormGroupDirective;
  private customerDocumentGridApi: GridApi<any>;
  rowCustomerDocumentData: any[] = [];
  deletedCustomerFileManagerIds: string[] = [];
  height: string = (window.innerHeight - 406 - 168) + 'px';
  operationStatus?: number;
  mainData?: any;
  customerFileManagerData?: any;
  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxUrlLength = MAX_URL_LENGTH;
  maxPhoneLength = MAX_PHONE_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  notAllowEditCustomer: boolean = false;
  isActiveNavRoleFunction: boolean;

  customerFileManagerId?: string;
  fileTitle?: string;
  fileDescription?: string;
  fileManager?: FileManager = {};
  customerId: string;
  customer: CustomerSelection = {};
  customerTypeaheadSearching = false;
  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  public defaultColDef: ColDef = {
    minWidth: 80,
    width: 160,
    editable: false,
    sortable: true,
    unSortIcon: false,
    resizable: true,
    suppressHeaderMenuButton: true
  };

  public columnCustomerDocumentDefs: ColDef[] = [
    {
      field: 'rowNumber',
      headerName: 'Nº',
      valueGetter: (params: ValueGetterParams) => { return (params.node.rowIndex + 1); },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
    },
    {
      field: 'action',
      headerName: '#',
      cellRendererParams: { disabled_action_status: 1, deleted_status: 1 },
      cellClass: 'locked-col',
      lockPosition: 'left',
      sortable: false,
      minWidth: 50,
      maxWidth: 50,
      checkboxSelection: false,
      headerCheckboxSelection: false,
    },
    {
      field: 'fileTitle',
      headerName: 'Title',
      sortable: false,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: { placeholder: 'File title' },
      width: 300
    },
    {
      field: 'fileDescription',
      headerName: 'Description',
      sortable: false,
      cellRenderer: CellInputTextComponent,
      cellRendererParams: { placeholder: 'File description' },
      width: 300
    },
    {
      field: 'fileManager',
      headerName: 'File',
      valueFormatter: (params) => { return params.data?.fileManager?.fileTitle + "." + params.data?.fileManager?.fileExtension; },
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
    private customerFileManagerService: CustomerFileManagerService,
    private fileService: FileService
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

  onGridCustomerDocumentReady(params: GridReadyEvent<any>): void {

    this.customerDocumentGridApi = params.api;

    this.customerDocumentGridApi.hideOverlay();
  }

  updatedCustomerDocumentGridRenderer() {

    this.customerDocumentGridApi.setGridOption('rowData', this.rowCustomerDocumentData);

    this.customerDocumentGridApi.forEachNode((rowNode: IRowNode) => {

      rowNode.setSelected(rowNode.data.mainAuthorityStatus === 1 ? true : false);
      rowNode.data.submitted = this.submitted;
      rowNode.data.allowedEdit = this.allowedEdit;
      rowNode.data.notAllowEdit = this.notAllowEdit;
    });

    this.customerDocumentGridApi.refreshCells({ force: true });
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

      this.rowCustomerDocumentData = [...this.rowCustomerDocumentData, companyMobileRoleSection];
    }
  }

  navItemIndexChanged(event: any) {

    switch (event.nextId) {

      case 2:
        if (!this.isActiveNavRoleFunction && this.customerFileManagerId) {
          this.isActiveNavRoleFunction = true;
        }
        break
      default: break;
    }
  }

  rowActionDeleted(row: any) {

    if (row && row.rowIndex >= 0) {

      this.removeFormControls();

      this.deletedCustomerFileManagerIds = this.rowCustomerDocumentData[row.rowIndex]?.customerFileManagerId
        ? [...this.deletedCustomerFileManagerIds, this.rowCustomerDocumentData[row.rowIndex].customerFileManagerId]
        : this.deletedCustomerFileManagerIds;

      this.rowCustomerDocumentData.splice(row.rowIndex, 1);

      this.updatedCustomerDocumentGridRenderer();
    }
  }

  rowTextChanged(row: any) {

    if (row.rowIndex >= 0) {

      this.formControlSetValue(row.control ?? null, row.value ?? null);

      const field = this.removeCellAndLastIndex(row.control) ?? null;

      switch(field) {

        case 'fileTitle': this.rowCustomerDocumentData[row.rowIndex].fileTitle = row.value; break;

        case 'fileDescription': this.rowCustomerDocumentData[row.rowIndex].fileDescription = row.value; break;

        default: break;
      }
    }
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

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerDocument(this.customer.accountNumber, this.customer.customerName ?? this.customer.accountNumber, { customer: this.customer }));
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

      this.passData(this.customerFileManagerData);
    }
  }

  params() {

    return {

      customerId: this.customer.customerId ?? null,
      customerFileManagers: this.getCustomerFileManagers()
    };
  }

  onSubmit(): void {

    this.submitted = true;
    this.updatedCustomerDocumentGridRenderer();

    if (this.f.form.invalid) {

      this.toastr.error('Field(s) required!', 'Validation!');
      return;
    }

    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.customerFileManagerService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');
            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;
            this.updatedCustomerDocumentGridRenderer();
            this.spinner.hide();

            this.tabMenuService.requestUpdateSideBarTabMenu(this.customer.accountNumber, this.tabMenuService.customerDocument(generateReferenceId(), this.customer.accountNumber ?? this.customer.username, this.customerFileManagerData));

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

              this.removeFormControls();

              for(let file of res.payload.data) {

                this.addCustomerDocument(file);
              }

              this.updatedCustomerDocumentGridRenderer();

              this.createFormControls();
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

  getCustomerFileManagers() {

    return this.rowCustomerDocumentData?.map(row => ({

      fileManagerId: row.fileManager.fileManagerId ?? null,
      fileTitle: row.fileTitle ?? null,
      fileDescription: row.fileDescription ?? null
    })) ?? [];
  }

  removeFormControls() {

    Object.keys(this.f.form.controls).forEach(key => {

      if (key.length > 4 && (key.substring(0, 4) === 'cell')) {

        this.f.form.removeControl(key);
      }
    });
  }

  createFormControls() {

    this.removeFormControls();

    let columns = this.customerDocumentGridApi.getColumns();

    this.customerDocumentGridApi.forEachNode((rowNode: IRowNode) => {

      columns.forEach(column => {

        if (column.getColDef().field === 'fileTitle') {

          let key = 'cell' + column.getColDef().field + '' + rowNode.rowIndex;
          this.f.form.addControl(key, new FormControl(rowNode.data.sectionTitle ?? null, [Validators.required]))
        }
      });
    });
  }

  formControlSetValue(control: string = null, value: any = null) {

    if (control) {

      Object.keys(this.f.form.controls).forEach(key => {

        if (key == control) {
          // Set value to form control
          this.f.form.controls[control].setValue(value);

          return;
        }
      });
    }
  }

  removeCellAndLastIndex(input: string): string {

    let result = input.replace('cell', '');

    result = result.replace(/\d+/g, '');

    return result;
  }
}
