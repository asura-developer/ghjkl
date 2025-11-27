import { DatePipe } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CheckPoint } from 'src/app/data/models/check-point.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { CheckPointService } from '../check-point.service';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { MAX_CODE_LENGTH, MAX_TITLE_LENGTH, MAX_URL_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { PermissionService } from 'src/app/data/services/permission.service';

@Component({
  selector: 'app-check-point-detail',
  templateUrl: './check-point-detail.component.html',
  styleUrl: './check-point-detail.component.scss'
})
export class CheckPointDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;

  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  checkpointData?: CheckPoint;
  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxUrlLength = MAX_URL_LENGTH;

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  checkPointId?: string;
  checkPointCode?: string;
  checkPointStatusCode?: string;
  checkPointTitle?: string;
  nextWordTitle?: string;
  pushNotificationStatus: number;
  notificationTitle?: string;
  notificationMessage: string;
  iconUrl?: string;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  public context: any;

  constructor(
    private checkpointService: CheckPointService,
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

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.checkPointId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.checkPointId ?? null);
      }
    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  navItemIndexChanged(event: any) {}

  //#region ACTION
  addTitleLanguageCheckPointAction() {

    if (!this.checkPointId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.checkPointId;
    
    modalRef.componentInstance.moduleEndpoint = 'check-point/check-point-title';
  }

  addTitleLanguageNextWordAction() {

    if(!this.checkPointId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass:'modal-holder', centered: false, backdrop:'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.checkPointId;

    modalRef.componentInstance.moduleEndpoint = 'check-point/check-point-next-word-title';
  }

  addTitleLanguageCheckPointNotificationAction() {

    if (!this.checkPointId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.checkPointId;

    modalRef.componentInstance.moduleEndpoint = 'check-point/check-point-notification-title';
  }

  addTitleLanguageCheckPointNotificationMessageAction(){

    if (!this.checkPointId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop:'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.checkPointId;

    modalRef.componentInstance.moduleEndpoint = 'check-point/check-point-notification-message';
  }

  newAction(event: any) { }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVCHP"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLCHP"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.checkpointData);
    }
  }
  //#endregion ACTION

  params() {

    return {

      checkPointId: this.checkPointId,
      checkPointCode: this.checkPointCode,
      checkPointStatusCode: this.checkPointStatusCode,
      checkPointTitle: this.checkPointTitle,
      nextWordTitle: this.nextWordTitle,
      pushNotificationStatus: this.pushNotificationStatus ? 1 : 0,
      notificationTitle: this.notificationTitle,
      notificationMessage: this.notificationMessage,
      iconUrl: this.iconUrl,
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

      this.checkpointService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.checkPointId ?? null, this.operationStatus);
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

  loadDetail(checkPointId: string, status: number = 0) {

    if (checkPointId) {

      this.spinner.show();

      this.checkpointService.loadDetail({ checkPointId: checkPointId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.checkpointData = res.payload;
            this.passData(this.checkpointData);

            if (status == 1 && this.checkPointCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-CHECKPOINT', this.tabMenuService.checkpoint(this.checkPointId, this.checkPointTitle ?? this.checkPointCode, this.checkpointData));
            }
          }

          this.spinner.hide();

        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation fail');
          this.spinner.hide();
        }
      });
    }
  }
  passData(res: CheckPoint){

    this.checkPointId = res.checkPointId;
    this.checkPointCode = res.checkPointCode;
    this.checkPointStatusCode = res.checkPointStatusCode;
    this.checkPointTitle = res.checkPointTitle;
    this.nextWordTitle = res.nextWordTitle;
    this.pushNotificationStatus = res.pushNotificationStatus;
    this.notificationTitle = res.notificationTitle;
    this.notificationMessage = res.notificationMessage;
    this.iconUrl = res.iconUrl;

    this.enableStatus = res.enableStatus == 1? true : false;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;

    this.createdBy = res.createdBy ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.saved = false;
  }
}
