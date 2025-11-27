import { DatePipe } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap } from 'rxjs';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { MAX_CODE_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_PHONE_LENGTH, MAX_TITLE_LENGTH, MAX_URL_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { CommuneSelection, CountrySelection, DistrictSelection, LocationSelection, ProvinceSelection, VillageSelection } from 'src/app/data/models/location.model';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { PermissionService } from 'src/app/data/services/permission.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { LocationService } from '../../location/location.service';
import { CountryModalComponent } from '../../location/country-modal/country-modal.component';
import { ProvinceModalComponent } from '../../location/province-modal/province-modal.component';
import { DistrictModalComponent } from '../../location/district-modal/district-modal.component';
import { CommuneModalComponent } from '../../location/commune-modal/commune-modal.component';
import { VillageModalComponent } from '../../location/village-modal/village-modal.component';
import { CustomerAddressService } from '../customer-address.service';
import { LocationSelectModalComponent } from '../../location/location-select-modal/location-select-modal.component';
import { CustomerSelection } from 'src/app/data/models/customer.model';
import { CustomerModalComponent } from '../../customer/customer-modal/customer-modal.component';
import { CustomerService } from '../../customer/customer.service';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';

@Component({
  selector: 'app-customer-address-detail',
  templateUrl: './customer-address-detail.component.html',
  styleUrl: './customer-address-detail.component.scss'
})
export class CustomerAddressDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  customerAddressData?: any;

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
  filteredPlatformSelectionOption: any[];

  customerAddressId?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  addressTitle?: string;
  address?: string;

  customerId: string;
  customer: CustomerSelection = {};
  customerTypeaheadSearching = false;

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

  villageId: string;
  village: VillageSelection = {};
  villageTypeaheadSearching = false;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;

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
    private locationService: LocationService,
    private customerAddressService: CustomerAddressService,
    private customerService: CustomerService
  ) {

    this.mainData = this;
    this.context = { componentParent: this };
  }

  ngOnInit(): void {

    if (this.mainData.data?.customer?.customerId) {

      this.notAllowEditCustomer = true;
      this.customer = this.mainData.data?.customer ?? {};
    }

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data?.customerAddressId ?? null) {

        this.operationStatus = 2;
        this.loadDetail(this.mainData.data?.customerAddressId ?? null);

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
  //#endregion CustomerTypeahead

  // #region CountryTypeahead
  resetCountrySelection(): void {

    this.countryId = null;
    this.country = {};
    this.selectItemCountryChanged(null);
    this.resetProvinceSelection();
    this.resetDistrictSelection();
    this.resetCommuneSelection();
    this.resetVillageSelection();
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

    modalRef.componentInstance.countryIds = this.country.countryId ? [this.country.countryId] : [];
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

      this.resetProvinceSelection();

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
    this.resetDistrictSelection();
    this.resetCommuneSelection();
    this.resetVillageSelection();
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
      const params = { search: term.trim(), countryIds: this.country?.countryId ? [this.country.countryId] : [], excludeProvinceIds: this.province.provinceId ? [this.province.provinceId] : [] };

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
      
      this.resetDistrictSelection();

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
    this.resetVillageSelection();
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
      const params = { search: term.trim(), provinceIds: this.province.provinceId ? [this.province.provinceId] : [], excludeDistrictIds: this.district.districtId ? [this.district.districtId] : [] };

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
    this.resetVillageSelection();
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

      this.resetVillageSelection();

    } else {

      this.refillCommune();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion CommuneTypeahead

  // #region VillageTypeahead
  resetVillageSelection(): void {

    this.villageId = null;
    this.village = {};
    this.selectItemVillageChanged(null);
  }

  typeaheadSetVillage: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.villageTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.villageTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), communeIds: this.commune?.communeId ? [this.commune.communeId] : [] };

      return term.trim().length > 0 ? this.locationService.loadVillageTypeaheadData(params, 1, 5) : [];
    }),
    tap(() => this.villageTypeaheadSearching = false),
  );

  selectItemVillageChanged(result: any): void {

    const selectedVillage: VillageSelection = result?.item;

    this.setVillage(selectedVillage ?? {});

    this.villageId = selectedVillage && selectedVillage.villageId ? selectedVillage.villageId : undefined;
  }

  focusoutVillage(): void { this.refillVillage(); }

  refillVillage(): void {

    const village: VillageSelection = this.village ?? {};
    this.village = {};
    setTimeout(() => { this.village = village; });
  }

  buttonSelectVillageClicked(): void {

    const modalRef = this.modalService.open(VillageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.communeIds = this.commune?.communeId ? [this.commune.communeId] : [];
    modalRef.componentInstance.excludeVillageIds = this.village.villageId ? [this.village.villageId] : [];
    modalRef.result.then((result) => {

      const selectedVillage: VillageSelection = result?.village;

      if (selectedVillage && selectedVillage.villageId) {

        this.setVillage(selectedVillage);

        this.villageId = selectedVillage.villageId;
      }

    }, () => { });
  }

  setVillage(village: VillageSelection): void {

    village && this.village.villageId !== village.villageId ? this.village = village ?? {} : this.refillVillage();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion VillageTypeahead

  navItemIndexChanged(event: any) {

    switch (event.nextId) {

      case 2:
        if (!this.isActiveNavRoleFunction && this.customerAddressId) {
          this.isActiveNavRoleFunction = true;
        }
        break
      default: break;
    }
  }

  setLocation(location: LocationSelection): void {

    this.country = location.country ?? {};
    this.province = location.province ?? {};
    this.district = location.district ?? {};
    this.commune = location.commune ?? {};
    this.village = location.village ?? {};

    this.countryId = this.country.countryId ?? null;
    this.provinceId = this.province.provinceId ?? null;
    this.districtId = this.district.districtId ?? null;
    this.communeId = this.commune.communeId ?? null;
    this.villageId = this.village.villageId ?? null;
  }

  buttonSelectLocationClicked(): void {

    const modalRef = this.modalService.open(LocationSelectModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const location = result?.location ?? {};

      this.setLocation(location);
    });
  }

  addTitleLanguageAction() {

    if (!this.customerAddressId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.customerAddressId;

    modalRef.componentInstance.moduleEndpoint = 'customer-address/customer-address-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWCAD"])) return;

		this.tabMenuService.createSideBarTabMenu(this.tabMenuService.customerAddress(this.customer.username, this.customer.customerName ?? this.customer.username, { customer: this.customer ?? {}}));
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVCAD"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLCAD"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.customerAddressData);
    }
  }

  params() {

    return {

      customerAddressId: this.customerAddressId,
      customerId: this.customer.customerId ?? null,
      contactName: this.contactName ?? null,
      contactPhone: this.contactPhone ?? null,
      contactEmail: this.contactEmail ?? null,
      addressTitle: this.addressTitle ?? null,
      address: this.address ?? null,
      countryId: this.country?.countryId ?? null,
      provinceId: this.province?.provinceId ?? null,
      districtId: this.district?.districtId ?? null,
      communeId: this.commune?.communeId ?? null,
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

      this.customerAddressService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.customerAddressId ?? null, this.operationStatus);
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

  loadDetail(customerAddressId: string, status: number = 0) {

    if (customerAddressId) {

      this.spinner.show();

      this.customerAddressService.loadDetail({ customerAddressId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.customerAddressData = res.payload;

            this.passData(this.customerAddressData);

            if (status == 1 && this.contactName) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu(this.customer.username, this.tabMenuService.customerAddress(res.payload.customerAddressId, res.payload.contactName ?? res.payload.contactPhone, this.customerAddressData));
            }

            this.spinner.hide();
          }
        },
        error: (err: ResponseError) => {

          this.spinner.hide();
        }
      });
    }
  }

  passData(res: any) {

    this.customerAddressId = res.customerAddressId ?? null;
    this.contactName = res.contactName ?? null;
    this.contactPhone = res.contactPhone ?? null;
    this.contactEmail = res.contactEmail ?? null;
    this.addressTitle = res.addressTitle ?? null;
    this.address = res.address ?? null;
    this.country = res.country ?? {};
    this.province = res.province ?? {};
    this.district = res.district ?? {};
    this.commune = res.commune ?? {};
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
