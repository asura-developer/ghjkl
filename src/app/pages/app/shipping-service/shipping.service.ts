import {Injectable} from '@angular/core';
import {environment} from "../../../../environments/environment";
import {RequestService} from "../../../data/services/request.service";
import {map, Observable} from "rxjs";
import {Api} from "../../../data/models/api.models";

@Injectable({
  providedIn: 'root'
})
export class ShippingService {

  selection = environment.endpointV1 + 'shipping-service/selection/list';
  list = environment.endpointV1 + 'shipping-service/list';
  create = environment.endpointV1 + 'shipping-service/create';
  update = environment.endpointV1 + 'shipping-service/update';
  detail = environment.endpointV1 + 'shipping-service/detail';

  constructor(private requestService: RequestService) { }

  loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number): Observable<any[]> {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res.payload?.data; }));
  }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => res?.payload));
  }
}
