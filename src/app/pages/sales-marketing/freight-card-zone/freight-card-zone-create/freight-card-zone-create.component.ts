import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { MAX_CODE_LENGTH, MAX_TITLE_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { FreightCardZone } from 'src/app/data/models/freight-card-zone';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { FreightCardZoneService } from '../freight-card-zone.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { FreightCard } from 'src/app/data/models/freight-card';
import { PermissionService } from 'src/app/data/services/permission.service';

@Component({
  selector: 'app-freight-card-zone-create',
  templateUrl: './freight-card-zone-create.component.html',
  styleUrl: './freight-card-zone-create.component.scss'
})
export class FreightCardZoneCreateComponent {

    @ViewChild('f') f!: FormGroupDirective;
      
    height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
    operationStatus?: number;
    freightCardData?: FreightCard;
    freightCardId?: string;

    mainData?: any;
    freightCardZoneData?: FreightCardZone;

    maxCodeLength = MAX_CODE_LENGTH;
    maxTitleLength = MAX_TITLE_LENGTH;

    submitted: boolean = false;
    saveSubmitted: boolean = false;
    saved: boolean = false;

    allowedEdit: boolean = false;
    notAllowEdit: boolean = false;

    isActiveNavRoleFunction: boolean;
    filteredPlatformSelectionOption: any[];
  
    freightCardZoneId?: string;
    copyStatus?: number;
    copyFreightCardZoneId?: string;
    freightCardZoneCode?: string;
    freightCardZoneTitle?: string;

    enableStatus?: boolean;
    activeAt?: any;
    expireAt?: any;

    createdBy?: UserAuthSelection;
    createdAt?: Date;
    updatedBy?: UserAuthSelection;
    updatedAt?: Date;

    public context: any;

    constructor(
      private FreightCardZoneService: FreightCardZoneService,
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

        this.freightCardData = this.mainData.data.freightCard ?? {};
        this.freightCardId = this.mainData.data.freightCardId ?? null;
        this
        this.passData(this.mainData.data);
      }

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }

    navItemIndexChanged(event: any) {

      switch (event.nextId) {

      case 2:
        if (!this.isActiveNavRoleFunction && this.freightCardZoneId) {
        this.isActiveNavRoleFunction = true;
        }
        break
      default: break;
      }
    }

    addTitleLanguageAction() {

      if (!this.freightCardZoneId) return;

      const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

      modalRef.componentInstance.parentId = this.freightCardZoneId;
      modalRef.componentInstance.moduleEndpoint = 'freight-card-zone/freight-card-zone-title';
    }

    newAction(event: any) {

      this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCardZoneCreate());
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

      this.passData(this.freightCardZoneData);
      }
    }

    params() {

      return {

      freightCardId: this.freightCardData?.freightCardId ?? null,
      freightCardZoneId: this.freightCardZoneId,
      copyStatus: this.copyStatus,
      copyFreightCardZoneId: this.copyFreightCardZoneId,
      freightCardZoneTitle: this.freightCardZoneTitle,
      freightCardZoneCode: this.freightCardZoneCode,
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

      this.FreightCardZoneService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.operationStatus = 1;
            this.allowedEdit = true;
            this.notAllowEdit = true;
            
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

    passData(res: FreightCardZone) {
      
      this.freightCardZoneId = res.freightCardZoneId ?? null;
      this.copyStatus = res.copyStatus ?? null;
      this.copyFreightCardZoneId = res.copyFreightCardZoneId ?? null;
      this.freightCardZoneCode = res.freightCardZoneCode ?? null;
      this.freightCardZoneTitle = res.freightCardZoneTitle ?? null;

      this.enableStatus = res.enableStatus === 1 ? true : false;
      this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
      this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;

      this.createdBy = res.createdBy ?? null;
      this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
      this.updatedBy = res.updatedBy ?? null;
      this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    }
}
