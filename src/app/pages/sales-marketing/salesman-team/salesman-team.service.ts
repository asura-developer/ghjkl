import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SalesmanTeamService {

  selection = environment.endpointV1 + 'salesman-team/selection/list';
    list = environment.endpointV1 + 'salesman-team/list';
    create = environment.endpointV1 + 'salesman-team/create';
    update = environment.endpointV1 + 'salesman-team/update';
    detail = environment.endpointV1 + 'salesman-team/detail';
  
    constructor(private requestService: RequestService) { }
  
    loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number): Observable<any[]> {
  
      return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res.payload?.data; }));
    }
  
    loadModalData(params: any, pageNum: number = 1, pageSize?: number) {
  
      return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => res?.payload));
    }
  
    loadData(params: any, pageNum: number = 1, pageSize?: number) {
  
      return this.requestService.postJSON<Api>(`${this.list}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
    }
  
    loadDetail(params: any) {
  
      return this.requestService.postJSON<Api>(this.detail, { params }).pipe(map(res => { return res; }));
    }
  
    storeData(params: any) {
  
      if (params.salesmanTeamId) {
  
        return this.requestService.postJSON<Api>(this.update, { params }).pipe(map(res => { return res }));
  
      } else {
  
        return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
      }
    }

}
