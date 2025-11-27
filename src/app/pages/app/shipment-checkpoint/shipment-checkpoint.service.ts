import { Injectable } from '@angular/core';
import {environment} from "../../../../environments/environment";
import {RequestService} from "../../../data/services/request.service";
import {Api} from "../../../data/models/api.models";
import {map} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ShipmentCheckpointService {

  selection = environment.endpointV1 + 'shipment-check-point/selection/list';
  list = environment.endpointV1 + 'shipment-check-point/list';
  create = environment.endpointV1 + 'shipment-check-point/create';
  update = environment.endpointV1 + 'shipment-check-point/update';
  detail = environment.endpointV1 + 'shipment-check-point/detail';

  constructor(private requestService: RequestService) { }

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

    if (params.shipmentCheckPointId) {

      return this.requestService.postJSON<Api>(this.update, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
    }
  }

}
