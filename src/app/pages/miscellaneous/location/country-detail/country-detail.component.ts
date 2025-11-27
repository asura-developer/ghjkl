import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { MAX_CODE_LENGTH, MAX_TITLE_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { Country } from 'src/app/data/models/location.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { LocationService } from '../location.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { PermissionService } from 'src/app/data/services/permission.service';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';

@Component({
  selector: 'app-country-detail',
  templateUrl: './country-detail.component.html',
  styleUrl: './country-detail.component.scss'
})
export class CountryDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  countryData?: Country;
  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  countryId?: string;
  countryCode?: string;
  countryShortCode?: string;
  countryTitle?: string;
  countryTitleNative?: string;
  countryTitleGoogle?: string;
  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;
  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;
  isActiveNavRoleFunction: boolean;

  public context: any;

  constructor(
    private locationService: LocationService,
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

      if (this.mainData.data.countryId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.countryId ?? null);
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
        if (!this.isActiveNavRoleFunction) {

          this.isActiveNavRoleFunction = true;
        }
        break
      default: break;
    }
  }

  addTitleLanguageAction() {

    if (!this.countryId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.countryId;
    modalRef.componentInstance.moduleEndpoint = 'country/country-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWCTR"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.country());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVCTR"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLCTR"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.countryData);
    }
  }

  params() {

    return {

      countryId: this.countryId ?? null,
      countryCode: this.countryCode ?? null,
      countryShortCode: this.countryShortCode ?? null,
      countryTitle: this.countryTitle ?? null,
      countryTitleNative: this.countryTitleNative ?? null,
      countryTitleGoogle: this.countryTitleGoogle ?? null,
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

      this.locationService.storeCountryData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.countryId ?? null, this.operationStatus);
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

  loadDetail(countryId: string, status: number = 0) {

    if (countryId) {

      this.spinner.show();

      this.locationService.loadCountryDetail({ countryId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.countryData = res.payload;

            this.passData(this.countryData);

            if (status == 1 && this.countryData.countryId) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-COUNTRY', this.tabMenuService.commodity(this.countryId, this.countryTitle ?? this.countryShortCode, this.countryData));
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

  passData(res: Country) {

    this.countryId = res.countryId ?? null;
    this.countryCode = res.countryCode ?? null;
    this.countryShortCode = res.countryShortCode ?? null;
    this.countryTitle = res.countryTitle ?? null;
    this.countryTitleNative = res.countryTitleNative ?? null;
    this.countryTitleGoogle = res.countryTitleGoogle ?? null;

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