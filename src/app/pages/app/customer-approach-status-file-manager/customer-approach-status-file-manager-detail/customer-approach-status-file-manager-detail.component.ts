import { DatePipe } from '@angular/common';
import { Component, HostListener, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { CustomerSelection } from 'src/app/data/models/customer.model';
import { FileManager } from 'src/app/data/models/file-manager.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { PermissionService } from 'src/app/data/services/permission.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { CustomerService } from '../../customer/customer.service';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap } from 'rxjs';
import { CustomerModalComponent } from '../../customer/customer-modal/customer-modal.component';
import { checkValidFileViewerExtension } from 'src/app/core/helpers/common.helper';
import { FileViewerModalComponent } from 'src/app/pages/shared/file/file-viewer-modal/file-viewer-modal.component';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { CustomerApproachStatusFileManagerService } from '../customer-approach-status-file-manager.service';

@Component({
  selector: 'app-customer-approach-status-file-manager-detail',
  templateUrl: './customer-approach-status-file-manager-detail.component.html',
  styleUrl: './customer-approach-status-file-manager-detail.component.scss'
})
export class CustomerApproachStatusFileManagerDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  height: string = (window.innerHeight - 406 - 48) + 'px';
  operationStatus?: number;
  mainData?: any;
  customerApproachStatusFileManagerData?: any;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  notAllowEditCustomer: boolean = false;
  isActiveNavRoleFunction: boolean;

  customerApproachStatusFileManagerId?: string;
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

  public context: any;

  constructor(
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService,
    private customerService: CustomerService,
    private customerApproachStatusFileManagerService: CustomerApproachStatusFileManagerService
  ) {

    this.mainData = this;
    this.context = { componentParent: this };
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) { this.gridFixedSize() }

  gridFixedSize() {

    let grid_height = (window.innerHeight - 406 - 48);

    if (grid_height <= 250) { grid_height = 250; }

    this.height = grid_height + 'px';
  }

  ngOnInit(): void {

    if (this.mainData.data?.customer?.customerId) {

      this.notAllowEditCustomer = true;
      this.customer = this.mainData.data?.customer ?? {};
    }

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.customerApproachStatusFileManagerId ?? null) {

        this.operationStatus = 2;
        this.loadDetail(this.mainData.data.customerApproachStatusFileManagerId ?? null);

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

  navItemIndexChanged(event: any) {

    switch (event.nextId) {

      case 2:
        if (!this.isActiveNavRoleFunction && this.customerApproachStatusFileManagerId) {
          this.isActiveNavRoleFunction = true;
        }
        break
      default: break;
    }
  }

  viewFileAction() {

    if (this.fileManager.fileManagerId && this.allowedEdit) {

      if (!checkValidFileViewerExtension(this.fileManager.fileExtension)) {

        this.toastr.warning('File viwer not support this file type.', 'View File');

        return;
      }

      const modalRef = this.modalService.open(FileViewerModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });
      modalRef.componentInstance.file = this.fileManager;
    }
  }

  addTitleLanguageAction() {

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.customerApproachStatusFileManagerId;

    modalRef.componentInstance.moduleEndpoint = 'customer-approach-status-file-manager/customer-approach-status-file-manager-file-title';
  }

  newAction(event: any) {

  }

  saveAction(event: any): void {

    this.onSubmit();
  }

  unlockAction(event: any): void {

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

      customerApproachStatusFileManagerId: this.customerApproachStatusFileManagerId ?? null,
      customerId: this.customer.customerId ?? null,
      fileManagerId: this.fileManager.fileManagerId ?? null,
      fileTitle: this.fileTitle ?? null,
      fileDescription: this.fileDescription ?? null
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

      this.customerApproachStatusFileManagerService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.customerFileManagerId ?? null, this.operationStatus);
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

  loadDetail(customerApproachStatusFileManagerId: string, status: number = 0) {

    if (customerApproachStatusFileManagerId) {

      this.spinner.show();

      this.customerApproachStatusFileManagerService.loadDetail({ customerApproachStatusFileManagerId: customerApproachStatusFileManagerId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.customerApproachStatusFileManagerData = res.payload;

            this.passData(this.customerApproachStatusFileManagerData);

            if (status == 1 && this.fileTitle) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu(this.customer.accountNumber, this.tabMenuService.customerDocument(res.payload.customerFileManagerId, this.fileTitle ?? this.customer.accountNumber, this.customerApproachStatusFileManagerData));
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

    this.customerApproachStatusFileManagerId = res.customerApproachStatusFileManagerId ?? null;
    this.fileTitle = res.fileTitle ?? null;
    this.fileDescription = res.fileDescription ?? null;
    this.fileManager = res.fileManager ?? {};
    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.saved = false;
  }
}
