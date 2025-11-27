import {Component, ViewChild} from '@angular/core';
import {FormGroupDirective} from '@angular/forms';
import {
  MAX_CODE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_PHONE_LENGTH,
  MAX_TITLE_LENGTH
} from 'src/app/data/models/constants/app-default-value.const';
import {
  CommuneSelection,
  CountrySelection,
  DistrictSelection,
  LocationSelection,
  ProvinceSelection,
  VillageSelection
} from 'src/app/data/models/location.model';
import {UserAuthSelection} from 'src/app/data/models/user-auth.model';
import {AgentService} from '../agent.service';
import {LocationService} from '../../location/location.service';
import {TabMenuService} from 'src/app/data/services/tab-menu.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {DatePipe} from '@angular/common';
import {PermissionService} from 'src/app/data/services/permission.service';
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from 'rxjs';
import {CountryModalComponent} from '../../location/country-modal/country-modal.component';
import {ProvinceModalComponent} from '../../location/province-modal/province-modal.component';
import {DistrictModalComponent} from '../../location/district-modal/district-modal.component';
import {CommuneModalComponent} from '../../location/commune-modal/commune-modal.component';
import {VillageModalComponent} from '../../location/village-modal/village-modal.component';
import {LocationSelectModalComponent} from '../../location/location-select-modal/location-select-modal.component';
import {FileManager} from 'src/app/data/models/file-manager.model';
import {ResponseError} from 'src/app/core/helpers/response-error';
import {AspectRatio} from 'src/app/data/models/enums/aspect-ratio.enum';
import {NgxPhotoEditorService} from 'ngx-photo-editor';
import {FileService} from 'src/app/pages/shared/file/file.service';
import lodash from "lodash";
import {OneColumnDef, OneGridApi, OneGridReadyEvent, ValidationRules} from "../../../../one-grid";
import {CropEventBus, CropEventType} from "../../../../one-crop";
import {
  ShippingServiceModalComponent
} from '../../shipping-service/shipping-service-modal/shipping-service-modal.component';

@Component({
  selector: 'app-agent-detail',
  templateUrl: './agent-detail.component.html',
  styleUrl: './agent-detail.component.scss'
})
export class AgentDetailComponent {

  @ViewChild('f') f!: FormGroupDirective;
  private contactGridApi!: OneGridApi<any>;
  height: string = ((window.innerHeight - 406 - 48) / 2) + 'px';
  operationStatus?: number;
  mainData?: any;
  agentData?: any;
  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxPhoneLength = MAX_PHONE_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;
  submitted: boolean = false;
  saveSubmitted: boolean = false;
  saved: boolean = false;
  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  allowedEditAgentCode: boolean = true;
  isTabAddressActive: boolean = false;

  agentId?: string;
  agentCode?: string;
  agentName?: string;
  companyTitle?: string;
  companySubtitle?: string;
  description?: string;
  address?: string;
  contactName?: string;
  contactPhone?: string;
  email?: string;
  faxNumber?: string;
  vatTin?: string;
  fmcNumber?: string;
  enableStatus?: boolean;
  activeAt?: any;
  expireAt?: any;
  createdBy?: UserAuthSelection;
  createdAt?: Date;
  updatedBy?: UserAuthSelection;
  updatedAt?: Date;

  deletedAgentContactInfoIds: string[] = [];

  companyLogoFile: FileManager;
  profileImage?: FileManager = { fileUrl: '/assets/images/users/user-male-icon.png' };
  aspectRatio?: AspectRatio = AspectRatio.RATIO_1_1;
  photoEditorConfig: any = {
    mask: true,
    autoCropArea: 1,
    viewMode: 1,
    aspectRatio: this.aspectRatio,
    imageQuality: 100,
    imageSmoothingQuality: 'high',
    hideModalHeader: false,
    applyBtnText: 'Submit',
    closeBtnText: 'Cancel'
  }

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

  rowAgentContactData: any[] = [];

  public context: any;

