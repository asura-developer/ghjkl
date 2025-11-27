import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CustomerAddressService {

  selection = environment.endpointV1 + 'customer-address/selection/list';
  list = environment.endpointV1 + 'customer-address/list';
  create = environment.endpointV1 + 'customer-address/create';
  update = environment.endpointV1 + 'customer-address/update';
  detail = environment.endpointV1 + 'customer-address/detail';
  delete = environment.endpointV1 + 'customer-address/delete';
  setPrimary = environment.endpointV1 + 'customer-address/set-primary';

  constructor(private requestService: RequestService) { }

  setPrimaryData(params: any) {

    return this.requestService.postJSON<Api>(this.setPrimary, { params }).pipe(map(res => { return res; }));
  }

  deleteData(params: any) {

    return this.requestService.postJSON<Api>(this.delete, { params }).pipe(map(res => { return res; }));
  }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => res?.payload));
  }

  loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number): Observable<any[]> {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res.payload?.data; }));
  }

  loadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.list}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadDetail(params: any) {

    return this.requestService.postJSON<Api>(this.detail, { params }).pipe(map(res => { return res; }));
  }

  storeData(params: any) {

    if (params.customerAddressId) {

      return this.requestService.postJSON<Api>(this.update, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
    }
  }
}
