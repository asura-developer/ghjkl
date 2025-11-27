import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { Commodity } from 'src/app/data/models/commodity.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { CommodityService } from '../commodity.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { CommodityTypeSelection } from 'src/app/data/models/commodity-type.model';
import { CommodityTypeService } from '../../commodityType/commodity-type.service';
import { debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap } from 'rxjs';
import { CommodityTypeModalComponent } from '../../commodityType/commodity-type-modal/commodity-type-modal.component';
import { MAX_CODE_LENGTH, MAX_TITLE_LENGTH, MAX_URL_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { PermissionService } from 'src/app/data/services/permission.service';

@Component({
  selector: 'app-commodity-detail',
  templateUrl: './commodity-detail.component.html',
  styleUrl: './commodity-detail.component.scss'
})
export class CommodityDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;

  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  commodityData?: Commodity;
  
  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxUrlLength = MAX_URL_LENGTH;

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  isActiveNavRoleFunction: boolean;
  filteredPlatformSelectionOption: any[];

  commodityId?: string;
  commodityCode?: string;
  commodityTitle?: string;
  commodityIconUrl?: string;

  commodityType: CommodityTypeSelection;
	commodityTypeId: string;
	commodityTypeTypeaheadSearching =  false;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  public context: any;

  constructor(
    private commodityTypeService: CommodityTypeService,
    private commodityService: CommodityService,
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

      if (this.mainData.data.commodityId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.commodityId ?? null);
      }

    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  // #region CommodityType
	resetCommodityTypeSelection() {

		this.commodityType = {};
		this.commodityTypeId = null;
		this.selectItemCommodityTypeChanged(null);
	}

	typeaheadSetCommodityType: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
		debounceTime(500),
		distinctUntilChanged(),
		tap(() => this.commodityTypeTypeaheadSearching = true),
		switchMap((term) => {

			if(term.trim() === '') {

				this.commodityTypeTypeaheadSearching = false;

				return of([]);
			}

			return term.trim().length > 0 ? this.commodityTypeService.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
		}),
		tap(() => this.commodityTypeTypeaheadSearching = false),
	);

	selectItemCommodityTypeChanged(result: any) {

		const selectedCommodityType: CommodityTypeSelection = result?.item;

		this.setCommodityType(selectedCommodityType ?? {});

		this.commodityTypeId = selectedCommodityType && selectedCommodityType.commodityTypeId ? selectedCommodityType.commodityTypeId : undefined;
	}

	focusoutCommodityType() { this.refillCommodityType(); }

	refillCommodityType() {

		let companySystemModule = this.commodityType ?? {};
		this.commodityType = {};

		setTimeout(() => { this.commodityType = companySystemModule });
	}

	buttonSelectCommodityTypeClicked() {

		const modalRef = this.modalService.open(CommodityTypeModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

		modalRef.componentInstance.excludeIds = this.commodityTypeId ? [this.commodityTypeId] : null;
		modalRef.result.then((result) => {

			let commodityType: CommodityTypeSelection = result?.commodityType ?? null;

			if (commodityType && commodityType?.commodityTypeId) {

				this.setCommodityType(commodityType);

				this.commodityTypeId = commodityType?.commodityTypeId;
			}
		}, () => {});
	}

	setCommodityType(commodityType: CommodityTypeSelection) {

		commodityType && this.commodityType?.commodityTypeId != commodityType?.commodityTypeId ? this.commodityType = commodityType ?? {} : this.refillCommodityType();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
	}
	// #region CommodityType

  navItemIndexChanged(event: any) {

    switch (event.nextId) {

      case 2:
        if (!this.isActiveNavRoleFunction && this.commodityId) {
          this.isActiveNavRoleFunction = true;
        }
        break
      default: break;
    }
  }

  addTitleLanguageAction() {

    if (!this.commodityId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.commodityId;
    modalRef.componentInstance.moduleEndpoint = 'commodity/commodity-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWCMD"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.commodity());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVCMD"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLCMD"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.commodityData);
    }
  }

  params() {

    return {
      commodityId: this.commodityId,
      commodityCode: this.commodityCode,
      commodityIconUrl: this.commodityIconUrl,
      commodityTitle: this.commodityTitle,
      commodityTypeId: this.commodityType.commodityTypeId ?? null,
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

      this.commodityService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.commodityId ?? null, this.operationStatus);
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

  loadDetail(commodityId: string, status: number = 0) {

    if (commodityId) {

      this.spinner.show();

      this.commodityService.loadDetail({ commodityId: commodityId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.commodityData = res.payload;
            this.passData(this.commodityData);

            if (status == 1 && this.commodityCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-COMMODITY', this.tabMenuService.commodity(this.commodityId, this.commodityTitle ?? this.commodityCode, this.commodityData));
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

  passData(res: Commodity) {

    this.commodityId = res.commodityId ?? null;
    this.commodityCode = res.commodityCode ?? null;
    this.commodityTitle = res.commodityTitle ?? null;
    this.commodityIconUrl = res.commodityIconUrl ?? null;

    this.commodityType = res.commodityType ?? {};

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