  constructor(
    private agentService: AgentService,
    private locationService: LocationService,
    private photoEditorService: NgxPhotoEditorService,
    private fileService: FileService,
    private tabMenuService: TabMenuService,
    private modalService: NgbModal,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private permission: PermissionService,
    private cropEventBus: CropEventBus
  ) {

    this.mainData = this;
    this.context = { componentParent: this };

    this.cropEventBus.on(CropEventType.IMAGE_CROPPED).subscribe(data => {
      console.log('Image was cropped:', data);
    });

    this.cropEventBus.on(CropEventType.ZOOM_CHANGE).subscribe(zoom => {
      console.log('Zoom changed to:', zoom);
    });

  }

  ngOnInit(): void {

    if (this.mainData && this.mainData.data) {

      if (this.mainData.data.agentId ?? null) {

        this.operationStatus = 2;

        this.loadDetail(this.mainData.data.agentId ?? null);
      }

    } else {

      this.operationStatus = 1;

      this.allowedEdit = true;
      this.notAllowEdit = true;
    }
  }


  protected defaultColumnDef: OneColumnDef = {
    minWidth: 100,
    maxWidth: 100,
    filterable: false,
    sortable: false,
    editable: false,
    updatable: true,
    disable: false,
    suppressHeaderMenuButton: true,
  };



