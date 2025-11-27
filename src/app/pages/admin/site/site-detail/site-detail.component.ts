import { Component, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { MAX_CODE_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_PHONE_LENGTH, MAX_TITLE_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { UserAuthSelection } from 'src/app/data/models/user-auth.model';
import { SiteService } from '../site.service';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { SharedPreference } from 'src/app/core/storages/shared-preference';
import { SubCompanySelection } from 'src/app/data/models/company.model';
import { SubCompanyService } from '../../sub-company/sub-company.service';
import { debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap } from 'rxjs';
import { SubCompanyModalComponent } from '../../sub-company/sub-company-modal/sub-company-modal.component';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';
import { ResponseError } from 'src/app/core/helpers/response-error';
import { GmtTimezoneSelection } from 'src/app/data/models/timezone.model';
import { CommuneSelection, CountrySelection, DistrictSelection, LocationSelection, ProvinceSelection, VillageSelection } from 'src/app/data/models/location.model';
import { GmtTimezoneModalComponent } from '../../timezone/gmt-timezone-modal/gmt-timezone-modal.component';
import { CommuneModalComponent } from 'src/app/pages/app/location/commune-modal/commune-modal.component';
import { DistrictModalComponent } from 'src/app/pages/app/location/district-modal/district-modal.component';
import { ProvinceModalComponent } from 'src/app/pages/app/location/province-modal/province-modal.component';
import { CountryModalComponent } from 'src/app/pages/app/location/country-modal/country-modal.component';
import { LocationService } from 'src/app/pages/app/location/location.service';
import { TimezoneService } from '../../timezone/timezone.service';
import { CompanySiteTypeSelection } from 'src/app/data/models/site.model';
import { CompanySiteTypeService } from '../../company-site-type/company-site-type.service';
import { CompanySiteTypeModalComponent } from '../../company-site-type/company-site-type-modal/company-site-type-modal.component';
import { BranchSelection } from 'src/app/data/models/branch.model';
import { CompanyBranchService } from '../../company-branch/company-branch.service';
import { CompanyBranchModalComponent } from '../../company-branch/company-branch-modal/company-branch-modal.component';
import { PermissionService } from 'src/app/data/services/permission.service';
import { VillageModalComponent } from 'src/app/pages/app/location/village-modal/village-modal.component';
import { LocationSelectModalComponent } from 'src/app/pages/app/location/location-select-modal/location-select-modal.component';

@Component({
  selector: 'app-site-detail',
  templateUrl: './site-detail.component.html',
  styleUrl: './site-detail.component.scss'
})
export class SiteDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  auth = SharedPreference.getAuth();
  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  siteData?: any;

  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxPhoneLength = MAX_PHONE_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;

  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;

  isActiveNavRoleFunction: boolean;
  filteredPlatformSelectionOption: any[];
  isTabAddressActive: boolean = false;

  siteId?: string;
  siteCode?: string;
  siteTitle?: string;
  siteAddress?: string;
  contactPerson?: string;
  contactPhone?: string;
  mapLocation?: string;
  postalCode?: string;

  // Typeahead
  subCompanyId: string;
  subCompany: SubCompanySelection = this.auth.homeBranch?.subCompany ?? {};
  subCompanyTypeaheadSearching =  false;

  branchId: string;
  branch: BranchSelection = {};
  branchTypeaheadSearching = false;

  companySiteTypeId: string;
  companySiteType: CompanySiteTypeSelection = {};
  companySiteTypeTypeaheadSearching = false;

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

  gmtTimezoneId: string;
  gmtTimezone: GmtTimezoneSelection = {};
  gmtTimezoneTypeaheadSearching = false;

  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;

  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  public context: any;

  constructor(
    private siteService: SiteService,
    private subCompanyService: SubCompanyService,
    private branchService: CompanyBranchService,
    private companySiteTypeService: CompanySiteTypeService,
    private locationService: LocationService,
    private timezoneService: TimezoneService,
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

      if (this.mainData.data.siteId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.siteId ?? null);
      }

    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }

  //#region subCompanyTypeaheadSearching
  resetSubCompanySelection() {

    this.subCompany = {};
    this.subCompanyId = null;
    this.selectItemSubCompanyChanged(null);
  }

  selectItemSubCompanyChanged(result: any) {
    const selectedSubCompany = result?.item;
    this.setSubCompany(selectedSubCompany ?? {});
    this.subCompanyId = selectedSubCompany && selectedSubCompany.subCompanyId ? selectedSubCompany.subCompanyId : undefined;
  }

  typeAheadSetSubCompany: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.subCompanyTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === ''){

        this.subCompanyTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.subCompanyService.loadModalDataTypeahead({ search: term.trim() }) : [];
    }),
    tap(() => this.subCompanyTypeaheadSearching = false),
  );

  focusoutSubCompany() {this.refillSubCompany(); }

  refillSubCompany() {
    let subCompany = this.subCompany ?? {};
    this.subCompany = {};
    setTimeout(() => { this.subCompany = subCompany; });
  }

  buttonSelectSubCompanyClicked() {

    const modalRef = this.modalService.open(SubCompanyModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedSubCompany = result?.subCompany;

      if (selectedSubCompany && selectedSubCompany.subCompanyId) {

        this.setSubCompany(selectedSubCompany);

        this.subCompanyId = selectedSubCompany.subCompanyId;
      }

    }, () => {});
  }

  setSubCompany(subCompany: SubCompanySelection){

    subCompany && this.subCompany.subCompanyId != subCompany.subCompanyId ? this.subCompany = subCompany ?? {} : this.refillSubCompany();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion subCompanyTypeaheadSearching

  //#region branchTypeaheadSearching
  resetBranchSelection() {

    this.branchId = null;
    this.branch = {};
    this.selectItemBranchChanged(null);
  }

  typeaheadSetBranch: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.branchTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === ''){

        this.branchTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.branchService.loadModalDataTypeahead({ search: term.trim() }) : [];
    }),
    tap(() => this.branchTypeaheadSearching = false),
  );

  selectItemBranchChanged(result:any) {

    const selectedCompanyBranch = result?.item;
    this.setBranch(selectedCompanyBranch ?? {});
    this.branchId = selectedCompanyBranch && selectedCompanyBranch.companyBranchId ? selectedCompanyBranch.companyBranchId : undefined;
  }

  focusoutCompanyBranch() {this.refillBranch(); }

  refillBranch() {

    let companyBranch = this.branch ??{};
    this.branch = {};
    setTimeout(() => { this.branch = companyBranch;});
  }

  buttonSelectBranchClicked() {

    const modalRef = this.modalService.open(CompanyBranchModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedCompanyBranch = result?.branch;

      if (selectedCompanyBranch && selectedCompanyBranch.branchId) {

        this.setBranch(selectedCompanyBranch);

        this.branchId = selectedCompanyBranch.branchId;
      }
    }, () => {});
  }

  setBranch(companyBranch: BranchSelection) {

    companyBranch && this.branch.branchId!= companyBranch.branchId ? this.branch = companyBranch?? {} : this.refillBranch();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion branchTypeaheadSearching

  //#region companySiteTypeaheadSearching
  resetCompanySiteTypeSelection() {

    this.companySiteType = {};
    this.companySiteTypeId = null;
    this.selectItemCompanySiteTypeChanged(null);
  }

  selectItemCompanySiteTypeChanged(result: any) {

    const selectedCompanySiteType: CompanySiteTypeSelection = result?.item;
    this.setCompanySiteType(selectedCompanySiteType ?? {});
    this.companySiteTypeId = selectedCompanySiteType && selectedCompanySiteType.companySiteTypeId ? selectedCompanySiteType.companySiteTypeId : undefined;
  }

  typeaheadSetCompanySiteType: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.companySiteTypeTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === ''){

        this.companySiteTypeTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.companySiteTypeService.loadModalDataTypeahead({ search: term.trim() }) : [];
    }),
    tap(() => this.companySiteTypeTypeaheadSearching = false),
  );

  focusoutCompanySiteType() {this.refillCompanySiteType(); }

  refillCompanySiteType() {

    let companySiteType = this.companySiteType ?? {};
    this.companySiteType = {};
    setTimeout(() => { this.companySiteType = companySiteType; });
  }

  buttonSelectCompanySiteTypeClicked() {

    const modalRef = this.modalService.open(CompanySiteTypeModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedCompanySiteType: CompanySiteTypeSelection = result?.companySiteType;

      if (selectedCompanySiteType && selectedCompanySiteType.companySiteTypeId) {

        this.setCompanySiteType(selectedCompanySiteType);

        this.companySiteTypeId = selectedCompanySiteType.companySiteTypeId;
      }

    }, () => {});
  }

  setCompanySiteType(companySiteType: CompanySiteTypeSelection) {

    companySiteType && this.companySiteType.companySiteTypeId != companySiteType.companySiteTypeId ? this.companySiteType = companySiteType ?? {} : this.refillCompanySiteType();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  //#endregion companySiteTypeaheadSearching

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

  typeaheadSetCountry: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.countryTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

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

    }, () => {});
  }

  setCountry(country: CountrySelection) {

    country && this.country.countryId != country.countryId ? this.country = country ?? {} : this.refillCountry();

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

  typeaheadSetProvince: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.provinceTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.provinceTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), countryIds: this.country.countryId ? [this.country.countryId] : [], excludeProvinceIds: this.province.provinceId ? [this.province.provinceId] : [] };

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

    modalRef.componentInstance.countryIds = this.country.countryId ? [this.country.countryId] : [];
    modalRef.componentInstance.excludeProvinceIds = this.province.provinceId ? [this.province.provinceId] : [];
    modalRef.result.then((result) => {

      const selectedProvince: ProvinceSelection = result?.province;

      if (selectedProvince && selectedProvince.provinceId) {

        this.setProvince(selectedProvince);

        this.provinceId = selectedProvince.provinceId;
      }

    }, () => {});
  }

  setProvince(province: ProvinceSelection): void {

    province && this.province.provinceId != province.provinceId ? this.province = province ?? {} : this.refillProvince();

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

  typeaheadSetDistrict: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.districtTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.districtTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), provinceIds: this.province.provinceId ? [this.province.provinceId]: [], excludeDistrictIds: this.district.districtId ? [this.district.districtId] : [] };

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

    modalRef.componentInstance.provinceIds = this.province.provinceId ? [this.province.provinceId] : [];
    modalRef.componentInstance.excludeDistrictIds = this.district.districtId ? [this.district.districtId] : [];
    modalRef.result.then((result) => {

      const selectedDistrict: DistrictSelection = result?.district;

      if (selectedDistrict && selectedDistrict.districtId) {

        this.setDistrict(selectedDistrict);

        this.districtId = selectedDistrict.districtId;
      }

    }, () => {});
  }

  setDistrict(district: DistrictSelection): void {

    district && this.district.districtId != district.districtId ? this.district = district ?? {} : this.refillDistrict();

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

  typeaheadSetCommune: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.communeTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.communeTypeaheadSearching = false;

        return of([]);
      }
      const params = { search: term.trim(), districtIds: this.district.districtId ? [this.district.districtId] : [], excludeCommuneIds: this.commune.communeId ? [this.commune.communeId] : [] };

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

    modalRef.componentInstance.districtIds = this.district.districtId ? [this.district.districtId] : [];
    modalRef.componentInstance.excludeCommuneIds = this.commune.communeId ? [this.commune.communeId] : [];
    modalRef.result.then((result) => {

      const selectedCommune: CommuneSelection = result?.commune;

      if (selectedCommune && selectedCommune.communeId) {

        this.setCommune(selectedCommune);

        this.communeId = selectedCommune.communeId;
      }

    }, () => {});
  }

  setCommune(commune: CommuneSelection): void {

    commune && this.commune.communeId != commune.communeId ? this.commune = commune ?? {} : this.refillCommune();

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
      const params = { search: term.trim(), communeIds: this.commune?.communeId ? [this.commune.communeId] : [], excludeVillageIds: this.village.villageId ? [this.village.villageId] : [] };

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

  // #region GmtTimezoneTypeahead
  resetGmtTimezoneSelection(): void {

    this.gmtTimezoneId = null;
    this.gmtTimezone = {};
    this.selectItemGmtTimezoneChanged(null);
  }

  typeaheadSetGmtTimezone: OperatorFunction<string,readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.gmtTimezoneTypeaheadSearching = true),
    switchMap((term) => {

      if(term.trim() === '') {

        this.gmtTimezoneTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.timezoneService.loadGmtModalDataTypeahead({ search: term.trim() }, 1, 5) : [];
    }),
    tap(() => this.gmtTimezoneTypeaheadSearching = false),
  );

  selectItemGmtTimezoneChanged(result: any) {

    const selectedGmtTimezone: GmtTimezoneSelection = result?.item;
    this.setGmtTimezone(selectedGmtTimezone ?? {});
    this.gmtTimezoneId = selectedGmtTimezone && selectedGmtTimezone.gmtTimezoneId ? selectedGmtTimezone.gmtTimezoneId : undefined;
  }

  focusoutGmtTimezone(): void { this.refillGmtTimezone(); }

  refillGmtTimezone(): void {

    const gmtTimezone: GmtTimezoneSelection = this.gmtTimezone ?? {};
    this.gmtTimezone = {};
    setTimeout(() => { this.gmtTimezone = gmtTimezone; });
  }

  buttonSelectGmtTimezoneClicked(): void {

    const modalRef = this.modalService.open(GmtTimezoneModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.result.then((result) => {

      const selectedGmtTimezone: GmtTimezoneSelection = result?.gmtTimezone;

      if (selectedGmtTimezone && selectedGmtTimezone.gmtTimezoneId) {

        this.setGmtTimezone(selectedGmtTimezone);
        this.gmtTimezoneId = selectedGmtTimezone.gmtTimezoneId;
      }

    }, () => {});
  }

  setGmtTimezone(gmtTimezone: GmtTimezoneSelection): void {

    gmtTimezone && this.gmtTimezone?.gmtTimezoneId != gmtTimezone?.gmtTimezoneId ? this.gmtTimezone = gmtTimezone ?? {} : this.refillGmtTimezone();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
  // #endregion GmtTimezoneTypeahead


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

  navItemIndexChanged(event: any) {

    this.isTabAddressActive = event.nextId === 2;
  }

  addTitleLanguageAction() {

    if (!this.siteId) return;

    const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

    modalRef.componentInstance.parentId = this.siteId;
    modalRef.componentInstance.moduleEndpoint = 'site/site-title';
  }

  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWSIT"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.site());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVSIT"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLSIT"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.siteData);
    }
  }

  params() {

    const [latitude, longitude] = this.mapLocation?.split(',') || [];

    return {

      siteId: this.siteId ?? null,
      subCompanyId: this.subCompany.subCompanyId ?? null,
      branchId: this.branch.branchId ?? null,
      companySiteTypeId: this.companySiteType.companySiteTypeId ?? null,
      countryId: this.country.countryId,
      provinceId: this.province.provinceId,
      districtId: this.district.districtId,
      communeId: this.commune.communeId,
      siteCode: this.siteCode,
      siteTitle: this.siteTitle,
      postalCode: this.postalCode,
      contactPerson: this.contactPerson ?? null,
      contactPhone: this.contactPhone ?? null,
      timezone: this.gmtTimezone.timezone,
      latitude:  Number(latitude?.trim()) || null,
      longitude: Number(longitude?.trim()) || null,
      siteAddress: this.siteAddress,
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

      this.siteService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;

            this.loadDetail(res.payload.siteId ?? null, this.operationStatus);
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

  loadDetail(siteId: string, status: number = 0) {

    if (siteId) {

      this.spinner.show();

      this.siteService.loadDetail({ siteId: siteId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.siteData = res.payload;
            this.passData(this.siteData);

            if (status == 1 && this.siteCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-SITE', this.tabMenuService.site(this.siteId, this.siteTitle ?? this.siteCode, this.siteData));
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

    this.siteId = res.siteId ?? null;
    this.siteCode = res.siteCode ?? null;
    this.siteTitle = res.siteTitle ?? null;

    this.subCompany = res.subCompany ?? {};
    this.branch = res.branch ?? {};
    this.companySiteType = res.companySiteType ?? {};
    this.gmtTimezone = res?.gmtTimezone ?? null;
    this.country = res?.country ?? {};
    this.province = res?.province ?? {};
    this.district = res?.district ?? {};
    this.commune = res?.commune ?? {};

    this.contactPerson = res?.contactPerson ?? null;
    this.contactPhone = res?.contactPhone ?? null;
    this.postalCode = res?.postalCode ?? null;
    this.mapLocation = res?.latitude && res?.longitude ? `${res?.latitude}, ${res?.longitude}` : null;
    this.siteAddress = res?.siteAddress ?? null;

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
