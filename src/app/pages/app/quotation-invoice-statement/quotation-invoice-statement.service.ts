import { Injectable } from '@angular/core';
import {environment} from "../../../../environments/environment";
import {RequestService} from "../../../data/services/request.service";
import {map, Observable} from "rxjs";
import {Api} from "../../../data/models/api.models";

@Injectable({
  providedIn: 'root'
})
export class QuotationInvoiceStatementService {

  list = environment.endpointV1 + 'quotation-invoice-statement/list';

  constructor(private requestService: RequestService) { }

  loadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.list}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

}
