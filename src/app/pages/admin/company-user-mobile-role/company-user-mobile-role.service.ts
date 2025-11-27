import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, throwError } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CompanyUserMobileRoleService {

  selection = environment.endpointV1 + 'company-mobile-role/selection/list';
  list = environment.endpointV1 + 'company-mobile-role/list';
  create = environment.endpointV1 + 'company-mobile-role/create';
  update = environment.endpointV1 + 'company-mobile-role/update';
  detail = environment.endpointV1 + 'company-mobile-role/detail';

  roleFunctionExtend = environment.endpointV1 + 'mobile/company/role/function/extend/list';
  roleFunctionExtendDetail = environment.endpointV1 + 'mobile/company/role/function/extend/detail';

  constructor(
    private requestService: RequestService
  ) { }


  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.list}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadDetail(params: any) {

    return this.requestService.postJSON<Api>(this.detail, { params }).pipe(map(res => { return res; }));
  }

  storeData(params: any) {

    if (params.companyMobileRoleId) {

      return this.requestService.postJSON<Api>(this.update, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
    }
  }

  loadRoleFunctionExtend(params: any, page: number = 1) {

    return this.requestService.postJSON<Api>(this.roleFunctionExtend + '?page=' + page, { params }).pipe(map(res => { return res.payload; }));
  }

  loadRoleFunctionExtendDetail(params: any) {

    return this.requestService.postJSON<Api>(this.roleFunctionExtendDetail, { params }).pipe(map(res => { return res; }));
  }
}
