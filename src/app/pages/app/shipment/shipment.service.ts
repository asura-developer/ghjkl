import { Injectable } from '@angular/core';
import {environment} from "../../../../environments/environment";
import {RequestService} from "../../../data/services/request.service";
import {Api} from "../../../data/models/api.models";
import {map} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ShipmentService {

  selection = environment.endpointV1 + 'shipment/selection/list';
  list = environment.endpointV1 + 'shipment/list';
  create = environment.endpointV1 + 'shipment/create';
  update = environment.endpointV1 + 'shipment/update';
  detail = environment.endpointV1 + 'shipment/detail';
  cargoBill = environment.endpointV1 + 'shipment/customer/bill/list';
  issuedBill = environment.endpointV1 + 'shipment/shipment-bill/issued';
  authorization = environment.endpointV1 + 'shipment/authorize';
  statementAmount = environment.endpointV1 + 'shipment/statement-amount/create';
  listStatementAmount = environment.endpointV1 + 'shipment/statement-amount/list';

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

  loadCargoBill(params: any) {
    return this.requestService.postJSON<Api>(this.cargoBill, { params }).pipe(map(res => { return res; }));
  }

  issueBill(params: any) {
    return this.requestService.postJSON<Api>(this.issuedBill, { params }).pipe(map(res => { return res; }));
  }
  statementAmountCreate(params: any) {
    return this.requestService.postJSON<Api>(this.statementAmount, { params }).pipe(map(res => { return res; }));
  }
  authorize(params: any) {
    return this.requestService.postJSON<Api>(this.authorization, { params }).pipe(map(res => { return res; }));
  }
  loadStatementAmount(params: any) {

    return this.requestService.postJSON<Api>(this.listStatementAmount, { params }).pipe(map(res => { return res; }));
  }

  storeData(params: any) {

    if (params.shipmentId) {

      return this.requestService.postJSON<Api>(this.update, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
    }
  }
}
