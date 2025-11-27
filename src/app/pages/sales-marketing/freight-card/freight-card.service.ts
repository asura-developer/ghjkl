import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Api } from 'src/app/data/models/api.models';
import { RequestService } from 'src/app/data/services/request.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FreightCardService {

  selection = environment.endpointV1 + 'freight-card/selection/list';
  list = environment.endpointV1 + 'freight-card/list';
  create = environment.endpointV1 + 'freight-card/create';
  update = environment.endpointV1 + 'freight-card/update';
  detail = environment.endpointV1 + 'freight-card/detail';
  delete = environment.endpointV1 + 'freight-card/delete';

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

    if (params.freightCardId && !(params.copyFreightCardId && params.copyStatus)) {

      return this.requestService.postJSON<Api>(this.update, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
    }
  }
  deleteData(params: any) {

    return this.requestService.postJSON<Api>(this.delete, { params }).pipe(map(res => { return res; }));
  }
}
