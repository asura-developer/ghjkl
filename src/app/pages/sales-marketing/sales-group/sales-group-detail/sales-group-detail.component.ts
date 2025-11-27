import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { SalesGroup } from 'src/app/data/models/sales-group.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { SalesGroupService } from '../sales-group.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { MAX_CODE_LENGTH, MAX_TITLE_LENGTH, MAX_URL_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { PermissionService } from 'src/app/data/services/permission.service';

@Component({
  selector: 'app-sales-group-detail',
  templateUrl: './sales-group-detail.component.html',
  styleUrl: './sales-group-detail.component.scss'
})
export class SalesGroupDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;

  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  salesGroupData?: SalesGroup;

  maxCodeLength = MAX_CODE_LENGTH
  maxTitleLength = MAX_TITLE_LENGTH
  maxUrlLength = MAX_URL_LENGTH

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  salesGroupId?: string;
  salesGroupCode?: string;
  salesGroupTitle?: string;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  public context: any;

  constructor(
    private salesGroupService: SalesGroupService,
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

      if (this.mainData.data.salesGroupId ?? null) { // LOAD DETAIL

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.salesGroupId ?? null);
      }
    } else { // NEW

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  navItemIndexChanged(event: any) {}

  //#region ACTION
  addTitleLanguageSalesGroupTitleAction() {

    if (!this.salesGroupId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.salesGroupId;
    modalRef.componentInstance.moduleEndpoint = 'sales-group/sales-group-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWSLG"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.salesGroup());
	}

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVSLG"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLSLG"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.salesGroupData);
    }
  }
  //#endregion ACTION

  params(){

    return {
      salesGroupId: this.salesGroupId,
      salesGroupCode: this.salesGroupCode,
      salesGroupTitle: this.salesGroupTitle,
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

      this.salesGroupService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.salesGroupId ?? null, this.operationStatus);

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

  loadDetail(salesGroupId: string, status: number = 0) {

    if (salesGroupId) {

      this.spinner.show();

      this.salesGroupService.loadDetail({ salesGroupId: salesGroupId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.salesGroupData = res.payload;
            this.passData(this.salesGroupData);

            if (status == 1 && this.salesGroupCode) {
              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-SALES-GROUP', this.tabMenuService.salesGroup(this.salesGroupId, this.salesGroupTitle ?? this.salesGroupCode, this.salesGroupData));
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

  passData(res: SalesGroup){

    this.salesGroupId = res.salesGroupId;
    this.salesGroupCode = res.salesGroupCode;
    this.salesGroupTitle = res.salesGroupTitle;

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
