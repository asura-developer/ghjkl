import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { MAX_CODE_LENGTH, MAX_TITLE_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { CommuneSelection, CountrySelection, DistrictSelection, ProvinceSelection, Village } from 'src/app/data/models/location.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { LocationService } from '../location.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { PermissionService } from 'src/app/data/services/permission.service';
import { debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap } from 'rxjs';
import { CountryModalComponent } from '../country-modal/country-modal.component';
import { ProvinceModalComponent } from '../province-modal/province-modal.component';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { CommuneModalComponent } from '../commune-modal/commune-modal.component';
import { DistrictModalComponent } from '../district-modal/district-modal.component';

@Component({
  selector: 'app-village-detail',
  templateUrl: './village-detail.component.html',
  styleUrl: './village-detail.component.scss'
})
export class VillageDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  villageData?: Village;
  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  villageId?: string;
  villageCode?: string;
  villageShortCode?: string;
  villageTitle?: string;
  villageTitleNative?: string;
  villageTitleGoogle?: string;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;
  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;
  isActiveNavRoleFunction: boolean;

  countryId: string;
  country: CountrySelection = {};
  countryTypeaheadSearching = false;

  provinceId: string;
  province: ProvinceSelection = {};
  provinceTypeaheadSearching = false;

  districtId: string;
  district: DistrictSelection = {};
  districtTypeaheadSearching = false;

  communeId: string;
  commune: CommuneSelection = {};
  communeTypeaheadSearching = false;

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

      if (this.mainData.data.villageId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.villageId ?? null);
      }

    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;
      
      this.notAllowEdit = true;
    }
  }

  // #region CountryTypeahead
  resetCountrySelection(): void {

    this.countryId = null;
    this.country = {};
    this.selectItemCountryChanged(null);
  }

  typeaheadSetCountry: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.countryTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.countryTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), excludeCountryIds: this.country.countryId ? [this.country.countryId] : [] };

      return term.trim().length > 0 ? this.locationService.loadCountryTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.countryTypeaheadSearching = false),
  );

  selectItemCountryChanged(result: any) {

    const selectedCountry: CountrySelection = result?.item;

    this.setCountry(selectedCountry ?? {});

    this.countryId = selectedCountry && selectedCountry.countryId ? selectedCountry.countryId : undefined;
  }

  focusoutCountry() { this.refillCountry(); }

  refillCountry() {

    let country = this.country ?? {};
    this.country = {};
    setTimeout(() => { this.country = country; });
  }

  buttonSelectCountryClicked() {

    const modalRef = this.modalService.open(CountryModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.excludeCountryIds = this.country.countryId ? [this.country.countryId] : [];
    modalRef.result.then((result) => {

      const country: CountrySelection = result?.country;
      const selectedCountry: CountrySelection = country;

      if (selectedCountry && selectedCountry.countryId) {

        this.setCountry(selectedCountry);

        this.countryId = selectedCountry.countryId;
      }

    }, () => { });
  }

  setCountry(country: CountrySelection) {

    if (country && this.country.countryId != country.countryId) {

      this.country = country ?? {};

    } else {

      this.refillCountry();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion CountryTypeahead

  // #region ProvinceTypeahead
  resetProvinceSelection(): void {

    this.provinceId = null;
    this.province = {};
    this.selectItemProvinceChanged(null);
  }

  typeaheadSetProvince: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.provinceTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.provinceTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), countryIds: this.country.countryId ? [this.country.countryId] : [] };

      return term.trim().length > 0 ? this.locationService.loadProvinceTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.provinceTypeaheadSearching = false),
  );

  selectItemProvinceChanged(result: any) {

    const selectedProvince: ProvinceSelection = result?.item;

    this.setProvince(selectedProvince ?? {});

    this.provinceId = selectedProvince && selectedProvince.provinceId ? selectedProvince.provinceId : undefined;
  }

  focusoutProvince(): void { this.refillProvince(); }

  refillProvince(): void {

    let province = this.province ?? {};
    this.province = {};
    setTimeout(() => { this.province = province; });
  }

  buttonSelectProvinceClicked(): void {

    const modalRef = this.modalService.open(ProvinceModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.countryIds = this.country?.countryId ? [this.country.countryId] : [];
    modalRef.componentInstance.excludeProvinceIds = this.province.provinceId ? [this.province.provinceId] : [];
    modalRef.result.then((result) => {

      const selectedProvince: ProvinceSelection = result?.province;

      if (selectedProvince && selectedProvince.provinceId) {

        this.setProvince(selectedProvince);

        this.provinceId = selectedProvince.provinceId;
      }

    }, () => { });
  }

  setProvince(province: ProvinceSelection): void {

    if (province && this.province.provinceId != province.provinceId) {

      this.province = province ?? {};

    } else {

      this.refillProvince();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion ProvinceTypeahead

  // #region DistrictTypeahead
  resetDistrictSelection(): void {

    this.districtId = null;
    this.district = {};
    this.selectItemDistrictChanged(null);
    this.resetCommuneSelection();
  }

  typeaheadSetDistrict: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.districtTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.districtTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), provinceIds: this.province?.provinceId ? [this.province.provinceId] : [] };

      return term.trim().length > 0 ? this.locationService.loadDistrictTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.districtTypeaheadSearching = false),
  );

  selectItemDistrictChanged(result: any) {

    const selectedDistrict: DistrictSelection = result?.item;

    this.setDistrict(selectedDistrict ?? {});

    this.districtId = selectedDistrict && selectedDistrict.districtId ? selectedDistrict.districtId : undefined;
  }

  focusoutDistrict(): void { this.refillDistrict(); }

  refillDistrict(): void {

    let district = this.district ?? {};
    this.district = {};
    setTimeout(() => { this.district = district; });
  }

  buttonSelectDistrictClicked(): void {

    const modalRef = this.modalService.open(DistrictModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.provinceIds = this.province?.provinceId ? [this.province.provinceId] : [];
    modalRef.componentInstance.excludeDistrictIds = this.district.districtId ? [this.district.districtId] : [];
    modalRef.result.then((result) => {

      const selectedDistrict: DistrictSelection = result?.district;

      if (selectedDistrict && selectedDistrict.districtId) {

        this.setDistrict(selectedDistrict);

        this.districtId = selectedDistrict.districtId;
      }

    }, () => { });
  }

  setDistrict(district: DistrictSelection): void {

    if (district && this.district.districtId != district.districtId) {

      this.district = district ?? {};

      this.resetCommuneSelection();

    } else {

      this.refillDistrict();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion DistrictTypeahead

  // #region CommuneTypeahead
  resetCommuneSelection(): void {

    this.communeId = null;
    this.commune = {};
    this.selectItemCommuneChanged(null);
  }

  typeaheadSetCommune: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.communeTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.communeTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), districtIds: this.district?.districtId ? [this.district.districtId] : [], excludeCommuneIds: this.commune.communeId ? [this.commune.communeId] : [] };

      return term.trim().length > 0 ? this.locationService.loadCommuneTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.communeTypeaheadSearching = false),
  );

  selectItemCommuneChanged(result: any) {

    const selectedCommune: CommuneSelection = result?.item;

    this.setCommune(selectedCommune ?? {});

    this.communeId = selectedCommune && selectedCommune.communeId ? selectedCommune.communeId : undefined;
  }

  focusoutCommune(): void { this.refillCommune(); }

  refillCommune(): void {

    const commune: CommuneSelection = this.commune ?? {};
    this.commune = {};
    setTimeout(() => { this.commune = commune; });
  }

  buttonSelectCommuneClicked(): void {

    const modalRef = this.modalService.open(CommuneModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.districtIds = this.district?.districtId ? [this.district.districtId] : [];
    modalRef.componentInstance.excludeCommuneIds = this.commune.communeId ? [this.commune.communeId] : [];
    modalRef.result.then((result) => {

      const selectedCommune: CommuneSelection = result?.commune;

      if (selectedCommune && selectedCommune.communeId) {

        this.setCommune(selectedCommune);

        this.communeId = selectedCommune.communeId;
      }

    }, () => { });
  }

  setCommune(commune: CommuneSelection): void {

    if (commune && this.commune.communeId != commune.communeId) {

      this.commune = commune ?? {};

    } else {

      this.refillCommune();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion CommuneTypeahead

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

    if (!this.villageId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.villageId;
    modalRef.componentInstance.moduleEndpoint = 'village/village-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWVLG"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.village());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVVLG"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLVLG"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.villageData);
    }
  }

  params() {

    return {

      communeId: this.commune.communeId ? this.commune.communeId : null,
      villageId: this.villageId ?? null,
      villageCode: this.villageCode ?? null,
      villageShortCode: this.villageShortCode ?? null,
      villageTitle: this.villageTitle ?? null,
      villageTitleNative: this.villageTitleNative ?? null,
      villageTitleGoogle: this.villageTitleGoogle ?? null,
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

      this.locationService.storeVillageData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.villageId ?? null, this.operationStatus);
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

  loadDetail(villageId: string, status: number = 0) {

    if (villageId) {

      this.spinner.show();

      this.locationService.loadVillageDetail({ villageId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.villageData = res.payload;

            this.passData(this.villageData);

            if (status == 1 && this.villageData.villageId) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-VILLAGE', this.tabMenuService.village(this.villageId, this.villageTitle ?? this.villageShortCode, this.villageData));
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

  passData(res: Village) {

    this.country = res.country ?? {};
    this.province = res.province ?? {};
    this.district = res.district ?? {};
    this.commune = res.commune ?? {};
    this.villageId = res.villageId ?? null;
    this.villageCode = res.villageCode ?? null;
    this.villageShortCode = res.villageShortCode ?? null;
    this.villageTitle = res.villageTitle ?? null;
    this.villageTitleNative = res.villageTitleNative ?? null;
    this.villageTitleGoogle = res.villageTitleGoogle ?? null;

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