  columnContactDefs: OneColumnDef[] = [
    {
      field: 'rowIndex',
      headerName: 'Nº',
      valueGetter: (params) => { return (params.rowIndex + 1); },
      minWidth: 40,
      maxWidth: 40,
      alignContent: 'right',
    },
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 90,
      maxWidth: 90,
      cellRendererParams: { deleteButtonStatus: 1,copyButtonStatus:1},
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    {
      field: 'shippingService',
      headerName: 'Shipping Service',
      updatable:false,
      editable:false,
      validationRules: ValidationRules['title'],
      cellRendererParams: {
        inputType: 'text',
        placeholder: 'Shipping Service',
        optionButtonStatus:1
      },
      maxWidth:250,
      minWidth:250,
      valueGetter: (params) => {
        if(!params.data?.shippingService) {
          return "Please select shipping service";
        }else {
          return params.data?.shippingService;
        }
      },
    },
    {
      field: 'contactName',
      headerName: 'Contact Name',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'Contact Name' }
    },
    {
      field: 'contactPhone',
      headerName: 'Contact Phone',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'Contact Phone' }
    },
    {
      field: 'contactEmail',
      headerName: 'Contact Email',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'Contact Email' }
    },
    {
      field: 'contactFaxNumber',
      headerName: 'Fax Number',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'Fax Number' }
    },
    {
      field: 'contactFmcNumber',
      headerName: 'FMC Number',
      maxWidth:120,
      minWidth:120,
      editable:true,
      validationRules: ValidationRules['title'],
      cellRendererParams: { inputType: 'text', placeholder: 'FMC Number' }
    }
  ]

  onContactGridReady(params: OneGridReadyEvent) {
    this.contactGridApi = params.api;
  }

  addContactAction(){
    let contact = {
      referenceId: this.generateReferenceId(),
      agentContactInfoId: null,
      contactName: null,
      contactPhone: null,
      contactEmail: null,
      contactFaxNumber: null,
      contactFmcNumber: null,
      shippingService: null,
      shippingServiceId: null,
    };

    this.rowAgentContactData = this.rowAgentContactData && this.rowAgentContactData.length > 0
      ? lodash.concat(this.rowAgentContactData, [contact])
      : [contact];
  }

  rowActionDeleted(event: any){
    const { data } = event;

    const referenceId = data?.referenceId ?? null;

    const contactInfo = this.rowAgentContactData.find(item => item.referenceId === referenceId);
    if (data?.referenceId ) {
      this.rowAgentContactData = this.rowAgentContactData.filter(item => item.referenceId !== data.referenceId);

      if (contactInfo && contactInfo?.agentContactInfoId) {
        this.deletedAgentContactInfoIds ||= [];
        this.deletedAgentContactInfoIds.push(contactInfo?.agentContactInfoId);
      }

    }


  }

  onModalSectionActionChange(event){
    const fieldData = event.data

    const {field} = event.column

    if(field === 'shippingService') {
      const modalRef = this.modalService.open(ShippingServiceModalComponent, {
        windowClass: 'modal-holder',
        centered: false,
        backdrop: 'static',
        size: 'xl',
      });

      modalRef.result.then((result) => {
        const selectedShippingService = result?.shippingServices ?? null;
        if (selectedShippingService) {
          event.node.data[event.column.field] = selectedShippingService.shippingServiceTitle;
          fieldData['shippingServiceId'] = selectedShippingService.shippingServiceId;
          if(this.contactGridApi){
            this.contactGridApi.updateRowData(this.rowAgentContactData)
          }
        }
      });
    }
  }

  rowActionCopy(event: any) {
    if (!this.permission.canPerformAction(["CPYAGN"])) return;
    const data = event?.data;
    if (!data?.referenceId) return;

    const newContact = { ...data, agentContactInfoId: null, referenceId: this.generateReferenceId() };
    this.rowAgentContactData = [...this.rowAgentContactData, newContact];
    this.contactGridApi.setRowData(this.rowAgentContactData);
  }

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


  onImageChange(file: File) {

    this.uploadFile(file);
    console.log('Image changed:', file);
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


  newAction(event: any) {

    if (!this.permission.canPerformAction(["NEWAGN"])) return;

    this.tabMenuService.createSideBarTabMenu(this.tabMenuService.agent());
  }

  saveAction(event: any): void {

    if (!this.permission.canPerformAction(["SAVAGN"])) return;

    this.onSubmit();
  }

  unlockAction(event: any): void {

    if (!this.permission.canPerformAction(["UNLAGN"])) return;

    if (event.update) {

      this.allowedEdit = true;
      this.notAllowEdit = false;

    } else {

      this.allowedEdit = false;
      this.notAllowEdit = false;

      this.passData(this.agentData);
    }
  }

  getContactInfoData() {
    return this.rowAgentContactData.map((contact: any) => ({
      agentContactInfoId: contact.agentContactInfoId,
      agentId: this.agentId,
      shippingServiceId: contact.shippingServiceId,
      contactName: contact.contactName,
      contactPhone: contact.contactPhone,
      contactEmail: contact.contactEmail,
      contactFaxNumber: contact.contactFaxNumber,
      contactFmcNumber: contact.contactFmcNumber,
    }))
  }

  params() {

    return {

      agentId: this.agentId ?? null,
      agentCode: this.agentCode ?? null,
      agentName: this.agentName ?? null,
      companyTitle: this.companyTitle ?? null,
      companySubtitle: this.companySubtitle ?? null,
      description: this.description ?? null,
      vatTin: this.vatTin ?? null,
      agentContactInfos: this.getContactInfoData() ?? null,
      deletedAgentContactInfoIds: this.deletedAgentContactInfoIds ?? null,
      companyLogoFileId: this.companyLogoFile?.fileManagerId ?? null,
      address: this.address ?? null,
      countryId: this.country?.countryId ?? null,
      provinceId: this.province?.provinceId ?? null,
      districtId: this.district?.districtId ?? null,
      communeId: this.commune?.communeId ?? null,
      villageId: this.village?.villageId ?? null,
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

      this.agentService.storeData(this.params()).subscribe({

        next: (res: any) => {

          this.saveSubmitted = false;

          if (res.success ?? false) {

            this.toastr.success(res.message, 'Operation');

            this.allowedEdit = false;
            this.notAllowEdit = false;
            this.saved = true;
            this.loadDetail(res?.payload?.agentId ?? null, this.operationStatus);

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

  generateReferenceId(): string {

    return `${Math.floor(100000 + Math.random() * 900000)}`;
  }

  removeCellAndLastIndex(input: string): string {

    let result = input.replace('cell', '');

    result = result.replace(/\d+/g, '');

    return result;
  }

  onCompanyLogoFileChanged(file: File) {

    this.photoEditorService.open(file, this.photoEditorConfig).subscribe(data => {

      if (file && data?.file) {

        this.uploadFile(data.file);
      }
    });
  }

  handleCroppedImage(file: File) {
    console.log('Cropped image file:', file);
    // Upload to server or process further
  }

  handleCroppedBase64(base64: string) {
    console.log('Cropped image base64:', base64);
    // Use for preview or immediate display
  }

  uploadFile(file: File): void {

    if (file) {

      let form = new FormData();
      form.append('file', file, file.name);

      this.spinner.show();

      this.fileService.uploadSingle(form).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            const data = res.payload;
            this.companyLogoFile = data;

            this.spinner.hide();
          }
        },
        error: (err: ResponseError) => {

          this.toastr.error(err.message, 'Operation');
          this.spinner.hide();
        }
      });
    }
  }

  loadDetail(agentId: string, status: number = 0) {

    if (agentId) {

      this.spinner.show();

      this.agentService.loadDetail({ agentId }).subscribe({

        next: (res: any) => {

          if (res.success ?? false) {

            this.agentData = res.payload;
            this.passData(this.agentData);

            if (status == 1 && this.agentCode) {

              this.operationStatus = 2;
              this.tabMenuService.requestUpdateSideBarTabMenu('NEW-AGENT', this.tabMenuService.agent(this.agentId, this.agentName ?? this.agentCode, this.agentData));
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

    this.agentId = res?.agentId ?? null;
    this.agentCode = res?.agentCode ?? null;
    this.agentName = res?.agentName ?? null;
    this.vatTin = res?.vatTin ?? null;
    this.address = res?.address ?? null;

    this.rowAgentContactData = res?.agentContactInfos?.map(contact => ({
      agentContactInfoId: contact?.agentContactInfoId ?? null,
      contactName : contact?.contactName ?? null,
      contactPhone: contact?.contactPhone ?? null,
      contactEmail : contact?.contactEmail ?? null,
      contactFaxNumber: contact?.contactFaxNumber ?? null,
      contactFmcNumber: contact?.contactFmcNumber ?? null,
      shippingServiceId : contact?.shippingService ? contact?.shippingService?.shippingServiceId : null,
      shippingService: contact?.shippingService ? contact?.shippingService?.shippingServiceTitle : null,
      f: this.f,
      referenceId: this.generateReferenceId(),
      submitted: this.submitted,
      allowedEdit: this.allowedEdit,
      notAllowEdit: this.notAllowEdit,
      referenceStatus: 3,
      selected: 1,
    }))

    this.companyLogoFile = res?.companyLogoFile ?? {};
    this.companyTitle = res?.companyTitle ?? null;
    this.companySubtitle = res?.companySubtitle ?? null;
    this.description = res?.description ?? null;
    this.country = res?.country ?? {};
    this.province = res?.province ?? {};
    this.district = res?.district ?? {};
    this.commune = res?.commune ?? {};
    this.village = res?.village ?? {};
    this.allowedEditAgentCode = res?.agentId && !(res?.agentCode);

    this.createdBy = res.createdBy ?? null;
    this.updatedBy = res.updatedBy ?? null;
    this.enableStatus = res.enableStatus === 1 ? true : false;
    this.activeAt = this.datePipe.transform(res.activeAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.expireAt = this.datePipe.transform(res.expireAt, "yyyy-MM-dd HH:mm:ss") ?? null;
    this.createdAt = new Date(this.datePipe.transform(res.createdAt, "yyyy-MM-dd HH:mm:ss")) ?? null;
    this.updatedAt = new Date(this.datePipe.transform(res.updatedAt, "yyyy-MM-dd HH:mm:ss")) ?? null;

    this.saved = false;
  }
}
