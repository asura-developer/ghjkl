import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CompanyUserService {

  selection = environment.endpointV1 + 'user-auth/selection/list';
  list = environment.endpointV1 + 'user-auth/list';
  detail = environment.endpointV1 + 'user-auth/detail';
  update = environment.endpointV1 + 'user-auth/update';
  create = environment.endpointV1 + 'user-auth/create';
  interBranch = environment.endpointV1 + 'user-auth/detail';
  userRole = environment.endpointV1 + 'system/role/list/user';
  functionExtend = environment.endpointV1 + 'user-auth/detail/function_extend';

  constructor(
    private requestService: RequestService
  ) {}

  loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number): Observable<any[]> {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(

      map(res => { return res.payload?.data; })
    );
  }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => res?.payload));
  }

  loadData(params: any, pageNum: number = 1, pageSize?: number) {

		return this.requestService.postJSON<Api>(`${this.list}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res; }) );
  }

  loadDetail(params: any){

		return this.requestService.postJSON<Api>(this.detail, {params}).pipe( map(res => { return res; }) );
  }

  storeData(params: any){

    if(params.userAuthId){

      return this.requestService.postJSON<Api>(this.update, {params}).pipe( map(res => { return res }) );
    }
    else{

      return this.requestService.postJSON<Api>(this.create, {params}).pipe( map(res => { return res }) );
    }
  }

  loadInterBranch(params: any){

    return this.requestService.postJSON<Api>(this.interBranch, {params}).pipe( map(res => { return res; }) );
  }

  loadUserRole(params: any){

    return this.requestService.postJSON<Api>(this.userRole, {params}).pipe( map(res => { return res; }) );
  }

  loadFunctionExtend(params: any){

    return this.requestService.postJSON<Api>(this.functionExtend, {params}).pipe( map(res => { return res; }) );
  }


}
