import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LocationService {

  locationList = environment.endpointV1 + 'location/list';
  locationCreate = environment.endpointV1 + 'location/create';
  locationUpdate = environment.endpointV1 + 'location/update';
  locationDetail = environment.endpointV1 + 'location/detail';
  locationSelection = environment.endpointV1 + 'location/selection/list';

  countryList = environment.endpointV1 + 'country/list';
  countryCreate = environment.endpointV1 + 'country/create';
  countryUpdate = environment.endpointV1 + 'country/update';
  countryDetail = environment.endpointV1 + 'country/detail';
  countrySelection = environment.endpointV1 + 'country/selection/list';

  provinceList = environment.endpointV1 + 'province/list';
  provinceCreate = environment.endpointV1 + 'province/create';
  provinceUpdate = environment.endpointV1 + 'province/update';
  provinceDetail = environment.endpointV1 + 'province/detail';
  provinceSelection = environment.endpointV1 + 'province/selection/list';

  districtList = environment.endpointV1 + 'district/list';
  districtCreate = environment.endpointV1 + 'district/create';
  districtUpdate = environment.endpointV1 + 'district/update';
  districtDetail = environment.endpointV1 + 'district/detail';
  districtSelection = environment.endpointV1 + 'district/selection/list';

  communeList = environment.endpointV1 + 'commune/list';
  communeCreate = environment.endpointV1 + 'commune/create';
  communeUpdate = environment.endpointV1 + 'commune/update';
  communeDetail = environment.endpointV1 + 'commune/detail';
  communeSelection = environment.endpointV1 + 'commune/selection/list';

  villageList = environment.endpointV1 + 'village/list';
  villageCreate = environment.endpointV1 + 'village/create';
  villageUpdate = environment.endpointV1 + 'village/update';
  villageDetail = environment.endpointV1 + 'village/detail';
  villageSelection = environment.endpointV1 + 'village/selection/list';
  
  constructor(private requestService: RequestService) { }

  // #region Location
  loadLocationData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.locationList}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadLocationModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.locationSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadLocationTypeahead(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.locationSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload?.data; }));
  }

  loadLocationDetail(params: any) {

    return this.requestService.postJSON<Api>(this.locationDetail, { params }).pipe(map(res => { return res; }));
  }

  storeLocationData(params: any) {

    if (params.locationId) {

      return this.requestService.postJSON<Api>(this.locationUpdate, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.locationCreate, { params }).pipe(map(res => { return res }));
    }
  }
  
  // #region Country
  loadCountryData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.countryList}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadCountryModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.countrySelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadCountryTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.countrySelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload?.data; }));
  }

  loadCountryDetail(params: any) {

    return this.requestService.postJSON<Api>(this.countryDetail, { params }).pipe(map(res => { return res; }));
  }

  storeCountryData(params: any) {

    if (params.countryId) {

      return this.requestService.postJSON<Api>(this.countryUpdate, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.countryCreate, { params }).pipe(map(res => { return res }));
    }
  }

  // #region Province
  loadProvinceData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.provinceList}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadProvinceModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.provinceSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadProvinceTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.provinceSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload?.data; }));
  }

  loadProvinceDetail(params: any) {

    return this.requestService.postJSON<Api>(this.provinceDetail, { params }).pipe(map(res => { return res; }));
  }

  storeProvinceData(params: any) {

    if (params.provinceId) {

      return this.requestService.postJSON<Api>(this.provinceUpdate, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.provinceCreate, { params }).pipe(map(res => { return res }));
    }
  }

  // #region District
  loadDistrictData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.districtList}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadDistrictModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.districtSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadDistrictTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.districtSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload?.data; }));
  }

  loadDistrictDetail(params: any) {

    return this.requestService.postJSON<Api>(this.districtDetail, { params }).pipe(map(res => { return res; }));
  }

  storeDistrictData(params: any) {

    if (params.districtId) {

      return this.requestService.postJSON<Api>(this.districtUpdate, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.districtCreate, { params }).pipe(map(res => { return res }));
    }
  }

  // #region Commune
  loadCommuneData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.communeList}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadCommuneModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.communeSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadCommuneTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.communeSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload?.data; }));
  }

  loadCommuneDetail(params: any) {

    return this.requestService.postJSON<Api>(this.communeDetail, { params }).pipe(map(res => { return res; }));
  }

  storeCommuneData(params: any) {

    if (params.communeId) {

      return this.requestService.postJSON<Api>(this.communeUpdate, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.communeCreate, { params }).pipe(map(res => { return res }));
    }
  }
  
  // #region Village
  loadVillageData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.villageList}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadVillageModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.villageSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadVillageTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.villageSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload?.data; }));
  }

  loadVillageDetail(params: any) {

    return this.requestService.postJSON<Api>(this.villageDetail, { params }).pipe(map(res => { return res; }));
  }

  storeVillageData(params: any) {

    if (params.villageId) {

      return this.requestService.postJSON<Api>(this.villageUpdate, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.villageCreate, { params }).pipe(map(res => { return res }));
    }
  }
}