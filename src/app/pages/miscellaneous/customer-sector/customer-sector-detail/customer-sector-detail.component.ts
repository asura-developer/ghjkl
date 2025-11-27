import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { MAX_CODE_LENGTH, MAX_TITLE_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { CustomerSector } from 'src/app/data/models/customer-sertor.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { CustomerSectorService } from '../customer-sector.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { PermissionService } from 'src/app/data/services/permission.service';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { ResponseError } from 'src/app/core/helpers/response-error';

@Component({
  selector: 'app-customer-sector-detail',
  templateUrl: './customer-sector-detail.component.html',
  styleUrl: './customer-sector-detail.component.scss'
})
export class CustomerSectorDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;

  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  customerSectorData?: CustomerSector;

  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  isActiveNavRoleFunction: boolean;
  filteredPlatformSelectionOption: any[];

  customerSectorId?: string;
  customerSectorCode?: string;
  customerSectorTitle?: string;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  public context: any;

  constructor(
    private customerSectorService: CustomerSectorService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService
  ) {

    this.mainData = this;
    this.context = { componentParent: this };
  }

  ngOnInit(): void {

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.customerSectorId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.customerSectorId ?? null);
      }

    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  navItemIndexChanged(event: any) {

    switch (event.nextId) {

      case 2:
        if (!this.isActiveNavRoleFunction && this.customerSectorId) {
          this.isActiveNavRoleFunction = true;
        }
        break
      default: break;
    }
  }

  addTitleLanguageAction() {

    if (!this.customerSectorId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.customerSectorId;
    modalRef.componentInstance.moduleEndpoint = 'customer-sector/customer-sector-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWCSE"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerSector());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVCSE"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLCSE"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.customerSectorData);
    }
  }

  params() {

    return {

      customerSectorId: this.customerSectorId,
      customerSectorTitle: this.customerSectorTitle,
      customerSectorCode: this.customerSectorCode,
      activeAt: this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      expireAt: this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      enableStatus: this.enableStatus ? 1 : 0,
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

      this.customerSectorService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload?.customerSectorId ?? null, this.operationStatus);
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

  loadDetail(customerSectorId: string, status: number = 0) {

    if (customerSectorId) {

      this.spinner.show();

      this.customerSectorService.loadDetail({ customerSectorId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.customerSectorData = res.payload;
            this.passData(this.customerSectorData);

            if (status == 1 && this.customerSectorCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-CUSTOMER-SECTOR', this.tabMenuService.customerSector(this.customerSectorId, this.customerSectorTitle ?? this.customerSectorCode, this.customerSectorData));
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

  passData(res: CustomerSector) {

    this.customerSectorId = res.customerSectorId ?? null;
    this.customerSectorCode = res.customerSectorCode ?? null;
    this.customerSectorTitle = res.customerSectorTitle ?? null;

    this.enableStatus = res.enableStatus === 1 ? true : false;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;

    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.saved = false;
  }
}
