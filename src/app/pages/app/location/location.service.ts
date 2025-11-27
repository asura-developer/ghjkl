import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LocationService {

  countrySelection = environment.endpointV1 + 'country/selection/list';
  provinceSelection = environment.endpointV1 + 'province/selection/list';
  districtSelection = environment.endpointV1 + 'district/selection/list';
  communeSelection = environment.endpointV1 + 'commune/selection/list';
  villageSelection = environment.endpointV1 + 'village/selection/list';
  locationSelection = environment.endpointV1 + 'location/selection/list';
  
  constructor(private requestService: RequestService) { }

  loadLocationModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.locationSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload; }));
  }
  
  loadCountryModalData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.countrySelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload; }));
  }

  loadProvinceModalData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.provinceSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload; }));
  }

  loadDistrictModalData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.districtSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload; }));
  }

  loadCommuneModalData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.communeSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload; }));
  }
  
  loadVillageModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.villageSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload; }));
  }
  loadLocationTypeahead(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.locationSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload?.data; }));
  }
  loadCountryTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.countrySelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload?.data; }));
  }

  loadProvinceTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.provinceSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload?.data; }));
  }

  loadDistrictTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.districtSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload?.data; }));
  }

  loadCommuneTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.communeSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload?.data; }));
  }

  loadVillageTypeaheadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.villageSelection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe(map(res => { return res.payload?.data; }));
  }
}