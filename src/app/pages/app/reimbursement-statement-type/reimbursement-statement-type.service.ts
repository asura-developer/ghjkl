import { Injectable } from '@angular/core';
import {environment} from "../../../../environments/environment";
import {RequestService} from "../../../data/services/request.service";
import {map, Observable} from "rxjs";
import {Api} from "../../../data/models/api.models";

@Injectable({
  providedIn: 'root'
})
export class ReimbursementStatementTypeService {

  selection = environment.endpointV1 + 'reimbursement-statement-type/selection/list';
  list = environment.endpointV1 + 'reimbursement-statement-type/list';
  create = environment.endpointV1 + 'reimbursement-statement-type/create';
  update = environment.endpointV1 + 'reimbursement-statement-type/update';
  detail = environment.endpointV1 + 'reimbursement-statement-type/detail';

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

    if (params.shipmentReimbursementStatementTypeId) {

      return this.requestService.postJSON<Api>(this.update, { params }).pipe(map(res => { return res }));

    } else {

      return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
    }
  }
}
