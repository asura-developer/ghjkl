import { DatePipe } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { MAX_CODE_LENGTH, MAX_TITLE_LENGTH, MAX_URL_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { FreightCard } from 'src/app/data/models/freight-card';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { PermissionService } from 'src/app/data/services/permission.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { FreightCardService } from '../freight-card.service';

@Component({
  selector: 'app-freight-card-detail',
  templateUrl: './freight-card-detail.component.html',
  styleUrl: './freight-card-detail.component.scss'
})
export class FreightCardDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  
  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  freightCardData?: FreightCard;

  maxCodeLength = MAX_CODE_LENGTH
  maxTitleLength = MAX_TITLE_LENGTH
  maxUrlLength = MAX_URL_LENGTH

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  freightCardId?: string;
  freightCardCode?: string;
  freightCardTitle?: string;
  copyStatus?: number;
  copyFreightCardId?: string;
  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  public context: any;

  constructor(
    private freightCardService: FreightCardService,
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

    if (this.mainData && this.mainData.data) { // OPERATION

      if (this.mainData.data.freightCardId ?? null) { // LOAD DETAIL

        if (this.mainData.data.copyStatus && this.mainData.data.copyFreightCardId) {

          this.operationStatus = 1;
          
          this.allowedEdit = true;
          this.notAllowEdit = true;

          this.passDataCopy(this.mainData.data);
        
        } else {

          this.operationStatus = 2;
          this.loadDetail(this.mainData.data.freightCardId);
        }
      }

    } else { // NEW

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  navItemIndexChanged(event: any) {}

  //#region ACTION
  addTitleLanguageFreightCardTitleAction() {

    if (!this.freightCardId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.freightCardId;
    modalRef.componentInstance.moduleEndpoint = 'freight-card/freight-card-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWFRC"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.freightCard());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVFRC"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLFRC"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.freightCardData);
    }
  }
  //#endregion ACTION

  params(){

    return {
      
      freightCardId: this.freightCardId,
      copyStatus: this.copyStatus,
      copyFreightCardId: this.copyFreightCardId,
      freightCardCode: this.freightCardCode,
      freightCardTitle: this.freightCardTitle,
      activeAt: this.datePipe.transform(this.activeAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      expireAt: this.datePipe.transform(this.expireAt, 'yyyy-MM-dd HH:mm:ss') ?? null,
      enableStatus: this.enableStatus ? 1 : 0,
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

      this.freightCardService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.freightCardId ?? null, this.operationStatus);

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

  loadDetail(freightCardId: string, status: number = 0) {

    if (freightCardId) {

      this.spinner.show();

      this.freightCardService.loadDetail({ freightCardId: freightCardId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.freightCardData = res.payload;
            this.passData(this.freightCardData);

            if (status == 1 && this.freightCardCode) {
              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-FREIGHT-CARD', this.tabMenuService.freightCard(this.freightCardId, this.freightCardTitle ?? this.freightCardCode, this.freightCardData));
            }
          }

          this.spinner.hide();

        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation fail');
          this.saveSubmitted = false;
          this.spinner.hide();
        }
      });
    }
  }

  passDataCopy(res: FreightCard) {
    
    this.freightCardId = res.freightCardId;
    this.copyStatus = res.copyStatus;
    this.copyFreightCardId = res.copyFreightCardId;
    this.freightCardCode = res.freightCardCode ?? null;
    this.freightCardTitle = res.freightCardTitle ?? null;

    this.enableStatus = res.enableStatus == 1 ? true : false;
  }

  passData(res: FreightCard){

    this.freightCardId = res.freightCardId;
    this.freightCardCode = res.freightCardCode;
    this.freightCardTitle = res.freightCardTitle;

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
